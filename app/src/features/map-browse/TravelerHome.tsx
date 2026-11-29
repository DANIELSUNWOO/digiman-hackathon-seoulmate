import React, { useCallback, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import {
  CaretRight,
  ChatCircleDots,
  LockSimple,
  MapPin,
  Plus,
  Sparkle,
} from "phosphor-react-native";
import Svg, { Circle } from "react-native-svg";
import { BrandWordmark, LogoMark } from "../../brandAssets";
import { LoadingSkeleton } from "../../loading";
import { useSession } from "../../session";
import { theme } from "../../theme";
import {
  Button,
  Card,
  ErrorNotice,
  Label,
  Screen,
  useFontFamily,
} from "../../ui";
import { nextStep } from "../../users";
import { useNavigationLock } from "../chat/useNavigationLock";
import { useScopedNavigation } from "../course-map/useScopedNavigation";
import {
  BellColorContext,
  NotificationBell,
} from "../notifications/NotificationBell";
import { getCurrentTrip } from "../trip/api";
import { seoulToday, type Trip } from "../trip/model";
import { VisitProgress } from "../visit-verify/VisitProgress";
import { HomeSkyline } from "./HomeSkyline";
import { createMatchApi, type ActiveMatch } from "./matches";
import { useHomeNextSpot } from "./useHomeNextSpot";
import { useHomeRecentComment } from "./useHomeRecentComment";

const api = createMatchApi();
const JP_WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

export type TravelerHomeCommentPreview = {
  matchId: number;
  authorName?: string | null;
  authorImageUrl?: string | null;
  body: string;
  isNew?: boolean;
  createdAtLabel?: string | null;
};

export type TravelerHomeNextSpotPreview = {
  matchId: number;
  spotId?: number;
  name: string;
  subtitle?: string | null;
  orderLabel?: string | null;
};

export type TravelerHomeProps = {
  onAiRecommend?: () => void;
  recentCommentsByMatchId?: Readonly<
    Record<number, TravelerHomeCommentPreview | null | undefined>
  >;
  nextSpotByMatchId?: Readonly<
    Record<number, TravelerHomeNextSpotPreview | null | undefined>
  >;
  onPressRecentComment?: (
    matchId: number,
    comment: TravelerHomeCommentPreview,
  ) => void;
  onPressNextSpot?: (
    matchId: number,
    spot: TravelerHomeNextSpotPreview,
  ) => void;
};

export function stackHomeActions(width: number, fontScale: number): boolean {
  // Estimate the longer label width; device font rendering has not been measured.
  // Reserve 32px button padding, 128px text width at scale 1, and 52px card overhead.
  return width <= 0 || width < 52 + 2 * (32 + 128 * fontScale);
}

export function tripCaption(trip: Trip, today = seoulToday()): string {
  const range = `${trip.startDate.replaceAll("-", ".")} - ${trip.endDate.replaceAll("-", ".")}`;
  if (today < trip.startDate || today > trip.endDate) return range;
  const days =
    Math.floor(
      (Date.parse(`${today}T00:00:00Z`) -
        Date.parse(`${trip.startDate}T00:00:00Z`)) /
        86400000,
    ) + 1;
  return `旅行 ${days}日目  ${range}`;
}

export function tripDay(trip: Trip | null, today: string): number | null {
  if (!trip || today < trip.startDate || today > trip.endDate) return null;
  return (
    Math.floor(
      (Date.parse(`${today}T00:00:00Z`) -
        Date.parse(`${trip.startDate}T00:00:00Z`)) /
        86400000,
    ) + 1
  );
}

export function tripWeek(trip: Trip, today: string) {
  const current = new Date(`${today}T00:00:00Z`);
  const monday = current.getTime() - ((current.getUTCDay() + 6) % 7) * 86400000;
  return ["月", "火", "水", "木", "金", "土", "日"].map((label, i) => {
    const date = new Date(monday + i * 86400000).toISOString().slice(0, 10);
    return {
      label,
      date,
      day: Number(date.slice(8)),
      today: date === today,
      inTrip: date >= trip.startDate && date <= trip.endDate,
    };
  });
}

function formatJpShortDate(iso: string): string {
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso.replaceAll("-", "/");
  const month = parsed.getUTCMonth() + 1;
  const day = parsed.getUTCDate();
  const weekday = JP_WEEKDAYS[parsed.getUTCDay()] ?? "";
  return `${month}/${day}(${weekday})`;
}

function formatTripRangeJa(trip: Trip): string {
  return `${formatJpShortDate(trip.startDate)}〜${formatJpShortDate(trip.endDate)}`;
}

function daysUntilStart(trip: Trip | null, today: string): number | null {
  if (!trip || today >= trip.startDate) return null;
  const diff =
    Math.floor(
      (Date.parse(`${trip.startDate}T00:00:00Z`) -
        Date.parse(`${today}T00:00:00Z`)) /
        86400000,
    ) || 0;
  return diff > 0 ? diff : null;
}

export function TravelerHome({
  onAiRecommend,
  recentCommentsByMatchId,
  nextSpotByMatchId,
  onPressRecentComment,
  onPressNextSpot,
}: TravelerHomeProps = {}) {
  const { session, load, ready, busy } = useSession();
  const account = session?.user.id ?? "";
  const token = session?.access_token ?? "";
  const scope = `${account}:${token}`;
  const router = useRouter();
  const navigate = useNavigationLock();
  const [data, setData] = useState<{
    scope: string;
    matches: ActiveMatch[];
    slots: { total: number; used: number };
  } | null>(null);
  const [tripData, setTripData] = useState<{
    scope: string;
    trip: Trip | null;
    error: boolean;
  } | null>(null);
  const [errorScope, setErrorScope] = useState("");
  const [revision, setRevision] = useState(0);
  const [page, setPage] = useState(0);
  const [width, setWidth] = useState(0);
  const { fontScale } = useWindowDimensions();

  const regularFont = useFontFamily("regular", "ja");
  const mediumFont = useFontFamily("medium", "ja");
  const semiboldFont = useFontFamily("semibold", "ja");
  const boldFont = useFontFamily("bold", "ja");

  const stackActions = stackHomeActions(width, fontScale);
  const visible = data?.scope === scope ? data : null;
  const trip = tripData?.scope === scope ? tripData : null;
  const error = errorScope === scope && scope !== ":";

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      const abort = new AbortController();
      setErrorScope("");
      setPage(0);
      void Promise.all([
        api.active(token, abort.signal),
        api.slots(token, account, abort.signal),
      ])
        .then(([matches, slots]) => {
          if (matches.length !== slots.used)
            throw new Error("Inconsistent slots");
          if (alive) setData({ scope, matches, slots });
        })
        .catch(() => {
          if (alive) setErrorScope(scope);
        });
      void getCurrentTrip({ token, signal: abort.signal })
        .then((nextTrip) => {
          if (alive) setTripData({ scope, trip: nextTrip, error: false });
        })
        .catch(() => {
          if (alive)
            setTripData((previous) => ({
              scope,
              trip: previous?.scope === scope ? previous.trip : null,
              error: true,
            }));
        });
      return () => {
        alive = false;
        abort.abort();
      };
    }, [account, token, scope, revision]),
  );

  const needsTrip =
    load.kind === "ready" &&
    load.me.userId === account &&
    nextStep(load.me) === "trip";
  const nickname =
    load.kind === "ready" && load.me.userId === account
      ? load.me.nickname
      : null;
  const today = seoulToday();
  const activeTrip = trip?.trip ?? null;
  const currentDay = tripDay(activeTrip, today);
  const countdown = daysUntilStart(activeTrip, today);
  const isPreTripHome = !visible || visible.matches.length === 0;
  const remainingSlots = visible
    ? Math.max(visible.slots.total - visible.slots.used, 0)
    : 0;
  const focusedMatch =
    visible && visible.matches.length > 0
      ? (visible.matches[Math.min(page, visible.matches.length - 1)] ??
        visible.matches[0])
      : null;
  const extrasEnabled =
    ready &&
    !busy &&
    load.kind === "ready" &&
    load.me.userId === account &&
    load.me.role === "TRAVELER" &&
    (nextStep(load.me) === null || nextStep(load.me) === "trip");
  const loadedNextSpot = useHomeNextSpot(
    account,
    token,
    extrasEnabled && nextSpotByMatchId === undefined,
    focusedMatch?.matchId ?? null,
    focusedMatch?.mapId ?? null,
  );
  const loadedComment = useHomeRecentComment(
    account,
    token,
    extrasEnabled && recentCommentsByMatchId === undefined,
    focusedMatch?.matchId ?? null,
    focusedMatch?.mapId ?? null,
  );
  const navigateExtra = useScopedNavigation(
    JSON.stringify([
      account,
      token,
      extrasEnabled,
      focusedMatch?.matchId,
      focusedMatch?.mapId,
    ]),
  );
  const focusedUnlocked =
    focusedMatch?.chatStatus === "READY" || focusedMatch?.chatStatus === "OPEN";
  const focusedComment = focusedMatch
    ? recentCommentsByMatchId === undefined
      ? loadedComment
      : (recentCommentsByMatchId[focusedMatch.matchId] ?? null)
    : null;
  const focusedNextSpot = focusedMatch
    ? nextSpotByMatchId === undefined
      ? loadedNextSpot
      : (nextSpotByMatchId[focusedMatch.matchId] ?? null)
    : null;

  return (
    <Screen backgroundColor={theme.color.pageG} contentStyle={s.screenContent}>
      <View style={s.heroBand}>
        <View style={s.heroTopBar}>
          <View style={s.brandRow}>
            <LogoMark size={24} variant="white" />
            <BrandWordmark
              language="ja"
              size={20}
              color={theme.color.surface}
            />
          </View>
          <BellColorContext.Provider value={theme.color.surface}>
            <NotificationBell
              lang="ja"
              onPress={() => navigate(() => router.push("/notifications"))}
            />
          </BellColorContext.Provider>
        </View>

        {isPreTripHome ? (
          <>
            <Text style={[s.heroGreet, { fontFamily: boldFont }]}>
              {nickname
                ? `${nickname}さん、今日の\nおすすめが届きました`
                : "今日の\nおすすめが届きました"}
            </Text>
            <Text style={[s.heroSub, { fontFamily: regularFont }]}>
              {activeTrip
                ? formatTripRangeJa(activeTrip)
                : "好みが近いソウルのメイトたちの秘密の地図"}
            </Text>
          </>
        ) : (
          <>
            <Text
              style={[
                s.heroGreet,
                currentDay !== null && s.heroGreetCompact,
                { fontFamily: boldFont },
              ]}
            >
              {currentDay !== null
                ? `ソウル旅行 ${currentDay}日目`
                : nickname
                  ? `${nickname}さんのソウル旅`
                  : "ソウルの旅"}
            </Text>
            {currentDay === null && (
              <Text style={[s.heroSub, { fontFamily: regularFont }]}>
                {activeTrip
                  ? formatTripRangeJa(activeTrip)
                  : "ソウルの旅を楽しみましょう"}
              </Text>
            )}
          </>
        )}

        {!isPreTripHome && currentDay !== null && activeTrip ? (
          <View style={s.weekRow}>
            {tripWeek(activeTrip, today).map((d) => (
              <View key={d.date} style={s.weekCol}>
                <Text style={[s.weekLabel, { fontFamily: mediumFont }]}>
                  {d.label}
                </Text>
                <View
                  style={[
                    s.weekDayCircle,
                    d.inTrip && s.weekDayInTrip,
                    d.today && s.weekDayToday,
                  ]}
                >
                  <Text
                    style={[
                      s.weekDayText,
                      { fontFamily: semiboldFont },
                      d.today && s.weekDayTodayText,
                    ]}
                  >
                    {d.day}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View pointerEvents="none" style={s.skylineSun}>
            <Svg width={18} height={18} viewBox="0 0 20 20">
              <Circle cx={10} cy={10} r={9} fill="#FFFFFF" opacity={0.45} />
            </Svg>
          </View>
        )}

        <View pointerEvents="none" style={s.skylineWrap}>
          <HomeSkyline />
        </View>
      </View>

      <View style={s.bodyStack}>
        {needsTrip && (
          <Card style={s.sectionCard}>
            <Label variant="label" weight="bold" language="ja">
              新しい旅行には日程の登録が必要です
            </Label>
            <Label variant="desc" tone="desc" language="ja">
              日程を登録すると、新しい秘密の地図を選べます。
            </Label>
            <Button
              label="旅行日程を登録する"
              language="ja"
              onPress={() =>
                navigate(() => router.push("/(onboarding)/trip?from=account"))
              }
            />
          </Card>
        )}

        {trip?.error && (
          <Card style={s.sectionCard}>
            <ErrorNotice language="ja">
              旅行日程を確認できませんでした
            </ErrorNotice>
            {!error && (
              <Button
                secondary
                size="small"
                language="ja"
                label="再試行"
                onPress={() => setRevision((x) => x + 1)}
              />
            )}
          </Card>
        )}

        {error && (
          <Card style={s.sectionCard}>
            <ErrorNotice language="ja">
              マッチングを確認できませんでした
            </ErrorNotice>
            <Button
              secondary
              size="small"
              language="ja"
              label="再試行"
              onPress={() => setRevision((x) => x + 1)}
            />
          </Card>
        )}

        {!visible && !error && <LoadingSkeleton label="ホームを読み込み中" />}

        {visible && visible.matches.length === 0 && (
          <>
            <Card style={s.mainWhiteCard}>
              <Text style={[s.cardEyebrow, { fontFamily: mediumFont }]}>
                好みが近いメイトの秘密の地図
              </Text>
              <Text style={[s.cardHeadline, { fontFamily: boldFont }]}>
                旅したい秘密の地図を選ぶ
              </Text>
              <Text style={[s.cardDesc, { fontFamily: regularFont }]}>
                公開スポット2か所を見てから選べます。
              </Text>
              <Button
                language="ja"
                label="秘密の地図を選ぶ"
                disabled={visible.slots.used >= visible.slots.total}
                onPress={() => navigate(() => router.push("/explore"))}
              />
            </Card>

            <View
              style={[
                s.summaryGrid,
                width > 0 && width < 280 && s.summaryGridStack,
              ]}
            >
              <Card style={s.summaryCard}>
                <Text style={[s.cardEyebrow, { fontFamily: mediumFont }]}>
                  {countdown !== null
                    ? "出発まで"
                    : currentDay !== null
                      ? "ソウル旅行"
                      : "旅行日程"}
                </Text>
                {countdown !== null ? (
                  <View style={s.bigNumRow}>
                    <Text style={[s.bigNum, { fontFamily: boldFont }]}>
                      {countdown}
                    </Text>
                    <Text style={[s.bigUnit, { fontFamily: regularFont }]}>
                      日
                    </Text>
                  </View>
                ) : currentDay !== null ? (
                  <View style={s.bigNumRow}>
                    <Text style={[s.bigNum, { fontFamily: boldFont }]}>
                      {currentDay}
                    </Text>
                    <Text style={[s.bigUnit, { fontFamily: regularFont }]}>
                      日目
                    </Text>
                  </View>
                ) : (
                  <Text style={[s.summaryValue, { fontFamily: boldFont }]}>
                    {activeTrip ? "登録済み" : "未登録"}
                  </Text>
                )}
                <Text
                  numberOfLines={1}
                  style={[s.summarySub, { fontFamily: regularFont }]}
                >
                  {activeTrip ? formatTripRangeJa(activeTrip) : "日程未設定"}
                </Text>
              </Card>

              <Card style={s.summaryCard}>
                <Text style={[s.cardEyebrow, { fontFamily: mediumFont }]}>
                  マッチング枠
                </Text>
                <View style={s.bigNumRow}>
                  <Text style={[s.bigNum, { fontFamily: boldFont }]}>
                    {remainingSlots}
                  </Text>
                  <Text style={[s.bigDenom, { fontFamily: boldFont }]}>
                    {`/${visible.slots.total}`}
                  </Text>
                </View>
                <View
                  style={[
                    s.statusPill,
                    remainingSlots > 0
                      ? s.statusPillPositive
                      : s.statusPillDanger,
                  ]}
                >
                  <Text
                    style={[
                      s.statusPillText,
                      {
                        fontFamily: boldFont,
                        color:
                          remainingSlots > 0
                            ? theme.color.positive
                            : theme.color.dangerText,
                      },
                    ]}
                  >
                    {remainingSlots > 0 ? "空きあり" : "満席"}
                  </Text>
                </View>
              </Card>
            </View>

            {onAiRecommend ? (
              <Card onPress={onAiRecommend} style={s.actionRowCard}>
                <View style={s.aiIconCircle}>
                  <Sparkle
                    size={22}
                    color={theme.color.brandDeep}
                    weight="fill"
                  />
                </View>
                <View style={s.actionRowBody}>
                  <Text style={[s.actionRowTitle, { fontFamily: boldFont }]}>
                    AIおすすめコース
                  </Text>
                  <Text style={[s.actionRowSub, { fontFamily: regularFont }]}>
                    日程に合わせた1日コース
                  </Text>
                </View>
                <CaretRight size={18} color={theme.color.labelAssist} />
              </Card>
            ) : null}
          </>
        )}

        {visible && visible.matches.length > 0 && (
          <>
            <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={(e) => {
                  if (width)
                    setPage(
                      Math.min(
                        visible.matches.length - 1,
                        Math.max(
                          0,
                          Math.round(e.nativeEvent.contentOffset.x / width),
                        ),
                      ),
                    );
                }}
              >
                {visible.matches.map((m) => {
                  const chat =
                    m.chatStatus === "READY" || m.chatStatus === "OPEN";
                  const mateName = m.partner?.trim() || "メイト";
                  return (
                    <View
                      key={m.matchId}
                      style={{
                        width: width || 300,
                      }}
                    >
                      <Card style={s.matchSlideCard}>
                        <View style={s.matchAvatarWrap}>
                          {m.partnerProfileImageUrl ? (
                            <Image
                              source={{ uri: m.partnerProfileImageUrl }}
                              style={s.matchAvatarImage}
                              resizeMode="cover"
                            />
                          ) : (
                            <View style={s.matchAvatarFallback}>
                              <Text
                                style={[
                                  s.matchAvatarInitial,
                                  { fontFamily: boldFont },
                                ]}
                              >
                                {mateName.slice(0, 1)}
                              </Text>
                            </View>
                          )}
                        </View>

                        <Text
                          numberOfLines={1}
                          ellipsizeMode="tail"
                          style={[
                            s.matchPartnerTitle,
                            { fontFamily: boldFont },
                          ]}
                        >
                          {m.partner
                            ? `${m.partner}さんの秘密の地図`
                            : "選択中の秘密の地図"}
                        </Text>
                        <Text
                          numberOfLines={1}
                          ellipsizeMode="tail"
                          style={[s.matchMapTitle, { fontFamily: regularFont }]}
                        >
                          {m.title || "選択中の秘密の地図"}
                        </Text>

                        <View style={s.matchProgressBox}>
                          {m.visited !== null && m.total !== null ? (
                            <VisitProgress
                              variant="course"
                              progress={{
                                visited: m.visited,
                                required: m.required,
                                total: m.total,
                              }}
                            />
                          ) : (
                            <Text
                              style={[
                                s.unavailableProgress,
                                { fontFamily: regularFont },
                              ]}
                            >
                              訪問状況を確認できません
                            </Text>
                          )}
                          {m.mapId === null && (
                            <Text
                              style={[
                                s.unavailableProgress,
                                { fontFamily: regularFont },
                              ]}
                            >
                              秘密の地図の情報を確認できません
                            </Text>
                          )}
                        </View>

                        <View
                          style={[
                            s.pairButtonRow,
                            stackActions && s.pairButtonColumn,
                          ]}
                        >
                          <View style={stackActions ? undefined : s.flex1}>
                            <Button
                              size="pair"
                              secondary={chat}
                              tone={chat ? "weak" : "default"}
                              language="ja"
                              label="秘密の地図を見る"
                              disabled={m.mapId === null}
                              onPress={() =>
                                navigate(() =>
                                  router.push({
                                    pathname: "/matches/[matchId]",
                                    params: { matchId: String(m.matchId) },
                                  }),
                                )
                              }
                            />
                          </View>
                          <View style={stackActions ? undefined : s.flex1}>
                            <Button
                              size="pair"
                              secondary={!chat}
                              language="ja"
                              label="チャットする"
                              disabled={!chat}
                              onPress={() =>
                                navigate(() =>
                                  router.push({
                                    pathname: "/chats/[matchId]",
                                    params: { matchId: String(m.matchId) },
                                  }),
                                )
                              }
                            />
                          </View>
                        </View>
                      </Card>
                    </View>
                  );
                })}
              </ScrollView>

              {visible.matches.length > 1 && (
                <View style={s.dotsRow}>
                  {visible.matches.map((m, i) => (
                    <View
                      key={m.matchId}
                      style={[s.dot, i === page ? s.dotActive : s.dotInactive]}
                    />
                  ))}
                </View>
              )}
            </View>

            {visible.slots.used < visible.slots.total && (
              <Pressable
                accessibilityRole="button"
                onPress={() => navigate(() => router.push("/explore"))}
                style={s.dashedAddCard}
              >
                <View style={s.addCircle}>
                  <Plus size={18} color={theme.color.labelAlt} />
                </View>
                <View style={s.actionRowBody}>
                  <Text style={[s.dashedTitle, { fontFamily: boldFont }]}>
                    秘密の地図をもう1つ選ぶ
                  </Text>
                  <Text style={[s.actionRowSub, { fontFamily: regularFont }]}>
                    {`あと${remainingSlots}つ選べます`}
                  </Text>
                </View>
                <CaretRight size={18} color={theme.color.labelAssist} />
              </Pressable>
            )}

            {focusedMatch ? (
              <Card style={s.chatInfoCard}>
                {focusedUnlocked ? (
                  <>
                    <View style={s.chatInfoHeader}>
                      <View style={s.chatCircleOpen}>
                        <ChatCircleDots
                          size={20}
                          color={theme.color.brandDeep}
                          weight="fill"
                        />
                      </View>
                      <View style={s.actionRowBody}>
                        <Text
                          style={[s.actionRowTitle, { fontFamily: boldFont }]}
                        >
                          ピンの半分を達成！
                        </Text>
                        <Text
                          style={[s.actionRowSub, { fontFamily: regularFont }]}
                        >
                          {focusedMatch.partner
                            ? `${focusedMatch.partner}さんとのチャットを開けます`
                            : "メイトとのチャットを開けます"}
                        </Text>
                      </View>
                    </View>
                    <Button
                      size="pair"
                      language="ja"
                      label="チャットを開く"
                      onPress={() =>
                        navigate(() =>
                          router.push({
                            pathname: "/chats/[matchId]",
                            params: { matchId: String(focusedMatch.matchId) },
                          }),
                        )
                      }
                    />
                  </>
                ) : (
                  <View style={s.chatInfoHeader}>
                    <View style={s.chatCircleLocked}>
                      <LockSimple size={18} color={theme.color.labelAssist} />
                    </View>
                    <View style={s.actionRowBody}>
                      <Text
                        style={[s.actionRowTitle, { fontFamily: boldFont }]}
                      >
                        チャット
                      </Text>
                      <Text
                        style={[s.actionRowSub, { fontFamily: regularFont }]}
                      >
                        {focusedMatch.visited !== null &&
                        focusedMatch.required !== null
                          ? `あと${Math.max(focusedMatch.required - focusedMatch.visited, 0)}か所チェックインで開きます`
                          : "ピンの半分にチェックインすると開きます"}
                      </Text>
                    </View>
                  </View>
                )}
              </Card>
            ) : null}

            {focusedMatch && focusedComment && focusedComment.body.trim() ? (
              <Card
                onPress={() => {
                  navigateExtra(() => {
                    if (onPressRecentComment) {
                      onPressRecentComment(
                        focusedMatch.matchId,
                        focusedComment,
                      );
                      return;
                    }
                    router.push({
                      pathname: "/matches/[matchId]/visits",
                      params: { matchId: String(focusedMatch.matchId) },
                    });
                  });
                }}
                style={s.commentPreviewCard}
              >
                <View style={s.commentPreviewHead}>
                  {(focusedComment.authorImageUrl ??
                  focusedMatch.partnerProfileImageUrl) ? (
                    <Image
                      source={{
                        uri:
                          focusedComment.authorImageUrl ??
                          focusedMatch.partnerProfileImageUrl ??
                          "",
                      }}
                      style={s.commentAvatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={s.commentAvatarFallback}>
                      <Text
                        style={[
                          s.commentAvatarInitial,
                          { fontFamily: boldFont },
                        ]}
                      >
                        {(
                          focusedComment.authorName?.trim() ||
                          focusedMatch.partner?.trim() ||
                          "M"
                        ).slice(0, 1)}
                      </Text>
                    </View>
                  )}
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[s.commentAuthorTitle, { fontFamily: boldFont }]}
                  >
                    {`${focusedComment.authorName?.trim() || focusedMatch.partner?.trim() || "メイト"}さんからコメント`}
                  </Text>
                  {focusedComment.isNew ? (
                    <View style={s.newPill}>
                      <Text style={[s.newPillText, { fontFamily: boldFont }]}>
                        NEW
                      </Text>
                    </View>
                  ) : focusedComment.createdAtLabel ? (
                    <Text
                      style={[s.commentMetaTime, { fontFamily: regularFont }]}
                    >
                      {focusedComment.createdAtLabel}
                    </Text>
                  ) : null}
                </View>
                <View style={s.commentBubble}>
                  <Text
                    numberOfLines={2}
                    style={[s.commentBubbleText, { fontFamily: regularFont }]}
                  >
                    {focusedComment.body.trim()}
                  </Text>
                </View>
              </Card>
            ) : null}

            {focusedMatch && focusedNextSpot && focusedNextSpot.name.trim() ? (
              <Card
                onPress={
                  onPressNextSpot ||
                  (focusedMatch.mapId !== null && focusedNextSpot.spotId)
                    ? () =>
                        navigateExtra(() => {
                          if (onPressNextSpot)
                            return onPressNextSpot(
                              focusedMatch.matchId,
                              focusedNextSpot,
                            );
                          if (focusedNextSpot.spotId)
                            router.push({
                              pathname: "/matches/[matchId]/spots/[spotId]",
                              params: {
                                matchId: String(focusedMatch.matchId),
                                spotId: String(focusedNextSpot.spotId),
                              },
                            });
                        })
                    : undefined
                }
                style={s.actionRowCard}
              >
                <View style={s.aiIconCircle}>
                  <MapPin
                    size={20}
                    color={theme.color.brandDeep}
                    weight="fill"
                  />
                </View>
                <View style={s.actionRowBody}>
                  <Text
                    style={[s.nextSpotEyebrow, { fontFamily: semiboldFont }]}
                  >
                    {focusedNextSpot.orderLabel
                      ? `次のスポット ${focusedNextSpot.orderLabel}`
                      : "次のスポット"}
                  </Text>
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[s.actionRowTitle, { fontFamily: boldFont }]}
                  >
                    {focusedNextSpot.name.trim()}
                  </Text>
                  {focusedNextSpot.subtitle ? (
                    <Text
                      numberOfLines={1}
                      ellipsizeMode="tail"
                      style={[s.actionRowSub, { fontFamily: regularFont }]}
                    >
                      {focusedNextSpot.subtitle}
                    </Text>
                  ) : null}
                </View>
                <CaretRight size={18} color={theme.color.labelAssist} />
              </Card>
            ) : null}

            <Card style={s.slotStripCard}>
              <View style={s.slotStripHeader}>
                <Text style={[s.cardEyebrow, { fontFamily: semiboldFont }]}>
                  マッチング枠
                </Text>
                <Text style={[s.slotCountText, { fontFamily: boldFont }]}>
                  {`${visible.slots.used} / ${visible.slots.total}`}
                </Text>
              </View>
              <View
                accessibilityLabel={`マッチング枠 ${visible.slots.used} / ${visible.slots.total}`}
                style={s.slotDotsWrap}
              >
                {Array.from({ length: visible.slots.total }, (_, i) => (
                  <View
                    key={i}
                    style={[
                      s.slotDot,
                      i < visible.slots.used ? s.slotDotUsed : s.slotDotFree,
                    ]}
                  />
                ))}
              </View>
            </Card>
          </>
        )}
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  screenContent: {
    paddingHorizontal: 0,
    paddingTop: 0,
    paddingBottom: theme.space.xxl,
    gap: 0,
  },
  heroBand: {
    backgroundColor: theme.color.brand,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 76,
    overflow: "hidden",
    position: "relative",
  },
  heroTopBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  heroGreet: {
    color: theme.color.surface,
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.5,
    marginTop: 16,
  },
  heroGreetCompact: {
    fontSize: 21,
    lineHeight: 28,
  },
  heroSub: {
    color: "rgba(255,255,255,0.88)",
    fontSize: 13,
    lineHeight: 20,
    marginTop: 4,
  },
  weekRow: {
    flexDirection: "row",
    marginTop: 12,
  },
  weekCol: {
    flex: 1,
    alignItems: "center",
  },
  weekLabel: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    lineHeight: 16,
  },
  weekDayCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    marginTop: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  weekDayInTrip: {
    backgroundColor: "rgba(255,255,255,0.18)",
  },
  weekDayToday: {
    backgroundColor: theme.color.surface,
  },
  weekDayText: {
    color: theme.color.surface,
    fontSize: 15,
    lineHeight: 20,
  },
  weekDayTodayText: {
    color: theme.color.brandDeep,
  },
  skylineSun: {
    position: "absolute",
    right: 30,
    top: 64,
  },
  skylineWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  bodyStack: {
    paddingHorizontal: theme.space.screen,
    marginTop: -36,
    gap: theme.space.md,
  },
  sectionCard: {
    padding: theme.space.screen,
    borderRadius: theme.radius.card,
    gap: 10,
  },
  mainWhiteCard: {
    padding: theme.space.screen,
    borderRadius: theme.radius.card,
    gap: 0,
  },
  cardEyebrow: {
    fontSize: 12,
    lineHeight: 17,
    color: theme.color.labelDesc,
  },
  cardHeadline: {
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: -0.2,
    color: theme.color.labelNormal,
    marginTop: 4,
  },
  cardDesc: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.color.labelDesc,
    marginTop: 8,
    marginBottom: 18,
  },
  summaryGrid: {
    flexDirection: "row",
    gap: 10,
  },
  summaryGridStack: {
    flexDirection: "column",
  },
  summaryCard: {
    flex: 1,
    padding: 18,
    borderRadius: theme.radius.card,
    gap: 6,
  },
  bigNumRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 2,
  },
  bigNum: {
    fontSize: 30,
    lineHeight: 38,
    letterSpacing: -0.5,
    color: theme.color.labelNormal,
  },
  bigUnit: {
    fontSize: 12,
    lineHeight: 17,
    color: theme.color.labelDesc,
  },
  bigDenom: {
    fontSize: 18,
    lineHeight: 24,
    color: theme.color.labelAssist,
  },
  summaryValue: {
    fontSize: 20,
    lineHeight: 28,
    color: theme.color.labelNormal,
  },
  summarySub: {
    fontSize: 12,
    lineHeight: 17,
    color: theme.color.labelDesc,
  },
  statusPill: {
    alignSelf: "flex-start",
    borderRadius: theme.radius.xs,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusPillPositive: {
    backgroundColor: theme.color.positiveWeak,
  },
  statusPillDanger: {
    backgroundColor: theme.color.dangerWeak,
  },
  statusPillText: {
    fontSize: 12,
    lineHeight: 16,
  },
  actionRowCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: theme.radius.card,
  },
  aiIconCircle: {
    width: 44,
    height: 44,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  actionRowBody: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  actionRowTitle: {
    fontSize: 15,
    lineHeight: 21,
    color: theme.color.labelNormal,
  },
  actionRowSub: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
  },
  matchSlideCard: {
    padding: theme.space.screen,
    borderRadius: theme.radius.card,
    alignItems: "center",
    gap: 0,
  },
  matchAvatarWrap: {
    marginBottom: 10,
  },
  matchAvatarImage: {
    width: 64,
    height: 64,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.surface2,
  },
  matchAvatarFallback: {
    width: 64,
    height: 64,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  matchAvatarInitial: {
    fontSize: 22,
    lineHeight: 28,
    color: theme.color.brandDeep,
  },
  matchPartnerTitle: {
    fontSize: 17,
    lineHeight: 24,
    color: theme.color.labelNormal,
    textAlign: "center",
    maxWidth: "100%",
  },
  matchMapTitle: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
    textAlign: "center",
    marginTop: 2,
    marginBottom: 14,
    maxWidth: "100%",
  },
  matchProgressBox: {
    width: "100%",
    gap: 6,
  },
  unavailableProgress: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
    textAlign: "center",
  },
  pairButtonRow: {
    width: "100%",
    flexDirection: "row",
    gap: 8,
    marginTop: 14,
  },
  pairButtonColumn: {
    flexDirection: "column",
  },
  flex1: {
    flex: 1,
  },
  dotsRow: {
    flexDirection: "row",
    alignSelf: "center",
    gap: 8,
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    backgroundColor: theme.color.brandDeep,
  },
  dotInactive: {
    backgroundColor: theme.color.grey300,
  },
  dashedAddCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: theme.radius.card,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: theme.color.grey300,
    backgroundColor: theme.color.surface,
  },
  addCircle: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey100,
    alignItems: "center",
    justifyContent: "center",
  },
  dashedTitle: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.color.labelNormal,
  },
  chatInfoCard: {
    padding: 18,
    borderRadius: theme.radius.card,
    gap: 12,
  },
  chatInfoHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  chatCircleOpen: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  chatCircleLocked: {
    width: 40,
    height: 40,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey100,
    alignItems: "center",
    justifyContent: "center",
  },
  slotStripCard: {
    padding: 16,
    borderRadius: theme.radius.card,
    gap: 10,
  },
  slotStripHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  slotCountText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelNormal,
  },
  slotDotsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  slotDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  slotDotUsed: {
    backgroundColor: theme.color.brandDeep,
  },
  slotDotFree: {
    backgroundColor: theme.color.grey100,
  },
  commentPreviewCard: {
    padding: 16,
    borderRadius: theme.radius.card,
    gap: 10,
  },
  commentPreviewHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  commentAvatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.color.surface2,
  },
  commentAvatarFallback: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  commentAvatarInitial: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.brandDeep,
  },
  commentAuthorTitle: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    lineHeight: 20,
    color: theme.color.labelNormal,
  },
  newPill: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: theme.color.brandTint,
  },
  newPillText: {
    fontSize: 11,
    lineHeight: 16,
    color: theme.color.brandDeep,
  },
  commentMetaTime: {
    fontSize: 12,
    lineHeight: 16,
    color: theme.color.labelDesc,
  },
  commentBubble: {
    marginLeft: 40,
    backgroundColor: theme.color.grey100,
    borderRadius: 16,
    borderTopLeftRadius: 4,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  commentBubbleText: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.color.labelNormal,
  },
  nextSpotEyebrow: {
    fontSize: 12,
    lineHeight: 16,
    color: theme.color.brandDeep,
  },
});
