package server.map.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;
import server.map.domain.SecretMap;
import server.match.domain.Match;
import server.match.domain.MatchStatus;
import server.tag.domain.Tag;
import server.tag.domain.UserTag;
import server.user.domain.Role;
import server.user.domain.User;
import server.user.domain.UserStatus;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

/**
 * [B 소유] 지도 고르기(MAP-07·08)와 지도 선택 확인(MapSelectability) 전용 읽기 쿼리.
 * 다른 영역의 테이블을 읽기만 하므로 A 의 Repository 를 고치지 않고 여기에 모아 둔다.
 */
public interface MapBrowseQueries extends Repository<SecretMap, Long> {

    @Query("select u from User u where u.role = :role and u.status = :status")
    List<User> findUsers(@Param("role") Role role, @Param("status") UserStatus status);

    @Query("select ut from UserTag ut where ut.userId in :userIds")
    List<UserTag> findTagsOf(@Param("userIds") Collection<UUID> userIds);

    /** 취향 태그 전체 (160개 남짓): 3단계 세부 → 2단계 항목 묶기, 동네(AREA) 구분 */
    @Query("select t from Tag t")
    List<Tag> findAllTags();

    /** 지도별 스팟 가운데 위치 (지도의 동네 정하기). 결과: [mapId, avgLat, avgLng] */
    @Query("select s.mapId, avg(s.lat), avg(s.lng) from Spot s where s.mapId in :mapIds group by s.mapId")
    List<Object[]> centerOfMaps(@Param("mapIds") Collection<Long> mapIds);

    @Query("select sm from SecretMap sm where sm.mateId in :mateIds")
    List<SecretMap> findMapsOf(@Param("mateIds") Collection<UUID> mateIds);

    /** 지도별 스팟 수·공개 스팟 수. 결과: [mapId, spotCount, previewCount] */
    @Query("select s.mapId, count(s), sum(case when s.preview = true then 1 else 0 end) " +
            "from Spot s where s.mapId in :mapIds group by s.mapId")
    List<Object[]> countSpotsByMap(@Param("mapIds") Collection<Long> mapIds);

    /**
     * 목록 카드 사진(MAP-07 previewPhotos)용: 공개 스팟의 사진만, 지도 → 스팟 순서(MAP-08 과 같음) → 사진 순서로.
     * 비공개 스팟 사진과 방문 인증 사진(spot_visits)은 읽지 않는다. 결과: [mapId, spotId, url]
     */
    @Query("select s.mapId, s.id, p.url from SpotPhoto p join p.spot s " +
            "where s.mapId in :mapIds and s.preview = true " +
            "order by s.mapId, s.sortOrder, s.id, p.sortOrder, p.id")
    List<Object[]> previewPhotosOf(@Param("mapIds") Collection<Long> mapIds);

    /** 지도별 코스로 선택된 누적 횟수 (인기순, 카드의 "♥ n人が選択"). 결과: [mapId, count] */
    @Query("select m.courseMapId, count(m) from Match m where m.courseMapId in :mapIds group by m.courseMapId")
    List<Object[]> countSelectedByMap(@Param("mapIds") Collection<Long> mapIds);

    /** 지도별 매칭 수 (statuses 로 진행 중만 셀 수 있다). 결과: [mapId, count] */
    @Query("select m.courseMapId, count(m) from Match m where m.courseMapId in :mapIds and m.status in :statuses group by m.courseMapId")
    List<Object[]> countMatchesByMap(@Param("mapIds") Collection<Long> mapIds,
                                     @Param("statuses") Collection<MatchStatus> statuses);

    /** 메이트별 진행 중 매칭 수 (정원 10건). 결과: [mateId, count] */
    @Query("select m.mateId, count(m) from Match m where m.mateId in :mateIds and m.status in :statuses group by m.mateId")
    List<Object[]> countActiveByMate(@Param("mateIds") Collection<UUID> mateIds,
                                     @Param("statuses") Collection<MatchStatus> statuses);

    /** 여행자의 진행 중 매칭 (내가 이미 고른 지도 표시용) */
    @Query("select m from Match m where m.travelerId = :travelerId and m.status in :statuses")
    List<Match> findTravelerMatches(@Param("travelerId") UUID travelerId,
                                    @Param("statuses") Collection<MatchStatus> statuses);
}
