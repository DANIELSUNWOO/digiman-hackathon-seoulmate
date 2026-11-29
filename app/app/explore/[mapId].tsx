import { japaneseMapTranslation } from "../../src/features/translation/travelerMapText";
import { LoadingSkeleton } from "../../src/loading";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import {
  GenderFemale,
  GenderMale,
  Lightbulb,
  LockSimple,
  ImageBroken,
  Images,
  Translate,
  WarningCircle,
} from "phosphor-react-native";
import { FlagKrIllustration } from "../../src/brandAssets";
import {
  createMatchApi,
  createMatchFlow,
} from "../../src/features/map-browse/matches";
import type {
  LocalizedText,
  MapPreview,
} from "../../src/features/map-browse/model";
import { AppMapView } from "../../src/features/app-map";
import { publicMarkers } from "../../src/features/map-browse/browseMarkers";
import { mapUpdatedAt } from "../../src/features/map-browse/mapUpdatedAt";
import { MatchingMotion } from "../../src/features/map-browse/MatchingMotion";
import { useSession } from "../../src/session";
import { theme } from "../../src/theme";
import {
  AppBar,
  BottomSheet,
  Button,
  Card,
  ErrorNotice,
  Label,
  Notice,
  Screen,
  ScreenFooter,
  useFontFamily,
} from "../../src/ui";

const api = createMatchApi();

export default function Preview() {
  const { mapId: param } = useLocalSearchParams<{ mapId: string }>();
  const mapId = Number(param);
  const router = useRouter();
  const { session, load } = useSession();
  const account = session?.user.id ?? "";
  const token = session?.access_token ?? "";
  const [preview, setPreview] = useState<MapPreview | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [matching, setMatching] = useState(false);
  const [motionAttempt, setMotionAttempt] = useState<{
    generation: number;
    account: string;
    token: string;
    mapId: number;
    matchId: number;
  } | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [selectedSpot, setSelectedSpot] = useState<string | null>(null);
  const [original, setOriginal] = useState(false);
  const [revision, setRevision] = useState(0);

  const regularFont = useFontFamily("regular", "ja");
  const mediumFont = useFontFamily("medium", "ja");
  const semiboldFont = useFontFamily("semibold", "ja");
  const boldFont = useFontFamily("bold", "ja");

  const flow = React.useMemo(
    () => createMatchFlow(api),
    [account, token, mapId],
  );
  const generation = React.useRef(0);
  const focusAbort = React.useRef<AbortController | null>(null);
  const inFlight = React.useRef<symbol | null>(null);
  const identity = React.useRef({ account, token, mapId });
  identity.current = { account, token, mapId };
  const motion = React.useRef<{
    generation: number;
    account: string;
    token: string;
    mapId: number;
    matchId: number;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      const current = ++generation.current;
      setBusy(false);
      setMatching(false);
      setMotionAttempt(null);
      setConfirmCancel(false);
      const abort = new AbortController();
      focusAbort.current = abort;
      setSelectedSpot(null);
      setPreview(null);
      setError(false);
      void api
        .preview(token, mapId, abort.signal)
        .then((p) => {
          if (generation.current === current) setPreview(p);
        })
        .catch(() => {
          if (generation.current === current) setError(true);
        });
      return () => {
        generation.current++;
        motion.current = null;
        setMotionAttempt(null);
        inFlight.current = null;
        setMatching(false);
        abort.abort();
        if (focusAbort.current === abort) focusAbort.current = null;
      };
    }, [account, token, mapId, revision]),
  );

  const markerGeneration = generation.current;
  const text = (value: LocalizedText | null) =>
    value
      ? original
        ? value.original
        : (japaneseMapTranslation(value) ?? value.original)
      : "";

  async function change() {
    if (
      !preview ||
      inFlight.current ||
      !focusAbort.current ||
      focusAbort.current.signal.aborted
    )
      return;
    if (preview.myMatchId === null && preview.slots.used >= preview.slots.total)
      return;
    const attempt = Symbol();
    inFlight.current = attempt;
    const signal = focusAbort.current.signal;
    setBusy(true);
    setError(false);
    const current = generation.current;
    try {
      const result = await flow.change(
        token,
        mapId,
        preview.myMatchId,
        () =>
          generation.current === current &&
          identity.current.account === account &&
          identity.current.token === token &&
          identity.current.mapId === mapId,
        signal,
      );
      if (
        generation.current !== current ||
        identity.current.account !== account ||
        identity.current.token !== token ||
        identity.current.mapId !== mapId ||
        signal.aborted
      )
        return;
      setPreview(result.preview);
      if (preview.myMatchId !== null && result.preview.myMatchId === null) {
        router.dismissTo("/(tabs)");
        return;
      }
      if (
        preview.myMatchId === null &&
        result.preview.myMatchId !== null &&
        result.writeSucceeded &&
        result.confirmedMatchId === result.preview.myMatchId
      ) {
        motion.current = {
          generation: current,
          account,
          token,
          mapId,
          matchId: result.confirmedMatchId!,
        };
        setMotionAttempt(motion.current);
        setMatching(true);
      }
    } catch {
      if (generation.current === current) {
        setError(true);
        setPreview(null);
      }
    } finally {
      if (inFlight.current === attempt) inFlight.current = null;
      if (generation.current === current) setBusy(false);
    }
  }

  const finishMatching = useCallback(() => {
    const m = motion.current;
    if (
      m &&
      m === motionAttempt &&
      generation.current === m.generation &&
      identity.current.account === m.account &&
      identity.current.token === m.token &&
      identity.current.mapId === m.mapId &&
      !focusAbort.current?.signal.aborted &&
      m.matchId === preview?.myMatchId
    ) {
      motion.current = null;
      router.dismissTo("/(tabs)");
    }
  }, [router, preview?.myMatchId, motionAttempt]);

  if (matching)
    return (
      <MatchingMotion
        mine={load.kind === "ready" ? load.me.profileImageUrl : null}
        mate={preview?.mate?.profileImageUrl}
        done={finishMatching}
      />
    );

  const updatedAt = preview ? mapUpdatedAt(preview.lastUpdatedAt) : "";
  const mateNick = preview?.mate?.nickname?.trim() || "メイト";
  const mateAge =
    preview?.mate?.ageGroup !== null && preview?.mate?.ageGroup !== undefined
      ? preview.mate.ageGroup >= 50
        ? "50代以上"
        : `${preview.mate.ageGroup}代`
      : null;

  return (
    <Screen contentStyle={s.screenContent}>
      <AppBar
        title="公開スポット"
        language="ja"
        onBack={() =>
          router.canGoBack() ? router.back() : router.replace("/explore")
        }
      />

      {error && (
        <Card surface="muted" style={s.errorCard}>
          <View style={s.errorCircle}>
            <WarningCircle size={26} color={theme.color.dangerInk} />
          </View>
          <ErrorNotice language="ja">
            状態を確認できませんでした。もう一度確認してください。
          </ErrorNotice>
          <Button
            secondary
            size="small"
            language="ja"
            label="再読み込み"
            onPress={() => setRevision((n) => n + 1)}
          />
        </Card>
      )}

      {!preview && !error && (
        <LoadingSkeleton shape="preview" label="秘密の地図を読み込み中" />
      )}

      {preview && (
        <>
          <View style={s.titleHeader}>
            <View style={s.titleTopRow}>
              <Text
                numberOfLines={2}
                style={[s.mapTitle, { fontFamily: boldFont }]}
              >
                {text(preview.title)}
              </Text>
              <View style={s.spotCountPill}>
                <Text style={[s.spotCountText, { fontFamily: boldFont }]}>
                  {`${preview.spotCount}か所`}
                </Text>
              </View>
            </View>
          </View>

          <View style={s.mateRow}>
            <View style={s.mateAvatarWrap}>
              {preview.mate?.profileImageUrl ? (
                <Image
                  source={{ uri: preview.mate.profileImageUrl }}
                  style={s.mateAvatar}
                  resizeMode="cover"
                />
              ) : (
                <View style={s.mateAvatarFallback}>
                  <Text style={[s.mateInitial, { fontFamily: boldFont }]}>
                    {mateNick.slice(0, 1)}
                  </Text>
                </View>
              )}
              <View style={s.flagBadge}>
                <FlagKrIllustration size={16} />
              </View>
            </View>

            <View style={s.mateInfoCol}>
              <Text
                numberOfLines={1}
                style={[s.mateTitle, { fontFamily: semiboldFont }]}
              >
                {`${mateNick}さんの秘密の地図`}
              </Text>
              <View style={s.mateMetaRow}>
                {preview.mate?.gender === "FEMALE" ? (
                  <View accessible accessibilityLabel="女性">
                    <GenderFemale size={13} color={theme.color.like} />
                  </View>
                ) : preview.mate?.gender === "MALE" ? (
                  <View accessible accessibilityLabel="男性">
                    <GenderMale size={13} color={theme.color.brandDeep} />
                  </View>
                ) : null}
                {mateAge ? (
                  <Text style={[s.mateMetaText, { fontFamily: regularFont }]}>
                    {mateAge}
                  </Text>
                ) : null}
                {preview.mate?.bio ? (
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[s.mateBioText, { fontFamily: regularFont }]}
                  >
                    {preview.mate.bio}
                  </Text>
                ) : null}
              </View>
            </View>

            {updatedAt ? (
              <Text
                testID="map-updated-at"
                style={[s.updatedAt, { fontFamily: regularFont }]}
              >
                {updatedAt}
              </Text>
            ) : null}
          </View>

          {preview.commonTastes.length > 0 && (
            <View style={s.tasteRow}>
              <Text style={[s.mateMetaText, { fontFamily: regularFont }]}>
                共通の好み
              </Text>
              {preview.commonTastes.map((taste) => (
                <View key={taste.tagId} style={s.tasteChip}>
                  <Text style={[s.translateText, { fontFamily: semiboldFont }]}>
                    {taste.name}
                  </Text>
                </View>
              ))}
            </View>
          )}
          <AppMapView
            key={mapId}
            language="ja"
            height={220}
            markers={publicMarkers(preview.previewSpots)}
            onMarkerPress={(id) => {
              if (
                markerGeneration === generation.current &&
                focusAbort.current &&
                !focusAbort.current.signal.aborted &&
                identity.current.account === account &&
                identity.current.token === token &&
                identity.current.mapId === mapId &&
                preview.mapId === mapId &&
                preview.previewSpots.some((spot) => String(spot.spotId) === id)
              )
                setSelectedSpot(id);
            }}
          />

          {preview.caption ? (
            <Text style={[s.mapCaption, { fontFamily: regularFont }]}>
              {text(preview.caption)}
            </Text>
          ) : null}
          <View style={s.spotsList}>
            {preview.previewSpots.map((spot) => {
              const reason = text(spot.reason) || text(spot.review);
              return (
                <View
                  key={spot.spotId}
                  testID={`preview-spot-${spot.spotId}`}
                  style={[
                    s.spotRow,
                    selectedSpot === String(spot.spotId) && s.spotRowSelected,
                  ]}
                >
                  <SpotThumbnail
                    key={spot.photos[0] ?? "empty"}
                    uri={spot.photos[0]}
                    name={spot.name}
                  />
                  <View style={s.spotContent}>
                    <View style={s.spotHeaderRow}>
                      <Text
                        numberOfLines={1}
                        ellipsizeMode="tail"
                        style={[s.spotName, { fontFamily: semiboldFont }]}
                      >
                        {spot.name}
                      </Text>
                      <View style={s.publicBadge}>
                        <Text
                          style={[s.publicBadgeText, { fontFamily: boldFont }]}
                        >
                          公開
                        </Text>
                      </View>
                    </View>
                    {reason ? (
                      <View style={s.reasonRow}>
                        <Lightbulb
                          size={14}
                          color={theme.color.brandDeep}
                          style={s.reasonIcon}
                        />
                        <Text style={[s.spotBody, { fontFamily: regularFont }]}>
                          {reason}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              );
            })}

            {preview.hiddenSpotCount > 0 && (
              <View style={s.lockedRow}>
                <View style={s.lockedCircle}>
                  <LockSimple size={20} color={theme.color.labelAssist} />
                </View>
                <View style={s.lockedBody}>
                  <Text style={[s.lockedTitle, { fontFamily: mediumFont }]}>
                    {`ほか${preview.hiddenSpotCount}か所`}
                  </Text>
                  <Text style={[s.lockedSub, { fontFamily: regularFont }]}>
                    地図を選ぶと公開されます
                  </Text>
                </View>
              </View>
            )}
          </View>

          <ScreenFooter>
            {preview.myMatchId === null &&
              preview.slots.used >= preview.slots.total && (
                <Notice language="ja">枠がいっぱいです</Notice>
              )}
            <Button
              language="ja"
              danger={preview.myMatchId !== null}
              label={
                preview.myMatchId === null
                  ? "この秘密の地図を選ぶ"
                  : "この秘密の地図をやめる"
              }
              loading={busy}
              disabled={
                preview.myMatchId === null &&
                preview.slots.used >= preview.slots.total
              }
              onPress={() =>
                preview.myMatchId === null
                  ? void change()
                  : setConfirmCancel(true)
              }
            />
            <Pressable
              accessibilityRole="button"
              onPress={() => setOriginal((x) => !x)}
              style={s.translateToggle}
            >
              <Translate size={14} color={theme.color.brandDeep} />
              <Text style={[s.translateText, { fontFamily: semiboldFont }]}>
                {original ? "翻訳を見る" : "原文を見る"}
              </Text>
            </Pressable>
          </ScreenFooter>
        </>
      )}

      <BottomSheet
        visible={confirmCancel}
        onClose={() => setConfirmCancel(false)}
      >
        <View style={s.sheetBody}>
          <View style={s.sheetHeroCircle}>
            <WarningCircle size={26} color={theme.color.dangerInk} />
          </View>
          <Label variant="sheetTitle" center language="ja">
            この秘密の地図をやめますか？
          </Label>
          <Label variant="desc" tone="desc" center language="ja">
            マッチングを終了し、選択した枠を返します。
          </Label>
          <View style={s.sheetActions}>
            <Button
              danger
              language="ja"
              label="マッチングをやめる"
              loading={busy}
              onPress={() => {
                setConfirmCancel(false);
                void change();
              }}
            />
            <Button
              secondary
              language="ja"
              label="続ける"
              onPress={() => setConfirmCancel(false)}
            />
          </View>
        </View>
      </BottomSheet>
    </Screen>
  );
}

function SpotThumbnail({ uri, name }: { uri?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const source = uri?.trim();
  return (
    <View testID="preview-spot-thumbnail" style={s.thumbnail}>
      {source && !failed ? (
        <Image
          accessibilityLabel={name}
          source={{ uri: source }}
          resizeMode="cover"
          style={s.thumbnailImage}
          onError={() => setFailed(true)}
        />
      ) : (
        <View
          accessible
          accessibilityLabel={
            failed ? "写真を読み込めませんでした" : "写真なし"
          }
          style={s.thumbnailFallback}
        >
          {failed ? (
            <ImageBroken size={20} color={theme.color.labelAssist} />
          ) : (
            <Images size={20} color={theme.color.labelAssist} />
          )}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  screenContent: { gap: 14 },
  errorCard: { alignItems: "center", gap: theme.space.md },
  errorCircle: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.dangerWeak,
    alignItems: "center",
    justifyContent: "center",
  },
  titleHeader: { marginBottom: -8 },
  titleTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  mapTitle: {
    flex: 1,
    fontSize: 17,
    lineHeight: 24,
    color: theme.color.labelNormal,
  },
  spotCountPill: {
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey100,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  spotCountText: { fontSize: 12, lineHeight: 18, color: theme.color.labelAlt },
  mapCaption: {
    fontSize: 13,
    lineHeight: 20,
    color: theme.color.labelDesc,
    marginBottom: -8,
  },
  translateToggle: {
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  translateText: { fontSize: 12, lineHeight: 18, color: theme.color.brandDeep },
  mateRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  mateAvatarWrap: { position: "relative", flexShrink: 0 },
  mateAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.color.grey200,
  },
  mateAvatarFallback: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  mateInitial: { fontSize: 16, lineHeight: 22, color: theme.color.brandDeep },
  flagBadge: {
    position: "absolute",
    right: -4,
    bottom: -2,
    borderRadius: 3,
    backgroundColor: theme.color.surface,
    padding: 1,
  },
  mateInfoCol: { flex: 1, minWidth: 0, gap: 0 },
  mateTitle: { fontSize: 15, lineHeight: 22, color: theme.color.labelNormal },
  mateMetaRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  mateMetaText: { fontSize: 13, lineHeight: 19, color: theme.color.labelDesc },
  mateBioText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
    color: theme.color.labelDesc,
  },
  updatedAt: {
    flexShrink: 0,
    marginTop: 2,
    fontSize: 12,
    lineHeight: 18,
    color: theme.color.labelAssist,
  },
  tasteRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    marginLeft: 52,
    marginTop: -6,
    gap: 6,
  },
  tasteChip: {
    maxWidth: "100%",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: theme.color.brandTint,
  },
  spotsList: { gap: 0 },
  spotRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.lineAlt,
  },
  spotRowSelected: { backgroundColor: theme.color.brandTint },
  thumbnail: {
    width: 48,
    height: 48,
    flexShrink: 0,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: theme.color.surface2,
  },
  thumbnailImage: { width: "100%", height: "100%" },
  thumbnailFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  spotContent: { flex: 1, minWidth: 0, gap: 6 },
  spotHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  spotName: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
    color: theme.color.labelNormal,
  },
  publicBadge: {
    flexShrink: 0,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandWeak,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  publicBadgeText: {
    fontSize: 12,
    lineHeight: 18,
    color: theme.color.brandInk2,
  },
  reasonRow: { flexDirection: "row", alignItems: "flex-start", gap: 4 },
  reasonIcon: { flexShrink: 0, marginTop: 2 },
  spotBody: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: theme.color.labelDesc,
  },
  lockedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.lineAlt,
  },
  lockedCircle: {
    width: 48,
    height: 48,
    flexShrink: 0,
    borderRadius: 12,
    backgroundColor: theme.color.surface2,
    alignItems: "center",
    justifyContent: "center",
  },
  lockedBody: { flex: 1, minWidth: 0, gap: 0 },
  lockedTitle: { fontSize: 16, lineHeight: 24, color: theme.color.labelNormal },
  lockedSub: { fontSize: 13, lineHeight: 19, color: theme.color.labelDesc },
  sheetBody: { alignItems: "center", gap: 12 },
  sheetHeroCircle: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetActions: { width: "100%", gap: 8, marginTop: 6 },
});
