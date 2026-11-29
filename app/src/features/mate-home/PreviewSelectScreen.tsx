// M-14 공개 스팟 2곳 지정
import { Fragment, type ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { AppBar, Button, ErrorNotice, Label, Notice, Screen } from "../../ui";
import { AppMapView } from "../app-map";
import { mateHomeApi, type MateHomeApi } from "./api";
import { LoadError, Loading } from "./LoadStatus";
import { MAP_PREVIEW_SPOTS } from "./model";
import { PageFooter } from "./PageFooter";
import { PreviewOption } from "./PreviewOption";
import { spotMarkers } from "./spotMarkers";
import { strings } from "./strings";
import type { MapSpot } from "./types";
import { useMapWithLock } from "./useMapWithLock";
import { usePreviewSelect } from "./usePreviewSelect";

export interface PreviewSelectScreenProps {
  api?: MateHomeApi;
  mapId: number;
  onBack: () => void;
  onSaved: () => void;
}

export function PreviewSelectScreen({
  api = mateHomeApi,
  mapId,
  onBack,
  onSaved,
}: PreviewSelectScreenProps): ReactElement {
  const { state, retry } = useMapWithLock(api, mapId);

  return (
    <Screen contentStyle={styles.content}>
      <AppBar title={strings.previewsTitle} language="ko" onBack={onBack} />
      {state.status === "loading" && <Loading />}
      {state.status === "error" && (
        <LoadError error={state.error} onRetry={retry} />
      )}
      {/* 주소로 바로 들어올 수 있어 여기서도 막는다. */}
      {state.status === "ready" &&
        (state.data.locked ? (
          <Label center language="ko">
            {strings.previewsLocked}
          </Label>
        ) : state.data.map.spots.length < MAP_PREVIEW_SPOTS ? (
          <Label center language="ko">
            {strings.previewsNeedSpots}
          </Label>
        ) : (
          <Selection
            api={api}
            mapId={mapId}
            spots={state.data.map.spots}
            onSaved={onSaved}
          />
        ))}
    </Screen>
  );
}

interface SelectionProps {
  api: MateHomeApi;
  mapId: number;
  spots: MapSpot[];
  onSaved: () => void;
}

function Selection({
  api,
  mapId,
  spots,
  onSaved,
}: SelectionProps): ReactElement {
  const { selected, blockedId, saving, error, toggle, save } = usePreviewSelect(
    api,
    mapId,
    spots,
    onSaved,
  );
  const remaining = MAP_PREVIEW_SPOTS - selected.length;
  const doneLabel = saving ? strings.saving : strings.previewDone;
  return (
    <>
      <View style={styles.guide}>
        <Label language="ko" variant="desc" tone="desc">
          {strings.previewsGuide}
        </Label>
      </View>
      <View style={styles.map}>
        <AppMapView language="ko" markers={spotMarkers(spots)} />
      </View>
      {spots.map((spot) => {
        const chosen = selected.includes(spot.spotId);
        return (
          <Fragment key={spot.spotId}>
            <PreviewOption
              name={spot.name}
              selected={chosen}
              dimmed={!chosen && remaining <= 0}
              onPress={() => toggle(spot.spotId)}
            />
            {/* 목록이 길어도 누른 자리에서 보이게 한다. */}
            {blockedId === spot.spotId && (
              <Notice language="ko">{strings.previewsFull}</Notice>
            )}
          </Fragment>
        );
      })}
      <PageFooter>
        {/* 디자인에는 없지만 저장 전에 잠금 규칙을 알려 준다. */}
        {remaining === 0 && (
          <Label center language="ko" variant="caption" tone="desc">
            {strings.previewsLockNotice}
          </Label>
        )}
        {error && <ErrorNotice language="ko">{error}</ErrorNotice>}
        <Button
          label={
            remaining > 0 ? strings.previewRemaining(remaining) : doneLabel
          }
          language="ko"
          disabled={saving || remaining !== 0}
          onPress={() => void save()}
        />
      </PageFooter>
    </>
  );
}

const styles = StyleSheet.create({
  content: { gap: 0, paddingTop: 0 },
  guide: { marginTop: theme.space.sm, marginBottom: theme.space.md },
  map: { marginBottom: theme.space.md },
});
