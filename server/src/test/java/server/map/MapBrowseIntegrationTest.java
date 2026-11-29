package server.map;

import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;
import server.global.error.ApiException;
import server.global.error.ErrorCode;
import server.map.domain.SecretMap;
import server.map.domain.Spot;
import server.map.repository.SecretMapRepository;
import server.map.repository.SpotRepository;
import server.map.service.MapBrowseService;
import server.map.service.MapBrowseService.EmptyReason;
import server.map.service.MapBrowseService.MapBrowseResponse;
import server.map.service.MapBrowseService.MapCard;
import server.map.service.MapSelectability;
import server.match.domain.Match;
import server.match.repository.MatchRepository;
import server.safety.domain.Block;
import server.safety.domain.ReportReason;
import server.safety.repository.BlockRepository;
import server.tag.domain.Tag;
import server.tag.domain.UserTag;
import server.tag.repository.TagRepository;
import server.tag.repository.UserTagRepository;
import server.trip.domain.Trip;
import server.trip.repository.TripRepository;
import server.user.domain.Gender;
import server.user.domain.GenderPref;
import server.user.domain.MatchPreference;
import server.user.domain.User;
import server.user.repository.MatchPreferenceRepository;
import server.user.repository.UserRepository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * MAP-07 지도 고르기, MAP-08 미리보기, MATCH-01 용 MapSelectability (H2).
 * H2 데이터는 다른 테스트와 공유되므로 테스트마다 매칭 조건(성별·연령대)을 다르게 둬서 이 테스트가 만든 메이트만 목록에 나오게 한다.
 * (다른 테스트의 메이트는 모두 남성·1995년생)
 */
@SpringBootTest
@ActiveProfiles("test")
class MapBrowseIntegrationTest {

    @Autowired MapBrowseService mapBrowseService;
    @Autowired MapSelectability selectability;
    @Autowired UserRepository userRepository;
    @Autowired TripRepository tripRepository;
    @Autowired MatchPreferenceRepository preferenceRepository;
    @Autowired UserTagRepository userTagRepository;
    @Autowired SecretMapRepository mapRepository;
    @Autowired SpotRepository spotRepository;
    @Autowired MatchRepository matchRepository;
    @Autowired BlockRepository blockRepository;
    @Autowired TagRepository tagRepository;
    @Autowired EntityManagerFactory entityManagerFactory;

    private final LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));
    private final LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Seoul"));

    private User user(String country, Gender gender, int birthYear) {
        User u = User.register(UUID.randomUUID(), country, 5, now);
        u.registerProfile((country + UUID.randomUUID()).substring(0, 12), gender, birthYear, null, null);
        u.verify();
        return userRepository.save(u);
    }

    private void tags(User u, long... tagIds) {
        for (long id : tagIds) userTagRepository.save(UserTag.of(u.getId(), id));
    }

    /** spotCount 곳짜리 지도. previewCount 가 2 면 공개 지도 (스팟 위치는 성수) */
    private Long map(User mate, String title, int spotCount, int previewCount) {
        return map(mate, title, spotCount, previewCount, "37.5447000", "127.0582000");
    }

    private Long map(User mate, String title, int spotCount, int previewCount, String lat, String lng) {
        SecretMap map = mapRepository.save(SecretMap.of(mate.getId(), title, "캡션", now));
        for (int i = 0; i < spotCount; i++) {
            Spot s = Spot.of(map.getId(), "스팟" + i, null, new BigDecimal(lat), new BigDecimal(lng),
                    null, "이유" + i, null, i);
            s.setPreview(i < previewCount);
            spotRepository.save(s);
        }
        return map.getId();
    }

    /** 일정 + 매칭 조건을 마친 여행자 */
    private User traveler(GenderPref genderPref, int ageChip, long... tagIds) {
        User t = user("JP", Gender.FEMALE, 2000);
        tripRepository.save(Trip.of(t.getId(), today, today.plusDays(3), now));
        preferenceRepository.save(MatchPreference.of(t.getId(), genderPref, List.of(ageChip)));
        tags(t, tagIds);
        return t;
    }

    /** 여행자가 지도를 고른 상태 (서버 A MATCH-01 과 같은 결과) */
    private Long select(UUID travelerId, UUID mateId, Long mapId) {
        Match m = Match.create(1L, travelerId, mateId, mapId, 2, now);
        return matchRepository.save(m).getId();
    }

    private static List<Long> ids(MapBrowseResponse res) {
        return res.items().stream().map(MapCard::mapId).toList();
    }

    private static void assertError(Runnable call, ErrorCode code) {
        assertThatThrownBy(call::run).isInstanceOf(ApiException.class)
                .extracting(e -> ((ApiException) e).getErrorCode()).isEqualTo(code);
    }

    @Test
    void 공개_지도가_카드로_나오고_정렬_필터_미리보기가_동작한다() {
        User t = traveler(GenderPref.MALE, 50, 9101, 9102, 9103);
        User a = user("KR", Gender.MALE, 1970);                  // 취향 3개 겹침
        tags(a, 9101, 9102, 9103);
        Long a1 = map(a, "성수 카페", 5, 2);
        Long a2 = map(a, "을지로 노포", 8, 2);
        User b = user("KR", Gender.MALE, 1972);                  // 취향 1개 겹침
        tags(b, 9101);
        Long b1 = map(b, "연남동 산책", 6, 2);
        Long b2 = map(b, "미완성", 3, 2);                         // 스팟 3곳이라 비공개
        User female = user("KR", Gender.FEMALE, 1970);           // 성별 조건 밖
        Long f1 = map(female, "여성 메이트 지도", 5, 2);

        var recommended = mapBrowseService.browse(t.getId(), null, null, null, null, 50);
        assertThat(ids(recommended)).containsExactly(a1, a2, b1);   // 같은 메이트 지도 2개가 따로 카드
        assertThat(recommended.totalCount()).isEqualTo(3);
        assertThat(recommended.emptyReason()).isNull();
        MapCard first = recommended.items().get(0);
        assertThat(first.title().original()).isEqualTo("성수 카페");
        assertThat(first.mate().userId()).isEqualTo(a.getId());
        assertThat(first.pinCount()).isEqualTo(5);
        assertThat(first.selectedCount()).isZero();
        assertThat(first.myMatchId()).isNull();
        assertThat(ids(recommended)).doesNotContain(b2, f1);
        // 카드 「好みNつ一致」 = 정렬에 쓴 겹치는 취향 수 그대로
        assertThat(recommended.items()).extracting(MapCard::commonTasteCount).containsExactly(3, 3, 1);

        assertThat(ids(mapBrowseService.browse(t.getId(), "PINS_ASC", null, null, null, 50))).containsExactly(a1, b1, a2);
        assertThat(ids(mapBrowseService.browse(t.getId(), "PINS_DESC", null, null, null, 50))).containsExactly(a2, b1, a1);

        var ranged = mapBrowseService.browse(t.getId(), null, 6, 7, null, 50);
        assertThat(ids(ranged)).containsExactly(b1);
        assertThat(ranged.totalCount()).isEqualTo(1);

        var none = mapBrowseService.browse(t.getId(), null, 15, null, null, 50);
        assertThat(none.items()).isEmpty();
        assertThat(none.emptyReason()).isEqualTo(EmptyReason.NO_MAP_IN_RANGE);

        var onlyCount = mapBrowseService.browse(t.getId(), null, null, null, 0, 1);   // T-11c 결과 수
        assertThat(onlyCount.items()).hasSize(1);
        assertThat(onlyCount.totalCount()).isEqualTo(3);
        assertThat(onlyCount.hasNext()).isTrue();

        // 미리보기: 숨긴 스팟은 개수만
        var preview = mapBrowseService.preview(t.getId(), a2);
        assertThat(preview.spotCount()).isEqualTo(8);
        assertThat(preview.hiddenSpotCount()).isEqualTo(6);
        assertThat(preview.previewSpots()).extracting(MapBrowseService.PreviewSpot::name).containsExactly("스팟0", "스팟1");
        assertThat(preview.caption().original()).isEqualTo("캡션");
        assertThat(preview.myMatchId()).isNull();
        assertThat(preview.slots().total()).isEqualTo(5);
        assertThat(preview.slots().used()).isZero();
        assertError(() -> mapBrowseService.preview(t.getId(), b2), ErrorCode.MAP_NOT_AVAILABLE);
        assertError(() -> mapBrowseService.preview(t.getId(), f1), ErrorCode.MAP_NOT_AVAILABLE);
        assertError(() -> mapBrowseService.preview(t.getId(), -1L), ErrorCode.MAP_NOT_FOUND);

        // 지도를 고르면 카드에 myMatchId 와 선택 횟수가 붙는다
        Long matchId = select(t.getId(), b.getId(), b1);
        MapCard selected = mapBrowseService.browse(t.getId(), null, null, null, null, 50).items().stream()
                .filter(c -> c.mapId().equals(b1)).findFirst().orElseThrow();
        assertThat(selected.myMatchId()).isEqualTo(matchId);
        assertThat(selected.selectedCount()).isEqualTo(1);
        assertThat(mapBrowseService.preview(t.getId(), b1).myMatchId()).isEqualTo(matchId);
        assertThat(mapBrowseService.preview(t.getId(), a2).slots().used()).isEqualTo(1);
    }

    @Test
    void 매칭_신청_재검증은_이미_고른_지도_정원_차단을_막는다() {
        User t = traveler(GenderPref.FEMALE, 40);
        User m = user("KR", Gender.FEMALE, 1984);
        Long p = map(m, "고를 지도", 5, 2);
        Long q = map(m, "비공개 지도", 4, 2);
        Long p2 = map(m, "같은 메이트 다른 지도", 6, 2);

        assertThat(selectability.requireSelectable(userRepository.findById(t.getId()).orElseThrow(),
                pref(t), p).getId()).isEqualTo(p);
        assertError(() -> selectability.requireSelectable(t, pref(t), q), ErrorCode.MAP_NOT_AVAILABLE);
        assertError(() -> selectability.requireSelectable(t, pref(t), -1L), ErrorCode.MAP_NOT_FOUND);

        select(t.getId(), m.getId(), p);
        assertError(() -> selectability.requireSelectable(t, pref(t), p), ErrorCode.MAP_ALREADY_SELECTED);
        assertThat(selectability.requireSelectable(t, pref(t), p2).getId()).isEqualTo(p2);   // 같은 메이트의 다른 지도는 OK

        // 정원 10건이 찬 메이트: 고를 수 없고 목록에서도 빠진다
        User full = user("KR", Gender.FEMALE, 1983);
        Long r = map(full, "정원 찬 메이트 지도", 5, 2);
        for (int i = 0; i < 10; i++) select(UUID.randomUUID(), full.getId(), r);
        assertError(() -> selectability.requireSelectable(t, pref(t), r), ErrorCode.MATE_FULL);

        // 차단한 메이트
        User blocked = user("KR", Gender.FEMALE, 1985);
        Long s = map(blocked, "차단한 메이트 지도", 5, 2);
        blockRepository.save(Block.of(t.getId(), blocked.getId(), null, ReportReason.ABUSIVE, null, now));
        assertError(() -> selectability.requireSelectable(t, pref(t), s), ErrorCode.MAP_NOT_AVAILABLE);

        assertThat(ids(mapBrowseService.browse(t.getId(), null, null, null, null, 50)))
                .contains(p, p2).doesNotContain(q, r, s);
    }

    @Test
    void 조건에_맞는_메이트가_없으면_NO_MATE() {
        User t = traveler(GenderPref.FEMALE, 20);
        var res = mapBrowseService.browse(t.getId(), null, null, null, null, null);
        assertThat(res.items()).isEmpty();
        assertThat(res.totalCount()).isZero();
        assertThat(res.emptyReason()).isEqualTo(EmptyReason.NO_MATE);
    }

    @Test
    void 일정이_없으면_TRIP_REQUIRED() {
        User t = user("JP", Gender.FEMALE, 2000);
        preferenceRepository.save(MatchPreference.of(t.getId(), GenderPref.MALE, List.of(50)));
        assertError(() -> mapBrowseService.browse(t.getId(), null, null, null, null, null), ErrorCode.TRIP_REQUIRED);
    }

    private MatchPreference pref(User t) {
        return preferenceRepository.findById(t.getId()).orElseThrow();
    }

    /** 스팟 하나: 순서, 공개 여부, 사진들 */
    private record SpotSpec(int order, boolean preview, String... photos) {}

    /** 스팟을 specs 순서대로 저장한다 (저장 순서와 sortOrder 를 다르게 줘서 정렬 기준을 확인할 수 있게) */
    private Long photoMap(User mate, String title, SpotSpec... specs) {
        SecretMap map = mapRepository.save(SecretMap.of(mate.getId(), title, "캡션", now));
        for (SpotSpec spec : specs) {
            Spot s = Spot.of(map.getId(), title + spec.order(), null, new BigDecimal("37.5447000"),
                    new BigDecimal("127.0582000"), null, "이유", null, spec.order());
            s.setPreview(spec.preview());
            for (String url : spec.photos()) s.addPhoto(url);
            spotRepository.save(s);
        }
        return map.getId();
    }

    /** MAP-07 카드 사진: 공개 스팟마다 첫 사진 1장(스팟 순서), 비공개 스팟 사진은 빠지고, 0~2장, 지도끼리 섞이지 않음 */
    @Test
    void 카드_사진은_공개_스팟마다_첫_사진_한_장이다() {
        // 다른 테스트와 겹치지 않게 여성·30대 조건 (이 클래스의 다른 여성 메이트는 40·50대, 다른 테스트의 메이트는 남성)
        User t = traveler(GenderPref.FEMALE, 30);
        User m = user("KR", Gender.FEMALE, 1996);
        Long two = photoMap(m, "two",
                new SpotSpec(1, true, "two-1a", "two-1b"),      // 먼저 저장했지만 순서는 두 번째
                new SpotSpec(0, true, "two-0a"),
                new SpotSpec(2, false, "two-hidden-2a"),
                new SpotSpec(3, false, "two-hidden-3a"),
                new SpotSpec(4, false));
        Long one = photoMap(m, "one",
                new SpotSpec(0, true),                           // 사진 없는 공개 스팟은 건너뜀
                new SpotSpec(1, true, "one-1a"),
                new SpotSpec(2, false, "one-hidden-2a"),
                new SpotSpec(3, false),
                new SpotSpec(4, false));
        Long zero = photoMap(m, "zero",
                new SpotSpec(0, true),
                new SpotSpec(1, true),
                new SpotSpec(2, false, "zero-hidden-2a"),         // 비공개 사진으로 채우지 않음
                new SpotSpec(3, false),
                new SpotSpec(4, false));

        Map<Long, List<String>> photos = mapBrowseService.browse(t.getId(), null, null, null, null, 50).items().stream()
                .collect(Collectors.toMap(MapCard::mapId, MapCard::previewPhotos));
        assertThat(photos.keySet()).containsExactlyInAnyOrder(two, one, zero);
        assertThat(photos.get(two)).containsExactly("two-0a", "two-1a");
        assertThat(photos.get(one)).containsExactly("one-1a");
        assertThat(photos.get(zero)).isNotNull().isEmpty();
        assertThat(photos.values()).allSatisfy(urls -> assertThat(urls).noneMatch(u -> u.contains("hidden")));

        // 페이지에 지도가 1개든 3개든 실행되는 SQL 수가 같다 = 사진을 지도마다 따로 읽지 않는다
        Statistics stats = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
        stats.setStatisticsEnabled(true);
        try {
            stats.clear();
            assertThat(mapBrowseService.browse(t.getId(), null, null, null, null, 1).items()).hasSize(1);
            long onePerPage = stats.getPrepareStatementCount();
            stats.clear();
            assertThat(mapBrowseService.browse(t.getId(), null, null, null, null, 3).items()).hasSize(3);
            long threePerPage = stats.getPrepareStatementCount();
            assertThat(threePerPage).isEqualTo(onePerPage);
        } finally {
            stats.setStatisticsEnabled(false);
        }
    }

    /** 디자인 11/26: 미니 지도 동네 필터, 동네는 점수 밖(동점일 때만 우선), 세부는 항목으로 묶어 센다 */
    @Test
    @Transactional   // 동네·취향 태그를 만들므로 끝나면 되돌린다 (다른 테스트의 태그 트리에 섞이지 않게)
    void 동네로_거르고_동네는_점수_밖이며_세부는_항목으로_묶어_센다() {
        Tag area = tagRepository.save(Tag.of(null, "AREA", "동네", "エリア", 1));
        Tag seongsu = tagRepository.save(Tag.of(area.getId(), "AREA", "성수", "聖水", 2));
        Tag yeonnam = tagRepository.save(Tag.of(area.getId(), "AREA", "연남", "延南洞", 2));
        Tag food = tagRepository.save(Tag.of(null, "FOOD", "맛집", "グルメ", 1));
        Tag localFood = tagRepository.save(Tag.of(food.getId(), "FOOD", "로컬 식당", "ローカル食堂", 2));
        Tag nojeon = tagRepository.save(Tag.of(localFood.getId(), "FOOD", "노포", "老舗", 3));

        // 여행자: 세부(노포) + 가 보고 싶은 동네(연남). 다른 테스트와 겹치지 않게 남성·40대 조건
        User t = traveler(GenderPref.MALE, 40, nojeon.getId(), yeonnam.getId());
        User a = user("KR", Gender.MALE, 1982);                  // 항목(로컬 식당)이 겹침 → 점수 1
        tags(a, localFood.getId(), seongsu.getId());
        Long seongsuMap = map(a, "성수 지도", 5, 2);
        User c = user("KR", Gender.MALE, 1984);                  // 아무것도 안 겹침 (먼저 만들어 mapId 가 더 작다)
        Long otherMap = map(c, "성수 지도 2", 5, 2);
        User b = user("KR", Gender.MALE, 1983);                  // 취향은 안 겹치고 동네만 맞음 → 점수 0
        tags(b, yeonnam.getId());
        Long yeonnamMap = map(b, "연남 지도", 5, 2, "37.5617000", "126.9247000");
        userTagRepository.flush();                               // 읽기 전용 조회 전에 취향 저장을 DB 에 반영

        MapBrowseResponse all = mapBrowseService.browse(t.getId(), null, null, null, null, null, 50);
        // 취향 점수(세부 → 항목) 먼저, 점수가 같으면 동네가 맞는 지도가 앞 (mapId 가 더 커도)
        assertThat(ids(all)).containsExactly(seongsuMap, yeonnamMap, otherMap);
        assertThat(all.items().getFirst().area().name()).isEqualTo("聖水");
        assertThat(all.items()).extracting(MapCard::commonTasteCount).containsExactly(1, 0, 0);

        // T-11b 「共通の好み」: 카드 숫자와 같은 규칙. 여행자의 세부(노포)가 메이트의 항목(로컬 식당)으로 묶이고,
        // 이름은 여행자 언어(일본어), 동네(성수·연남)는 넣지 않는다
        assertThat(mapBrowseService.preview(t.getId(), seongsuMap).commonTastes())
                .extracting(MapBrowseService.CommonTaste::tagId, MapBrowseService.CommonTaste::name)
                .containsExactly(org.assertj.core.groups.Tuple.tuple(localFood.getId(), "ローカル食堂"));
        assertThat(mapBrowseService.preview(t.getId(), yeonnamMap).commonTastes()).isEmpty();   // 동네만 맞음
        assertThat(all.areas()).extracting(MapBrowseService.AreaCount::name, MapBrowseService.AreaCount::mapCount)
                .containsExactly(org.assertj.core.groups.Tuple.tuple("聖水", 2L), org.assertj.core.groups.Tuple.tuple("延南洞", 1L));

        MapBrowseResponse onlyYeonnam = mapBrowseService.browse(t.getId(), null, null, null, yeonnam.getId(), null, 50);
        assertThat(ids(onlyYeonnam)).containsExactly(yeonnamMap);
        assertThat(onlyYeonnam.totalCount()).isEqualTo(1);
        assertThat(onlyYeonnam.areas()).extracting(MapBrowseService.AreaCount::mapCount).containsExactly(2L, 1L);  // 말풍선 숫자는 그대로

        assertError(() -> mapBrowseService.browse(t.getId(), null, null, null, nojeon.getId(), null, 50),
                ErrorCode.VALIDATION_ERROR);                     // 동네가 아닌 태그로는 거를 수 없다
    }
}
