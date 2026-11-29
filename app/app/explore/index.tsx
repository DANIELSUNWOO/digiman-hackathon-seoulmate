import { japaneseMapTranslation } from "../../src/features/translation/travelerMapText";
import { useFocusEffect, useRouter } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import {
  CaretDown,
  Check,
  GenderFemale,
  GenderMale,
  Heart,
  MapPin,
  WarningCircle,
} from "phosphor-react-native";
import {
  createBrowseController,
  createMapBrowseApi,
  type BrowseState,
  type Filters,
  type Sort,
} from "../../src/features/map-browse";
import { AppMapView } from "../../src/features/app-map";
import { areaMarkers } from "../../src/features/map-browse/browseMarkers";
import { PinRange } from "../../src/features/map-browse/PinRange";
import { EmptyIllustration } from "../../src/features/map-browse/EmptyIllustration";
import { MapCardPhotos } from "../../src/features/map-browse/MapCardPhotos";
import { LoadingSkeleton } from "../../src/loading";
import { theme } from "../../src/theme";
import { useSession } from "../../src/session";
import {
  AppBar,
  BottomSheet,
  Button,
  Card,
  ErrorNotice,
  Label,
  Screen,
  useFontFamily,
} from "../../src/ui";

const SORT_OPTIONS: { sort: Sort | undefined; label: string; desc: string }[] =
  [
    {
      sort: undefined,
      label: "おすすめ",
      desc: "好みに合いやすい順番で表示",
    },
    {
      sort: "POPULAR",
      label: "人気順",
      desc: "選ばれている秘密の地図を優先",
    },
    {
      sort: "RECENT",
      label: "更新順",
      desc: "最近更新された秘密の地図を優先",
    },
    {
      sort: "PINS_ASC",
      label: "スポットが少ない順",
      desc: "気軽に回りやすい秘密の地図から表示",
    },
    {
      sort: "PINS_DESC",
      label: "スポットが多い順",
      desc: "たっぷり巡れる秘密の地図から表示",
    },
  ];

export default function Browse() {
  const { session } = useSession();
  const router = useRouter();
  const api = useMemo(() => createMapBrowseApi(), []);
  const controller = useMemo(() => createBrowseController(api), [api]);
  const [state, setState] = useState<BrowseState>(controller.getState());
  const [draft, setDraft] = useState<Filters | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [countFailed, setCountFailed] = useState(false);
  const [countRevision, setCountRevision] = useState(0);
  const generation = React.useRef(0);
  const token = session?.access_token ?? "";
  const account = session?.user.id ?? "";
  const focused = React.useRef(false);
  const identity = React.useRef({ account, token });
  identity.current = { account, token };
  const refreshView = () => setState(controller.getState());

  const regularFont = useFontFamily("regular", "ja");
  const mediumFont = useFontFamily("medium", "ja");
  const semiboldFont = useFontFamily("semibold", "ja");
  const boldFont = useFontFamily("bold", "ja");

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      generation.current++;
      if (!account || !token) {
        controller.setAccount(null, null);
        refreshView();
        return;
      }
      focused.current = true;
      controller.setAccount(account, token);
      const pending = controller.refresh();
      refreshView();
      void pending.finally(() => {
        if (alive) refreshView();
      });
      return () => {
        focused.current = false;
        alive = false;
        generation.current++;
        setSheetOpen(false);
        controller.cancel();
      };
    }, [controller, account, token]),
  );

  React.useEffect(() => {
    if (!sheetOpen || !draft || !account || !token) {
      setCount(null);
      return;
    }
    const abort = new AbortController();
    let alive = true;
    const current = generation.current;
    setCount(null);
    setCountFailed(false);
    void api
      .browse(token, { ...draft, size: 1 }, 0, abort.signal)
      .then((x) => {
        if (alive && generation.current === current) setCount(x.totalCount);
      })
      .catch(() => {
        if (alive && generation.current === current) setCountFailed(true);
      });
    return () => {
      alive = false;
      abort.abort();
    };
  }, [api, draft, account, token, countRevision, sheetOpen]);

  async function apply(filters: Filters) {
    const current = generation.current;
    setSheetOpen(false);
    const pending = controller.setFilters(filters);
    refreshView();
    await pending;
    if (generation.current === current) refreshView();
  }

  async function more() {
    const current = generation.current;
    const pending = controller.nextPage();
    refreshView();
    await pending;
    if (generation.current === current) refreshView();
  }

  const sameAccount = state.accountId === account;
  const filters = sameAccount ? state.filters : {};
  const result = sameAccount ? state.result : null;
  const stale =
    !!result && JSON.stringify(filters) !== JSON.stringify(state.resultFilters);
  const updating = state.loading && state.loadingPage === 0;
  const pinFiltered =
    filters.minPins !== undefined || filters.maxPins !== undefined;
  const pinSummary = pinFiltered
    ? `スポット ${filters.minPins ?? 5}〜${filters.maxPins ?? "20+"}`
    : "スポット数";
  const currentSortLabel =
    SORT_OPTIONS.find((x) => x.sort === filters.sort)?.label ?? "並び替え";
  const selectedAreaName = result?.areas.find(
    (a) => a.tagId === filters.areaTagId,
  )?.name;

  const markers = areaMarkers(result?.areas ?? [], filters.areaTagId);
  const chipAreas =
    result?.areas.filter(
      (area) =>
        Platform.OS === "web" ||
        !markers.some((marker) => marker.id === String(area.tagId)),
    ) ?? [];
  const areaGeneration = generation.current;
  function toggleArea(id: string) {
    if (
      !focused.current ||
      generation.current !== areaGeneration ||
      identity.current.account !== account ||
      identity.current.token !== token ||
      !account ||
      !token
    )
      return;
    const current = controller.getState();
    if (
      current.accountId !== account ||
      current.loading ||
      stale ||
      JSON.stringify(current.filters) !== JSON.stringify(filters) ||
      !current.result?.areas.some((area) => String(area.tagId) === id)
    )
      return;
    const tagId = Number(id);
    void apply({
      ...current.filters,
      areaTagId: current.filters.areaTagId === tagId ? undefined : tagId,
    });
  }

  return (
    <Screen contentStyle={s.screenContent}>
      <AppBar
        title="秘密の地図を選ぶ"
        language="ja"
        onBack={() =>
          router.canGoBack() ? router.back() : router.replace("/(tabs)")
        }
      />

      <Text style={[s.introDesc, { fontFamily: regularFont }]}>
        秘密の地図をタップすると、公開スポット2か所を見られます。選ぶとそのメイトとマッチングします。
      </Text>

      <View>
        <AppMapView
          markers={markers}
          language="ja"
          height={150}
          cornerRadius={12}
          showLocateButton={false}
          onMarkerPress={toggleArea}
        />
        <View pointerEvents="none" style={s.mapHint}>
          <Text style={[s.mapHintText, { fontFamily: semiboldFont }]}>
            地図を動かして街を探す
          </Text>
        </View>
      </View>
      {(chipAreas.length > 0 ||
        (filters.areaTagId !== undefined &&
          !markers.some(
            (marker) => marker.id === String(filters.areaTagId),
          ))) && (
        <View style={s.areaSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.areaRow}
          >
            {filters.areaTagId !== undefined && (
              <Pressable
                accessibilityRole="button"
                onPress={() => void apply({ ...filters, areaTagId: undefined })}
                style={s.areaChipClear}
              >
                <Text
                  style={[s.areaChipClearText, { fontFamily: semiboldFont }]}
                >
                  エリアを解除
                </Text>
              </Pressable>
            )}
            {chipAreas.map((area) => {
              const selected = filters.areaTagId === area.tagId;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  key={area.tagId}
                  onPress={() => toggleArea(String(area.tagId))}
                  style={[s.areaChip, selected && s.areaChipSelected]}
                >
                  <Text
                    style={[
                      s.areaChipText,
                      { fontFamily: selected ? semiboldFont : mediumFont },
                      selected && s.areaChipTextSelected,
                    ]}
                  >
                    {area.name}
                  </Text>
                  <View
                    style={[
                      s.areaCountBadge,
                      selected && s.areaCountBadgeSelected,
                    ]}
                  >
                    <Text
                      style={[
                        s.areaCountText,
                        { fontFamily: boldFont },
                        selected && s.areaCountTextSelected,
                      ]}
                    >
                      {area.mapCount}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      )}

      <View testID="browse-filter-bar" style={s.filterBar}>
        <View style={s.resultCountColumn}>
          <Text
            numberOfLines={1}
            style={[s.resultCountText, { fontFamily: regularFont }]}
          >
            {result
              ? `${result.areas.find((area) => area.tagId === state.resultFilters?.areaTagId)?.name ?? ""} ${result.totalCount}件`.trim()
              : ""}
          </Text>
        </View>
        {updating && result && (
          <Text
            accessibilityLiveRegion="polite"
            numberOfLines={1}
            style={[s.refreshingHint, { fontFamily: mediumFont }]}
          >
            更新中です
          </Text>
        )}
        <View style={s.filterButtonsRow}>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setDraft({ ...filters });
              setSheetOpen(true);
            }}
            style={[s.filterChip, pinFiltered && s.filterChipActive]}
          >
            <Text
              numberOfLines={1}
              style={[
                s.filterChipText,
                { fontFamily: pinFiltered ? semiboldFont : mediumFont },
                pinFiltered && s.filterChipTextActive,
              ]}
            >
              {pinSummary}
            </Text>
            <CaretDown
              size={12}
              color={
                pinFiltered ? theme.color.surface : theme.color.labelNeutral
              }
            />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setDraft({ ...filters });
              setSheetOpen(true);
            }}
            style={[s.filterChip, !!filters.sort && s.filterChipActive]}
          >
            <Text
              numberOfLines={1}
              style={[
                s.filterChipText,
                { fontFamily: filters.sort ? semiboldFont : mediumFont },
                !!filters.sort && s.filterChipTextActive,
              ]}
            >
              {filters.sort ? currentSortLabel : "並び替え"}
            </Text>
            <CaretDown
              size={12}
              color={
                filters.sort ? theme.color.surface : theme.color.labelNeutral
              }
            />
          </Pressable>
        </View>
      </View>

      {(state.loading || !sameAccount) && !result && (
        <LoadingSkeleton label="秘密の地図を読み込み中" />
      )}
      {stale && !state.loading && (
        <ErrorNotice language="ja">
          更新できませんでした。前の条件の結果を表示しています。
        </ErrorNotice>
      )}

      {sameAccount && state.error != null && (
        <Card surface="muted" style={s.errorCard}>
          <View style={s.errorCircle}>
            <WarningCircle size={26} color={theme.color.dangerInk} />
          </View>
          <ErrorNotice language="ja">読み込めませんでした</ErrorNotice>
          <Button
            secondary
            size="small"
            language="ja"
            label="再試行"
            onPress={() => void apply(filters)}
          />
        </Card>
      )}

      {!stale && !updating && result?.emptyReason === "NO_MATE" && (
        <Card surface="muted" style={s.emptyCard}>
          <EmptyIllustration />
          <Label variant="titleBig" center language="ja">
            条件に合うメイトがまだいません
          </Label>
          <Label variant="desc" tone="desc" center language="ja">
            メイトの年齢層や性別の条件を広げると、選べる秘密の地図が見つかるかもしれません。
          </Label>
          <View style={s.emptyActions}>
            <Button
              language="ja"
              label="条件を変える"
              onPress={() =>
                router.push({
                  pathname: "/(onboarding)/preferences",
                  params: { from: "explore" },
                })
              }
            />
            <Button
              secondary
              language="ja"
              label="ホームに戻る"
              onPress={() => router.dismissTo("/(tabs)")}
            />
          </View>
        </Card>
      )}

      {!stale && !updating && result?.emptyReason === "NO_MAP_IN_RANGE" && (
        <Card surface="muted" style={s.emptyCard}>
          <EmptyIllustration />
          <Label variant="titleBig" center language="ja">
            条件に合う秘密の地図がありません
          </Label>
          <Label variant="desc" tone="desc" center language="ja">
            スポット数の範囲を広げると、見つかるかもしれません。
          </Label>
          <Button
            secondary
            language="ja"
            label="条件をリセット"
            onPress={() => void apply({})}
          />
        </Card>
      )}

      <View testID="browse-cards" style={s.cardsList}>
        {result?.items.map((item) => {
          const mateName = item.mate.nickname?.trim() || "メイト";
          return (
            <Card
              key={item.mapId}
              surface="muted"
              selected={item.myMatchId !== null}
              style={s.mapCard}
              onPress={
                stale || updating
                  ? undefined
                  : () => router.push(`/explore/${item.mapId}`)
              }
            >
              <MapCardPhotos
                photos={item.previewPhotos}
                commonTasteCount={item.commonTasteCount}
                areaName={item.area?.name}
                areaActive={
                  item.area !== null && filters.areaTagId === item.area.tagId
                }
                selected={item.myMatchId !== null}
              />

              <View style={s.cardBody}>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[s.mapCardTitle, { fontFamily: boldFont }]}
                >
                  {japaneseMapTranslation(item.title) ?? item.title.original}
                </Text>

                <View style={s.metaRow}>
                  {item.mate.profileImageUrl ? (
                    <Image
                      source={{ uri: item.mate.profileImageUrl }}
                      style={s.mateAvatar}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={s.mateAvatarFallback}>
                      <Text
                        style={[s.mateAvatarInitial, { fontFamily: boldFont }]}
                      >
                        {mateName.slice(0, 1)}
                      </Text>
                    </View>
                  )}
                  <Text
                    numberOfLines={1}
                    ellipsizeMode="tail"
                    style={[s.metaNick, { fontFamily: mediumFont }]}
                  >
                    {mateName}
                  </Text>
                  {item.mate.gender === "FEMALE" ? (
                    <View accessible accessibilityLabel="女性">
                      <GenderFemale size={13} color={theme.color.like} />
                    </View>
                  ) : item.mate.gender === "MALE" ? (
                    <View accessible accessibilityLabel="男性">
                      <GenderMale size={13} color={theme.color.brandDeep} />
                    </View>
                  ) : null}
                  <View style={s.metaDot} />
                  <View style={s.metaIconGroup}>
                    <MapPin
                      size={13}
                      color={theme.color.labelDesc}
                      weight="fill"
                    />
                    <Text style={[s.metaText, { fontFamily: regularFont }]}>
                      {`${item.pinCount}スポット`}
                    </Text>
                  </View>
                  <View style={s.metaDot} />
                  <View style={s.metaIconGroup}>
                    <Heart size={13} color={theme.color.like} weight="fill" />
                    <Text style={[s.metaText, { fontFamily: regularFont }]}>
                      {`${item.selectedCount}回選択`}
                    </Text>
                  </View>
                </View>
              </View>
            </Card>
          );
        })}
      </View>

      {state.loading && state.loadingPage !== 0 && (
        <Text style={[s.loadingMoreText, { fontFamily: regularFont }]}>
          続きを読み込み中です
        </Text>
      )}

      {result?.hasNext && !stale && (
        <Button
          secondary
          language="ja"
          label="もっと見る"
          disabled={state.loading}
          onPress={() => void more()}
        />
      )}

      <BottomSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onDismissed={() => setDraft(null)}
      >
        <View style={s.sheetBody}>
          <Text style={[s.sheetTitle, { fontFamily: boldFont }]}>
            絞り込みと並び順
          </Text>

          {draft && !!result?.areas.length && (
            <View style={s.sheetSection}>
              <Text style={[s.sheetSubTitle, { fontFamily: boldFont }]}>
                エリア
              </Text>
              <View style={s.sheetAreas}>
                {result.areas.map((area) => {
                  const selected = draft.areaTagId === area.tagId;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      key={area.tagId}
                      style={[s.areaChip, selected && s.areaChipSelected]}
                      onPress={() => {
                        setCount(null);
                        setDraft({
                          ...draft,
                          areaTagId: selected ? undefined : area.tagId,
                        });
                      }}
                    >
                      <Text
                        style={[
                          s.areaChipText,
                          selected && s.areaChipTextSelected,
                        ]}
                      >
                        {area.name} {area.mapCount}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
          {draft && (
            <View style={s.sheetSection}>
              <Text style={[s.sheetSubTitle, { fontFamily: boldFont }]}>
                スポット数
              </Text>
              <Text style={[s.sheetDesc, { fontFamily: regularFont }]}>
                秘密の地図に登録されたスポットの数です。
              </Text>
              <PinRange
                min={draft.minPins ?? 5}
                max={draft.maxPins ?? 20}
                onChange={(min, max) => {
                  setCount(null);
                  setDraft(
                    (d) =>
                      d && {
                        ...d,
                        minPins: min,
                        maxPins: max === 20 ? undefined : max,
                      },
                  );
                }}
              />
            </View>
          )}

          <View style={s.sheetSection}>
            <Text style={[s.sheetSubTitle, { fontFamily: boldFont }]}>
              並び替え
            </Text>
            <View style={s.sortList}>
              {SORT_OPTIONS.map((opt) => {
                const selected = draft?.sort === opt.sort;
                return (
                  <Pressable
                    key={opt.label}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setCount(null);
                      setDraft((d) => d && { ...d, sort: opt.sort });
                    }}
                    style={[s.sortRow, selected && s.sortRowSelected]}
                  >
                    <View style={s.sortRowBody}>
                      <Text
                        style={[
                          s.sortRowTitle,
                          { fontFamily: semiboldFont },
                          selected && s.sortRowTitleSelected,
                        ]}
                      >
                        {opt.label}
                      </Text>
                      <Text
                        style={[s.sortRowDesc, { fontFamily: regularFont }]}
                      >
                        {opt.desc}
                      </Text>
                    </View>
                    <View
                      style={[s.radioCircle, selected && s.radioCircleSelected]}
                    >
                      {selected ? (
                        <Check
                          size={12}
                          color={theme.color.surface}
                          weight="bold"
                        />
                      ) : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {countFailed && (
            <Button
              secondary
              size="small"
              language="ja"
              label="件数を再確認"
              onPress={() => setCountRevision((x) => x + 1)}
            />
          )}

          <View style={s.sheetActions}>
            <Button
              language="ja"
              label={count === null ? "件数を確認中" : `${count}件を表示`}
              disabled={count === null}
              onPress={() => {
                if (draft) void apply(draft);
              }}
            />
            <Button
              secondary
              language="ja"
              label="リセット"
              onPress={() => void apply({})}
            />
            <Button
              secondary
              language="ja"
              label="閉じる"
              onPress={() => setSheetOpen(false)}
            />
          </View>
        </View>
      </BottomSheet>
    </Screen>
  );
}

const s = StyleSheet.create({
  screenContent: {
    gap: 12,
  },
  introDesc: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.color.labelDesc,
  },
  mapHint: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: theme.color.surface,
    borderRadius: 12,
  },
  mapHintText: { fontSize: 11, color: theme.color.labelNeutral },
  areaSection: {
    marginHorizontal: -theme.space.screen,
  },
  areaRow: {
    paddingHorizontal: theme.space.screen,
    gap: 8,
    alignItems: "center",
  },
  areaChipClear: {
    height: 34,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey200,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  areaChipClearText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelNeutral,
  },
  areaChip: {
    height: 34,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey100,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  areaChipSelected: {
    backgroundColor: theme.color.brandDeep,
  },
  areaChipText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelAlt,
  },
  areaChipTextSelected: {
    color: theme.color.surface,
  },
  areaCountBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  areaCountBadgeSelected: {
    backgroundColor: theme.color.surface,
  },
  areaCountText: {
    fontSize: 11,
    lineHeight: 15,
    color: theme.color.brandDeep,
  },
  areaCountTextSelected: {
    color: theme.color.brandDeep,
  },
  filterBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  resultCountColumn: {
    flex: 1,
    minWidth: 0,
    height: 32,
    justifyContent: "center",
  },
  refreshingHint: {
    position: "absolute",
    left: 0,
    bottom: -12,
    fontSize: 10,
    lineHeight: 12,
    color: theme.color.brandDeep,
  },
  resultCountText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
    flexShrink: 1,
  },
  filterButtonsRow: {
    maxWidth: "76%",
    flexShrink: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterChip: {
    flexShrink: 1,
    height: 32,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey100,
    paddingHorizontal: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  filterChipActive: {
    backgroundColor: theme.color.brandDeep,
  },
  filterChipText: {
    flexShrink: 1,
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelAlt,
  },
  filterChipTextActive: {
    color: theme.color.surface,
  },
  statusBanner: {
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.brandTint,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  statusBannerText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.brandInk2,
  },
  errorCard: {
    alignItems: "center",
    gap: theme.space.md,
  },
  errorCircle: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.dangerWeak,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCard: {
    alignItems: "center",
    gap: theme.space.md,
    paddingVertical: theme.space.xl,
  },
  emptyActions: {
    width: "100%",
    gap: theme.space.sm,
    marginTop: theme.space.xs,
  },
  cardsList: {
    gap: theme.space.md,
  },
  mapCard: {
    padding: 0,
    overflow: "hidden",
    gap: 0,
  },
  cardBody: {
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 8,
  },
  mapCardTitle: {
    fontSize: 16,
    lineHeight: 22,
    color: theme.color.labelNormal,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 4,
  },
  mateAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.color.grey200,
    marginRight: 2,
  },
  mateAvatarFallback: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 2,
  },
  mateAvatarInitial: {
    fontSize: 11,
    lineHeight: 14,
    color: theme.color.brandDeep,
  },
  metaNick: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelNeutral,
    maxWidth: 110,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.metaDot,
    marginHorizontal: 4,
  },
  metaIconGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  metaText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
  },
  loadingMoreText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
    textAlign: "center",
  },
  sheetBody: {
    gap: 18,
  },
  sheetTitle: {
    ...theme.typography.sheetTitle,
    color: theme.color.labelNormal,
  },
  sheetAreas: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  sheetSection: {
    gap: 8,
  },
  sheetSubTitle: {
    fontSize: 15,
    lineHeight: 21,
    color: theme.color.labelNormal,
  },
  sheetDesc: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
  },
  sortList: {
    gap: 8,
  },
  sortRow: {
    borderRadius: 12,
    backgroundColor: theme.color.grey100,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  sortRowSelected: {
    backgroundColor: theme.color.brandTint,
  },
  sortRowBody: {
    flex: 1,
    gap: 2,
  },
  sortRowTitle: {
    fontSize: 15,
    lineHeight: 21,
    color: theme.color.labelNormal,
  },
  sortRowTitleSelected: {
    color: theme.color.brandDeep,
  },
  sortRowDesc: {
    fontSize: 12,
    lineHeight: 17,
    color: theme.color.labelDesc,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey300,
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleSelected: {
    backgroundColor: theme.color.brandDeep,
  },
  sheetActions: {
    gap: 8,
  },
});
