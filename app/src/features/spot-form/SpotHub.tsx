// M-12 스팟 추가: 검색으로 가는 버튼, 등록한 스팟, 공개 스팟 고르기.
import { MagnifyingGlass } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { AppBar, Button, Screen, useFontFamily } from "../../ui";
import { AppMapView } from "../app-map";
import {
  LoadError,
  Loading,
  MAP_MIN_SPOTS,
  MAP_PREVIEW_SPOTS,
  PageFooter,
  spotMarkers,
  type useMapWithLock,
} from "../mate-home";
import type { SpotFormApi } from "./api";
import { SpotHubList } from "./SpotHubList";
import { strings } from "./strings";

const HUB_MAP_HEIGHT = 280;

export interface SpotHubProps {
  api: SpotFormApi;
  map: ReturnType<typeof useMapWithLock>;
  onBack: () => void;
  onSearch: () => void;
  onOpenSpot: (spotId: number) => void;
  onRemoved: () => void;
  onPickPreviews: () => void;
}

export function SpotHub({
  api,
  map,
  onBack,
  onSearch,
  onOpenSpot,
  onRemoved,
  onPickPreviews,
}: SpotHubProps): ReactElement {
  const { state, retry } = map;
  return (
    <Screen contentStyle={styles.content}>
      <AppBar title={strings.hubTitle} language="ko" onBack={onBack} />
      {/* 불러오지 못해도 스팟은 추가할 수 있다. */}
      <SearchEntry onPress={onSearch} />
      {state.status === "loading" && <Loading shape="rows" />}
      {state.status === "error" && (
        <LoadError error={state.error} onRetry={retry} />
      )}
      {state.status === "ready" && (
        <>
          <View style={styles.map}>
            <AppMapView
              language="ko"
              height={HUB_MAP_HEIGHT}
              markers={spotMarkers(state.data.map.spots)}
            />
          </View>
          <SpotHubList
            api={api}
            spots={state.data.map.spots}
            locked={state.data.locked}
            onOpenSpot={onOpenSpot}
            onRemoved={onRemoved}
          />
          {/* 여행 중에는 서버가 공개 스팟 변경을 막는다. */}
          {!state.data.locked && (
            <PreviewsButton
              count={state.data.map.spots.length}
              onPress={onPickPreviews}
            />
          )}
        </>
      )}
    </Screen>
  );
}

function SearchEntry({ onPress }: { onPress: () => void }): ReactElement {
  const fontFamily = useFontFamily("regular", "ko");
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={styles.search}
    >
      <MagnifyingGlass size={18} color={theme.color.labelDesc} />
      <Text style={[styles.searchText, { fontFamily }]}>
        {strings.searchPlaces}
      </Text>
    </Pressable>
  );
}

interface PreviewsButtonProps {
  count: number;
  onPress: () => void;
}

function PreviewsButton({ count, onPress }: PreviewsButtonProps): ReactElement {
  const enough = count >= MAP_MIN_SPOTS;
  return (
    <PageFooter>
      <Button
        label={
          enough
            ? strings.pickPreviews(MAP_PREVIEW_SPOTS)
            : strings.needSpots(MAP_MIN_SPOTS)
        }
        language="ko"
        disabled={!enough}
        onPress={onPress}
      />
    </PageFooter>
  );
}

const styles = StyleSheet.create({
  content: { gap: 0, paddingTop: 0 },
  map: { marginBottom: theme.space.group },
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
    minHeight: theme.size.touchMin,
    marginTop: theme.space.sm,
    marginBottom: theme.space.md,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.buttonSmall,
    backgroundColor: theme.color.surface2,
  },
  searchText: {
    fontSize: theme.typography.body1.fontSize,
    lineHeight: theme.typography.body1.lineHeight,
    color: theme.color.labelDesc,
  },
});
