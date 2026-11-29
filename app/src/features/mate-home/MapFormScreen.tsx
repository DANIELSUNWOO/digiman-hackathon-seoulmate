// M-11 지도 이름·한 줄 소개: 만들기와 수정이 같은 폼을 쓴다.
import type { ReactElement, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { AppBar, Label, Screen } from "../../ui";
import { mateHomeApi, type MateHomeApi } from "./api";
import { BackButton } from "./BackButton";
import { LoadError, Loading } from "./LoadStatus";
import { MapForm } from "./MapForm";
import { changedFields } from "./model";
import { strings } from "./strings";
import type { MapDetail } from "./types";
import { useIsMounted } from "./useIsMounted";
import { useMapWithLock } from "./useMapWithLock";

export interface NewMapScreenProps {
  api?: MateHomeApi;
  onBack: () => void;
  onCreated: (mapId: number) => void;
  /** 온보딩의 첫 지도일 때 앱바 아래에 붙는 진행 표시 */
  header?: ReactNode;
}

export function NewMapScreen({
  api = mateHomeApi,
  onBack,
  onCreated,
  header,
}: NewMapScreenProps): ReactElement {
  const mounted = useIsMounted();
  const first = header !== undefined;
  return (
    <Screen contentStyle={styles.content}>
      <AppBar
        title={first ? undefined : strings.newMapTitle}
        language="ko"
        onBack={onBack}
      />
      {header}
      <View style={styles.intro}>
        <Label language="ko" variant="titleBig">
          {first ? strings.firstMapHeading : strings.newMapHeading}
        </Label>
        <Label language="ko" variant="desc" tone="desc">
          {strings.newMapGuide}
        </Label>
      </View>
      <MapForm
        variant="create"
        initial={{ title: "", caption: "" }}
        onSubmit={async (input) => {
          const { mapId } = await api.createMap(input);
          if (mounted.current) onCreated(mapId);
        }}
      />
    </Screen>
  );
}

export function EditMapScreen({
  api = mateHomeApi,
  mapId,
  onBack,
  onSaved,
}: {
  api?: MateHomeApi;
  mapId: number;
  onBack: () => void;
  onSaved: () => void;
}) {
  const { state, retry } = useMapWithLock(api, mapId);

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <Label title language="ko">
        {strings.editMapTitle}
      </Label>
      {state.status === "loading" && <Loading shape="form" />}
      {state.status === "error" && (
        <LoadError error={state.error} onRetry={retry} />
      )}
      {/* 주소로 바로 들어올 수 있어 상세의 버튼 숨김과 별개로 여기서도 막는다. */}
      {state.status === "ready" &&
        (state.data.locked ? (
          <Label center language="ko">
            {strings.locked}
          </Label>
        ) : (
          <EditForm api={api} map={state.data.map} onSaved={onSaved} />
        ))}
    </Screen>
  );
}

function EditForm({
  api,
  map,
  onSaved,
}: {
  api: MateHomeApi;
  map: MapDetail;
  onSaved: () => void;
}) {
  const mounted = useIsMounted();
  const initial = { title: map.title, caption: map.caption?.original ?? "" };
  return (
    <MapForm
      variant="edit"
      initial={initial}
      onSubmit={async (input) => {
        const changes = changedFields(initial, input);
        if (Object.keys(changes).length > 0)
          await api.updateMap(map.mapId, changes);
        if (mounted.current) onSaved();
      }}
    />
  );
}

const styles = StyleSheet.create({
  // 간격은 요소마다 다르게 둔다.
  content: { gap: 0, paddingTop: 0 },
  intro: {
    gap: theme.space.sm,
    marginTop: theme.space.group,
    marginBottom: theme.space.lg,
  },
});
