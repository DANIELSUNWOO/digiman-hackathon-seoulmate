import { useRouter, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  Bell,
  CalendarBlank,
  CaretRight,
  ChatCircle,
  Gear,
  GenderFemale,
  GenderMale,
  IdentificationCard,
  Images,
  MapPin,
  MapTrifold,
  Translate,
} from "phosphor-react-native";
import { useSession } from "../../src/session";
import { formatJoinedAt } from "../../src/features/my-page/joinedAt";
import { chatIdentityFromFlow } from "../../src/features/chat/identity";
import { useMyEditValues } from "../../src/features/my-page/useMyEditValues";
import { useMyAlbumPreviews } from "../../src/features/my-page/useMyAlbumPreviews";
import { createStatsApi, type Stats } from "../../src/features/my-page/stats";
import { createChatApi } from "../../src/features/chat/api";
import { displayText, type Match } from "../../src/features/chat/model";
import { OSHI } from "../../src/features/tags/model";
import { getMe, type Me } from "../../src/users";
import {
  Button,
  Card,
  ErrorNotice,
  Label,
  Screen,
  useFontFamily,
} from "../../src/ui";
import { FlagJpIllustration, FlagKrIllustration } from "../../src/brandAssets";
import { LoadingSkeleton } from "../../src/loading";
import { theme } from "../../src/theme";

const loadStats = createStatsApi();
const matchApi = createChatApi();
const OSHI_SET = new Set<string>(OSHI);

export type MyAlbumPreviewItem = {
  albumId: number;
  matchId: number;
  title: string | null;
  coverUrl: string | null;
  dateLabel?: string | null;
  spotCount?: number | null;
  createdAt?: string | null;
};

export type MyProps = {
  albumPreviews?: readonly MyAlbumPreviewItem[];
  onSelectAlbum?: (item: MyAlbumPreviewItem) => void;
  onPressAlbumsHeader?: () => void;
  joinedAtLabel?: string | null;
  matchingSummary?: string | null;
  tripSummary?: string | null;
  onOpenNotifications?: () => void;
  onLogout?: () => void;
};

export default function My({
  albumPreviews,
  onSelectAlbum,
  onPressAlbumsHeader,
  joinedAtLabel,
  matchingSummary,
  tripSummary,
  onOpenNotifications,
  onLogout,
}: MyProps = {}) {
  const router = useRouter();
  const flow = useSession();
  const identity = chatIdentityFromFlow(flow);
  const scope = identity
    ? JSON.stringify([
        identity.accountId,
        identity.token,
        identity.role,
        identity.language,
      ])
    : "";
  const guard = useRef({
    scope,
    generation: 0,
    active: false,
    loggingOut: false,
  });
  if (guard.current.scope !== scope) {
    guard.current = {
      scope,
      generation: guard.current.generation + 1,
      active: false,
      loggingOut: false,
    };
  }
  const [, renderGuard] = useState(0);
  useFocusEffect(
    useCallback(() => {
      guard.current.active = true;
      guard.current.generation++;
      renderGuard((n) => n + 1);
      return () => {
        guard.current.active = false;
        guard.current.generation++;
      };
    }, [scope]),
  );
  const guardGeneration = guard.current.generation;
  const editValues = useMyEditValues({
    account: identity?.accountId,
    token: identity?.token,
    role:
      identity?.role === "traveler"
        ? "TRAVELER"
        : identity?.role === "mate"
          ? "MATE"
          : null,
    enabled: matchingSummary === undefined || tripSummary === undefined,
  });
  const [logoutError, setLogoutError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    scope: string;
    stats: Stats | null;
    error: boolean;
  } | null>(null);
  const [revision, setRevision] = useState(0);
  const [history, setHistory] = useState<{
    scope: string;
    rows: Match[];
    error: boolean;
  } | null>(null);
  const [profile, setProfile] = useState<{
    scope: string;
    me: Me | null;
    error: boolean;
  } | null>(null);

  const previews = useMyAlbumPreviews({
    account: identity?.accountId,
    token: identity?.token,
    role:
      identity?.role === "traveler"
        ? "TRAVELER"
        : identity?.role === "mate"
          ? "MATE"
          : null,
    matches: history?.scope === scope && !history.error ? history.rows : null,
    language: identity?.language,
    enabled: albumPreviews === undefined,
  });

  useFocusEffect(
    useCallback(() => {
      if (!identity) return;
      const abort = new AbortController();
      let current = true;
      setResult(null);
      setHistory(null);
      setProfile(null);
      getMe(identity.token, identity.accountId, abort.signal)
        .then((me) => {
          if (
            current &&
            me.role === (identity.role === "mate" ? "MATE" : "TRAVELER") &&
            me.language === identity.language
          )
            setProfile({ scope, me, error: false });
          else if (current) setProfile({ scope, me: null, error: true });
        })
        .catch(() => {
          if (current) setProfile({ scope, me: null, error: true });
        });
      loadStats(identity.token, identity.role, abort.signal).then(
        (stats) => {
          if (current) setResult({ scope, stats, error: false });
        },
        () => {
          if (current) setResult({ scope, stats: null, error: true });
        },
      );
      matchApi
        .list(identity.token, identity.role, undefined, abort.signal)
        .then(
          (rows) => {
            if (current) setHistory({ scope, rows, error: false });
          },
          () => {
            if (current) setHistory({ scope, rows: [], error: true });
          },
        );
      return () => {
        current = false;
        abort.abort();
      };
    }, [scope, revision]),
  );

  const lang = identity?.language ?? "ko";
  const regularFont = useFontFamily("regular", lang);
  const mediumFont = useFontFamily("medium", lang);
  const semiboldFont = useFontFamily("semibold", lang);
  const boldFont = useFontFamily("bold", lang);

  if (!identity || flow.load.kind !== "ready") return null;

  const ko = identity.language === "ko";
  const me = profile?.scope === scope && profile.me ? profile.me : flow.load.me;
  const stats = result?.scope === scope ? result.stats : null;
  const rows: { label: string; value: number | null; unit: string }[] =
    stats?.role === "traveler"
      ? [
          {
            label: ko ? "여행 며칠째" : "旅行日数",
            value: stats.tripDay,
            unit: ko ? "일" : "日",
          },
          {
            label: ko ? "만난 메이트" : "出会った\nメイト",
            value: stats.matesMet,
            unit: ko ? "명" : "人",
          },
          {
            label: ko ? "방문한 스팟" : "訪問した\nスポット",
            value: stats.visitedSpots,
            unit: ko ? "곳" : "か所",
          },
        ]
      : stats
        ? [
            {
              label: ko ? "활동 일수" : "活動日数",
              value: stats.activeDays,
              unit: ko ? "일" : "日",
            },
            {
              label: ko ? "만난 여행자" : "出会った\n旅行者",
              value: stats.travelersMet,
              unit: ko ? "명" : "人",
            },
            {
              label: ko ? "공개 지도" : "公開中の秘密の地図",
              value: stats.completedMaps,
              unit: ko ? "개" : "件",
            },
          ]
        : [];

  const displayName = me.nickname || (ko ? "프로필" : "プロフィール");
  const avatarInitial = displayName.trim().slice(0, 1) || "S";
  const countryText =
    me.country === "KR" ? (ko ? "한국" : "韓国") : ko ? "일본" : "日本";
  const genderText =
    me.gender === "MALE"
      ? ko
        ? "남성"
        : "男性"
      : me.gender === "FEMALE"
        ? ko
          ? "여성"
          : "女性"
        : null;
  const verified = me.verifyStatus === "VERIFIED";
  const allTags = me.tags ?? [];
  const generalTags = allTags.filter((tag) => !OSHI_SET.has(tag.category));
  const oshiTags = allTags.filter((tag) => OSHI_SET.has(tag.category));
  const tagJoiner = ko ? ", " : "・";
  const hasLoadedTags = me.tags !== undefined;
  const generalSummary = generalTags.length
    ? generalTags.map((tag) => tag.name).join(tagJoiner)
    : hasLoadedTags
      ? ko
        ? "선택한 취향이 없습니다"
        : "選択した好みはありません"
      : ko
        ? "취향 정보를 확인할 수 없습니다"
        : "好みの情報を確認できません";
  const oshiSummary = oshiTags.length
    ? oshiTags.map((tag) => tag.name).join(tagJoiner)
    : hasLoadedTags
      ? ko
        ? "선택한 최애가 없습니다"
        : "未設定"
      : ko
        ? "최애 정보를 확인할 수 없습니다"
        : "推し情報を確認できません";
  const visibleAlbumPreviews: readonly MyAlbumPreviewItem[] =
    albumPreviews ?? previews;
  const fieldText = (status: string) =>
    status === "loading"
      ? ko
        ? "불러오는 중입니다"
        : "読み込み中です"
      : status === "error"
        ? ko
          ? "불러오지 못했습니다"
          : "読み込めませんでした"
        : ko
          ? "설정된 정보가 없습니다"
          : "設定されていません";
  const pref = editValues.preference;
  const trip = editValues.trip;
  const genderLabels = ko
    ? { ANY: "무관", SAME: "동성", MALE: "남성", FEMALE: "여성" }
    : { ANY: "指定なし", SAME: "同性", MALE: "男性", FEMALE: "女性" };
  const matchingText =
    pref.status === "ready" && pref.data
      ? `${pref.data.ageGroups.map((age) => `${age}${ko ? "대" : "代"}`).join(", ")} / ${genderLabels[pref.data.genderPref]}`
      : fieldText(pref.status);
  const tripText =
    trip.status === "ready" && trip.data
      ? `${trip.data.startDate} ~ ${trip.data.endDate}`
      : fieldText(trip.status);
  const joinedText =
    joinedAtLabel !== undefined
      ? joinedAtLabel?.trim() || null
      : flow.session?.user.id === identity.accountId
        ? formatJoinedAt(flow.session.user.created_at, identity.language)
        : null;

  const openAlbumPreview = (item: MyAlbumPreviewItem) => {
    if (
      !guard.current.active ||
      guard.current.scope !== scope ||
      guard.current.generation !== guardGeneration
    )
      return;
    if (onSelectAlbum) {
      onSelectAlbum(item);
      return;
    }
    router.push({
      pathname: "/matches/[matchId]/album",
      params: { matchId: String(item.matchId) },
    });
  };

  return (
    <Screen
      contentStyle={styles.screenContent}
      backgroundColor={theme.color.pageG}
    >
      <Text style={[styles.pageTitle, { fontFamily: boldFont }]}>
        {ko ? "마이페이지" : "マイページ"}
      </Text>

      <Card style={styles.sectionCard}>
        <View style={styles.profileTopRow}>
          <View style={styles.avatarWrap}>
            {me.profileImageUrl ? (
              <Image
                source={{ uri: me.profileImageUrl }}
                style={styles.avatarImage}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={[styles.avatarInitial, { fontFamily: boldFont }]}>
                  {avatarInitial}
                </Text>
              </View>
            )}
            <View
              accessible
              accessibilityLabel={countryText}
              style={styles.avatarFlagBadge}
            >
              {me.country === "KR" ? (
                <FlagKrIllustration size={14} />
              ) : (
                <FlagJpIllustration size={14} />
              )}
            </View>
          </View>
          <View style={styles.profileInfoCol}>
            <Text
              numberOfLines={1}
              ellipsizeMode="tail"
              style={[styles.profileName, { fontFamily: boldFont }]}
            >
              {displayName}
            </Text>
            {(genderText || me.ageGroup !== undefined) && (
              <View style={styles.metaLine}>
                {genderText ? (
                  <View
                    accessible
                    accessibilityLabel={genderText}
                    style={styles.genderIconWrap}
                  >
                    {me.gender === "MALE" ? (
                      <GenderMale size={15} color={theme.color.brandDeep} />
                    ) : (
                      <GenderFemale size={15} color={theme.color.like} />
                    )}
                  </View>
                ) : null}
                {me.ageGroup !== undefined ? (
                  <Text style={[styles.metaText, { fontFamily: regularFont }]}>
                    {`${me.ageGroup}${ko ? "대" : "代"}`}
                  </Text>
                ) : null}
              </View>
            )}
          </View>
          {me.verifyStatus ? (
            <View
              style={[
                styles.verifyPill,
                verified ? styles.verifyPillDone : styles.verifyPillPending,
              ]}
            >
              <IdentificationCard
                size={14}
                color={verified ? theme.color.positive : theme.color.labelAlt}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.verifyPillText,
                  {
                    fontFamily: boldFont,
                    color: verified
                      ? theme.color.positive
                      : theme.color.labelAlt,
                  },
                ]}
              >
                {verified
                  ? ko
                    ? "인증 완료"
                    : "認証済み"
                  : ko
                    ? "인증 전"
                    : "認証前"}
              </Text>
            </View>
          ) : null}
        </View>

        {profile?.scope !== scope ? (
          <Text style={[styles.statusHint, { fontFamily: regularFont }]}>
            {ko
              ? "프로필을 불러오는 중입니다"
              : "プロフィールを読み込んでいます"}
          </Text>
        ) : profile.error ? (
          <View style={styles.errorStack}>
            <ErrorNotice language={identity.language}>
              {ko
                ? "프로필 갱신에 실패해 이전 정보를 표시합니다"
                : "プロフィールを更新できず、以前の情報を表示しています"}
            </ErrorNotice>
            <Button
              secondary
              size="small"
              language={identity.language}
              label={ko ? "다시 시도" : "再試行"}
              onPress={() => setRevision((x) => x + 1)}
            />
          </View>
        ) : null}

        {joinedText ? (
          <View style={styles.trustRow}>
            <CalendarBlank size={16} color={theme.color.labelDesc} />
            <Text style={[styles.trustText, { fontFamily: regularFont }]}>
              {joinedText}
            </Text>
          </View>
        ) : null}

        <Button
          secondary
          size="small"
          language={identity.language}
          label={ko ? "프로필 수정" : "プロフィールを編集"}
          onPress={() => router.push("/(onboarding)/profile?from=my")}
        />

        <View style={styles.statsSection}>
          {result?.scope !== scope ? (
            <View style={styles.statsLoadingWrap}>
              <View style={styles.statsRow}>
                {[0, 1, 2].map((idx) => (
                  <View
                    key={idx}
                    style={[styles.statCol, idx > 0 && styles.statColDivider]}
                  >
                    <View style={styles.statSkeletonVal} />
                    <View style={styles.statSkeletonLbl} />
                  </View>
                ))}
              </View>
              <Text
                style={[styles.statusHintCenter, { fontFamily: regularFont }]}
              >
                {ko
                  ? "활동 정보를 불러오는 중입니다"
                  : "活動情報を読み込んでいます"}
              </Text>
            </View>
          ) : result.error ? (
            <View style={styles.errorStack}>
              <ErrorNotice language={identity.language}>
                {ko
                  ? "활동 정보를 불러오지 못했습니다"
                  : "活動情報を読み込めませんでした"}
              </ErrorNotice>
              <Button
                secondary
                size="small"
                language={identity.language}
                label={ko ? "다시 시도" : "再試行"}
                onPress={() => setRevision((x) => x + 1)}
              />
            </View>
          ) : (
            <View style={styles.statsRow}>
              {rows.map((item, idx) => (
                <View
                  key={item.label}
                  style={[styles.statCol, idx > 0 && styles.statColDivider]}
                >
                  <View style={styles.statValueRow}>
                    <Text
                      style={[
                        styles.statValue,
                        { fontFamily: boldFont, fontVariant: ["tabular-nums"] },
                      ]}
                    >
                      {item.value === null ? "-" : String(item.value)}
                    </Text>
                    {item.value !== null ? (
                      <Text
                        style={[styles.statUnit, { fontFamily: regularFont }]}
                      >
                        {item.unit}
                      </Text>
                    ) : null}
                  </View>
                  <Text
                    numberOfLines={2}
                    style={[styles.statLabel, { fontFamily: regularFont }]}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Card>

      {visibleAlbumPreviews.length > 0 ? (
        <Card style={styles.albumStripCard}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              if (
                !guard.current.active ||
                guard.current.scope !== scope ||
                guard.current.generation !== guardGeneration
              )
                return;
              if (onPressAlbumsHeader) {
                onPressAlbumsHeader();
                return;
              }
              if (visibleAlbumPreviews[0]) {
                openAlbumPreview(visibleAlbumPreviews[0]);
              }
            }}
            style={styles.albumHeaderRow}
          >
            <Text style={[styles.albumHeaderTitle, { fontFamily: boldFont }]}>
              {ko ? "앨범" : "アルバム"}
            </Text>
            <Text style={[styles.albumHeaderCount, { fontFamily: boldFont }]}>
              {ko
                ? `${visibleAlbumPreviews.length}개 표시`
                : `${visibleAlbumPreviews.length}件表示`}
            </Text>
            <CaretRight size={16} color={theme.color.labelAssist} />
          </Pressable>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.albumScrollContent}
          >
            {visibleAlbumPreviews.map((album) => {
              const albumTitle =
                album.title?.trim() || (ko ? "여행 앨범" : "旅行アルバム");
              return (
                <Pressable
                  key={`${album.matchId}-${album.albumId}`}
                  accessibilityRole="button"
                  onPress={() => openAlbumPreview(album)}
                  style={styles.albumTile}
                >
                  <View style={styles.albumThumbBox}>
                    {album.coverUrl ? (
                      <Image
                        source={{ uri: album.coverUrl }}
                        style={styles.albumThumbImage}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={styles.albumThumbFallback}>
                        <Images size={28} color={theme.color.brand} />
                      </View>
                    )}
                    {typeof album.spotCount === "number" ? (
                      <View style={styles.albumSpotBadge}>
                        <MapPin
                          size={12}
                          color={theme.color.surface}
                          weight="fill"
                        />
                        <Text
                          style={[
                            styles.albumSpotBadgeText,
                            { fontFamily: boldFont },
                          ]}
                        >
                          {String(album.spotCount)}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[
                      styles.albumTileTitle,
                      { fontFamily: semiboldFont },
                    ]}
                  >
                    {albumTitle}
                  </Text>
                  {album.dateLabel ? (
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[
                        styles.albumTileMeta,
                        { fontFamily: regularFont },
                      ]}
                    >
                      {album.dateLabel}
                    </Text>
                  ) : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </Card>
      ) : null}

      <Text style={[styles.groupLabel, { fontFamily: semiboldFont }]}>
        {ko ? "나의 취향" : "わたしの好み"}
      </Text>
      <Card style={styles.listCard}>
        <View style={styles.prefRow}>
          <View style={styles.prefTextCol}>
            <Text style={[styles.prefTitle, { fontFamily: semiboldFont }]}>
              {ko ? "취향" : "旅の好み"}
            </Text>
            <Text
              numberOfLines={2}
              ellipsizeMode="tail"
              style={[styles.prefDesc, { fontFamily: regularFont }]}
            >
              {generalSummary}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(onboarding)/tags?from=my")}
            style={styles.inlineEditBtn}
          >
            <Text style={[styles.inlineEditText, { fontFamily: semiboldFont }]}>
              {ko ? "수정" : "修正"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.rowDivider} />
        <View style={styles.prefRow}>
          <View style={styles.prefTextCol}>
            <Text style={[styles.prefTitle, { fontFamily: semiboldFont }]}>
              {ko ? "최애" : "推し"}
            </Text>
            <Text
              numberOfLines={2}
              ellipsizeMode="tail"
              style={[styles.prefDesc, { fontFamily: regularFont }]}
            >
              {oshiSummary}
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push("/(onboarding)/tags?from=my")}
            style={styles.inlineEditBtn}
          >
            <Text style={[styles.inlineEditText, { fontFamily: semiboldFont }]}>
              {ko ? "수정" : "修正"}
            </Text>
          </Pressable>
        </View>

        {identity.role === "traveler" ? (
          <>
            <View style={styles.rowDivider} />
            <View style={styles.prefRow}>
              <View style={styles.prefTextCol}>
                <Text style={[styles.prefTitle, { fontFamily: semiboldFont }]}>
                  {ko ? "매칭 조건" : "マッチング条件"}
                </Text>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.prefDesc, { fontFamily: regularFont }]}
                >
                  {matchingSummary !== undefined
                    ? matchingSummary || fieldText("ready")
                    : matchingText}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/(onboarding)/preferences?from=my")}
                style={styles.inlineEditBtn}
              >
                <Text
                  style={[styles.inlineEditText, { fontFamily: semiboldFont }]}
                >
                  {ko ? "수정" : "修正"}
                </Text>
              </Pressable>
            </View>
            <View style={styles.rowDivider} />
            <View style={styles.prefRow}>
              <View style={styles.prefTextCol}>
                <Text style={[styles.prefTitle, { fontFamily: semiboldFont }]}>
                  {ko ? "여행 일정" : "旅行日程"}
                </Text>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[styles.prefDesc, { fontFamily: regularFont }]}
                >
                  {tripSummary !== undefined
                    ? tripSummary || fieldText("ready")
                    : tripText}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push("/(onboarding)/trip?from=my")}
                style={styles.inlineEditBtn}
              >
                <Text
                  style={[styles.inlineEditText, { fontFamily: semiboldFont }]}
                >
                  {ko ? "수정" : "修正"}
                </Text>
              </Pressable>
            </View>
          </>
        ) : null}
      </Card>

      <Text style={[styles.groupLabel, { fontFamily: semiboldFont }]}>
        {ko ? "여행 기록" : "旅の記録"}
      </Text>
      <Card style={styles.sectionCard}>
        {history?.scope !== scope ? (
          <View style={styles.errorStack}>
            <LoadingSkeleton
              shape="rows"
              label={
                ko
                  ? "여행 기록을 불러오는 중입니다"
                  : "旅の記録を読み込んでいます"
              }
            />
            <Text style={[styles.statusHint, { fontFamily: regularFont }]}>
              {ko
                ? "여행 기록을 불러오는 중입니다"
                : "旅の記録を読み込んでいます"}
            </Text>
          </View>
        ) : history.error ? (
          <View style={styles.errorStack}>
            <ErrorNotice language={identity.language}>
              {ko
                ? "여행 기록을 불러오지 못했습니다"
                : "旅の記録を読み込めませんでした"}
            </ErrorNotice>
            <Button
              secondary
              size="small"
              language={identity.language}
              label={ko ? "다시 시도" : "再試行"}
              onPress={() => setRevision((x) => x + 1)}
            />
          </View>
        ) : !history.rows.length ? (
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconCircle}>
              <MapTrifold size={22} color={theme.color.brandDeep} />
            </View>
            <Label
              center
              tone="desc"
              variant="desc"
              language={identity.language}
            >
              {ko ? "아직 여행 기록이 없습니다" : "まだ旅の記録がありません"}
            </Label>
          </View>
        ) : (
          <View style={styles.historyList}>
            {history.rows.map((item) => {
              const title = item.courseMap
                ? typeof item.courseMap.title === "string"
                  ? item.courseMap.title
                  : displayText(item.courseMap.title, identity.language)
                : ko
                  ? "지도 정보 없음"
                  : "秘密の地図情報なし";
              const endedAlbum =
                item.status === "COMPLETED" || item.status === "EXPIRED";
              const stateText =
                item.status === "COMPLETED"
                  ? ko
                    ? "여행 완료"
                    : "旅行完了"
                  : item.status === "EXPIRED"
                    ? ko
                      ? "기간 종료"
                      : "期間終了"
                    : item.status === "ON_COURSE" || item.status === "MATCHED"
                      ? ko
                        ? "진행 중"
                        : "進行中"
                      : ko
                        ? "매칭 종료"
                        : "マッチング終了";
              const isCompleted = item.status === "COMPLETED";
              const isActive =
                item.status === "ON_COURSE" || item.status === "MATCHED";

              return (
                <View key={item.matchId} style={styles.historyCard}>
                  <View style={styles.historyHeader}>
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[
                        styles.historyTitle,
                        { fontFamily: semiboldFont },
                      ]}
                    >
                      {title}
                    </Text>
                    <View
                      style={[
                        styles.statusBadge,
                        isCompleted
                          ? styles.statusBadgePositive
                          : isActive
                            ? styles.statusBadgeBrand
                            : styles.statusBadgeNeutral,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusBadgeText,
                          {
                            fontFamily: boldFont,
                            color: isCompleted
                              ? theme.color.positive
                              : isActive
                                ? theme.color.brandInk2
                                : theme.color.labelAlt,
                          },
                        ]}
                      >
                        {stateText}
                      </Text>
                    </View>
                  </View>
                  {endedAlbum || item.status === "ON_COURSE" ? (
                    <View style={styles.historyActions}>
                      {endedAlbum ? (
                        <View style={styles.flexAction}>
                          <Button
                            secondary
                            tone="weak"
                            size="small"
                            language={identity.language}
                            label={ko ? "앨범 보기" : "アルバムを見る"}
                            onPress={() =>
                              router.push({
                                pathname: "/matches/[matchId]/album",
                                params: { matchId: String(item.matchId) },
                              })
                            }
                          />
                        </View>
                      ) : null}
                      {item.status === "ON_COURSE" || endedAlbum ? (
                        <View style={styles.flexAction}>
                          <Button
                            secondary
                            size="small"
                            language={identity.language}
                            label={ko ? "방문 기록" : "訪問の記録"}
                            onPress={() =>
                              router.push({
                                pathname: "/matches/[matchId]/visits",
                                params: { matchId: String(item.matchId) },
                              })
                            }
                          />
                        </View>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              );
            })}
          </View>
        )}
      </Card>

      <Text style={[styles.groupLabel, { fontFamily: semiboldFont }]}>
        {ko ? "앱 설정" : "アプリ設定"}
      </Text>
      <Card style={styles.listCard}>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/chats")}
          style={styles.menuRow}
        >
          <ChatCircle size={20} color={theme.color.grey500} />
          <Text style={[styles.menuRowText, { fontFamily: mediumFont }]}>
            {ko ? "대화 목록" : "チャット一覧"}
          </Text>
          <CaretRight size={16} color={theme.color.labelAssist} />
        </Pressable>
        <View style={styles.rowDivider} />
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (onOpenNotifications) {
              onOpenNotifications();
              return;
            }
            router.push("/notifications");
          }}
          style={styles.menuRow}
        >
          <Bell size={20} color={theme.color.grey500} />
          <Text style={[styles.menuRowText, { fontFamily: mediumFont }]}>
            {ko ? "알림" : "通知"}
          </Text>
          <CaretRight size={16} color={theme.color.labelAssist} />
        </Pressable>
        <View style={styles.rowDivider} />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.navigate("/account")}
          style={styles.menuRow}
        >
          <Gear size={20} color={theme.color.grey500} />
          <Text style={[styles.menuRowText, { fontFamily: mediumFont }]}>
            {ko ? "프로필 및 계정 관리" : "プロフィールとアカウント管理"}
          </Text>
          <CaretRight size={16} color={theme.color.labelAssist} />
        </Pressable>
        <View style={styles.rowDivider} />
        <View style={styles.menuRow}>
          <Translate size={20} color={theme.color.grey500} />
          <Text style={[styles.menuRowText, { fontFamily: mediumFont }]}>
            {ko ? "언어" : "言語"}
          </Text>
          <Text style={[styles.menuValueText, { fontFamily: regularFont }]}>
            {ko ? "한국어" : "日本語"}
          </Text>
        </View>
      </Card>

      {logoutError === JSON.stringify([scope, guardGeneration]) ? (
        <Text style={[styles.statusHint, { fontFamily: regularFont }]}>
          {ko ? "로그아웃하지 못했습니다" : "ログアウトできませんでした"}
        </Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          const current = guard.current;
          if (
            !current.active ||
            current.scope !== scope ||
            current.generation !== guardGeneration ||
            current.loggingOut
          )
            return;
          if (onLogout) {
            onLogout();
            return;
          }
          if (!flow.flow || flow.busy) return;
          current.loggingOut = true;
          setLogoutError(null);
          void flow.flow
            .logout()
            .catch(() => {
              if (
                guard.current === current &&
                current.active &&
                current.generation === guardGeneration
              )
                setLogoutError(JSON.stringify([scope, guardGeneration]));
            })
            .finally(() => {
              if (guard.current === current) current.loggingOut = false;
            });
        }}
        style={styles.logoutButton}
      >
        <Text style={[styles.logoutText, { fontFamily: regularFont }]}>
          {ko ? "로그아웃" : "ログアウト"}
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    backgroundColor: theme.color.pageG,
    paddingHorizontal: theme.space.screen,
    paddingTop: theme.space.md,
    paddingBottom: theme.space.xxl,
    gap: 0,
  },
  pageTitle: {
    fontSize: theme.typography.tabTitle.fontSize,
    lineHeight: theme.typography.tabTitle.lineHeight,
    letterSpacing: theme.typography.tabTitle.letterSpacing,
    color: theme.color.labelNormal,
    marginLeft: 4,
    marginBottom: 14,
  },
  sectionCard: {
    padding: theme.space.screen,
    borderRadius: theme.radius.card,
    gap: 14,
  },
  listCard: {
    paddingVertical: 4,
    paddingHorizontal: theme.space.screen,
    borderRadius: theme.radius.card,
  },
  profileTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatarWrap: {
    position: "relative",
    width: 60,
    height: 60,
    flexShrink: 0,
  },
  avatarFlagBadge: {
    position: "absolute",
    right: -2,
    bottom: -2,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.color.surface,
    borderWidth: 2,
    borderColor: theme.color.surface,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.pill,
  },
  avatarFallback: {
    width: 60,
    height: 60,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    fontSize: 22,
    lineHeight: 28,
    color: theme.color.brandDeep,
  },
  profileInfoCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  profileName: {
    fontSize: 19,
    lineHeight: 26,
    color: theme.color.labelNormal,
  },
  verifyPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderRadius: theme.radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexShrink: 0,
  },
  verifyPillDone: {
    backgroundColor: theme.color.positiveWeak,
  },
  verifyPillPending: {
    backgroundColor: theme.color.grey100,
  },
  verifyPillText: {
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
  },
  metaLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  genderIconWrap: {
    alignItems: "center",
    justifyContent: "center",
  },
  metaText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
    includeFontPadding: false,
  },
  statusHint: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
  },
  statusHintCenter: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
    textAlign: "center",
  },
  errorStack: {
    gap: theme.space.sm,
  },
  statsSection: {
    marginTop: 4,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: theme.color.grey100,
  },
  statsLoadingWrap: {
    gap: theme.space.sm,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "stretch",
  },
  statCol: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    gap: 2,
  },
  statColDivider: {
    borderLeftWidth: 1,
    borderLeftColor: theme.color.dividerStat,
  },
  statValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  statValue: {
    fontSize: 22,
    lineHeight: 28,
    color: theme.color.labelNormal,
  },
  statUnit: {
    fontSize: 12,
    lineHeight: 16,
    color: theme.color.labelDesc,
  },
  statLabel: {
    fontSize: 12,
    lineHeight: 18,
    color: theme.color.labelDesc,
    textAlign: "center",
  },
  statSkeletonVal: {
    width: 34,
    height: 24,
    borderRadius: 6,
    backgroundColor: theme.color.skeleton,
  },
  statSkeletonLbl: {
    width: 52,
    height: 14,
    borderRadius: 6,
    backgroundColor: theme.color.skeleton,
  },
  groupLabel: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelAlt,
    marginTop: 22,
    marginBottom: 8,
    marginLeft: 4,
  },
  prefRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 14,
  },
  prefTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  prefTitle: {
    fontSize: 16,
    lineHeight: 22,
    color: theme.color.labelNormal,
  },
  prefDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.color.labelDesc,
  },
  inlineEditBtn: {
    minHeight: 36,
    borderRadius: 10,
    backgroundColor: theme.color.grey100,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  inlineEditText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelNeutral,
  },
  rowDivider: {
    height: 1,
    backgroundColor: theme.color.grey100,
  },
  menuRow: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
  },
  menuRowText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    color: theme.color.labelNeutral,
  },
  emptyBox: {
    backgroundColor: theme.color.fillG,
    borderRadius: theme.radius.cardSub,
    paddingVertical: 20,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 10,
  },
  emptyIconCircle: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  historyList: {
    gap: 10,
  },
  historyCard: {
    backgroundColor: theme.color.fillG,
    borderRadius: theme.radius.cardSub,
    padding: 14,
    gap: 10,
  },
  historyHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 10,
  },
  historyTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 15,
    lineHeight: 21,
    color: theme.color.labelNormal,
  },
  statusBadge: {
    borderRadius: theme.radius.xs,
    paddingHorizontal: 8,
    paddingVertical: 3,
    flexShrink: 0,
  },
  statusBadgePositive: {
    backgroundColor: theme.color.positiveWeak,
  },
  statusBadgeBrand: {
    backgroundColor: theme.color.brandWeak,
  },
  statusBadgeNeutral: {
    backgroundColor: theme.color.grey100,
  },
  statusBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    includeFontPadding: false,
  },
  historyActions: {
    flexDirection: "row",
    gap: 8,
  },
  flexAction: {
    flex: 1,
  },
  trustRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  trustText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.color.labelNeutral,
  },
  albumStripCard: {
    marginTop: 12,
    paddingTop: 16,
    paddingBottom: 18,
    paddingHorizontal: 0,
    borderRadius: theme.radius.card,
    gap: 12,
  },
  albumHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: theme.space.screen,
  },
  albumHeaderTitle: {
    fontSize: 17,
    lineHeight: 24,
    color: theme.color.labelNormal,
  },
  albumHeaderCount: {
    fontSize: 17,
    lineHeight: 24,
    color: theme.color.brandDeep,
    marginRight: 2,
  },
  albumScrollContent: {
    paddingHorizontal: theme.space.screen,
    gap: 10,
  },
  albumTile: {
    width: 132,
  },
  albumThumbBox: {
    width: 132,
    height: 132,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: theme.color.brandTint,
    position: "relative",
  },
  albumThumbImage: {
    width: "100%",
    height: "100%",
  },
  albumThumbFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  albumSpotBadge: {
    position: "absolute",
    left: 8,
    top: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    backgroundColor: "rgba(0,12,30,0.55)",
    borderRadius: 6,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  albumSpotBadgeText: {
    fontSize: 12,
    lineHeight: 16,
    color: theme.color.surface,
  },
  albumTileTitle: {
    marginTop: 8,
    paddingLeft: 4,
    fontSize: 14,
    lineHeight: 20,
    color: theme.color.labelNormal,
  },
  albumTileMeta: {
    paddingLeft: 4,
    fontSize: 12,
    lineHeight: 16,
    color: theme.color.labelDesc,
  },
  menuValueText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.color.labelDesc,
  },
  logoutButton: {
    alignSelf: "flex-start",
    marginTop: 20,
    marginLeft: 4,
    paddingVertical: 6,
    paddingHorizontal: 2,
  },
  logoutText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
    textDecorationLine: "underline",
  },
});
