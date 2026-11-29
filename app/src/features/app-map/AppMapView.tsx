// Q-02 공통 지도. 화면은 지도 라이브러리 대신 이 컴포넌트를 쓴다.
import { MapTrifold } from "phosphor-react-native";
import { useState, type ComponentType, type ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Label } from "../../ui";
import { loadNativeMap } from "./loadNativeMap";
import { LocateButton } from "./LocateButton";
import { MapMessage } from "./MapMessage";
import { strings } from "./strings";
import type { AppMapViewProps, MapLanguage, NativeMapProps } from "./types";
import { useMyPosition } from "./useMyPosition";

const DEFAULT_HEIGHT = 220;

export function AppMapView({
  height = DEFAULT_HEIGHT,
  language = "ko",
  cornerRadius = theme.radius.cardSub,
  showLocateButton = true,
  ...map
}: AppMapViewProps): ReactElement {
  const [NativeMap] = useState(loadNativeMap);
  return (
    <View style={[styles.frame, { height, borderRadius: cornerRadius }]}>
      {NativeMap ? (
        <LiveMap
          showLocateButton={showLocateButton}
          {...map}
          language={language}
          NativeMap={NativeMap}
        />
      ) : (
        <Placeholder language={language} />
      )}
    </View>
  );
}

interface LiveMapProps extends Omit<NativeMapProps, "myPosition"> {
  showLocateButton: boolean;
  NativeMap: ComponentType<NativeMapProps>;
}

function LiveMap({
  NativeMap,
  showLocateButton,
  ...map
}: LiveMapProps): ReactElement {
  const me = useMyPosition();
  return (
    <>
      <NativeMap {...map} myPosition={me.position} />
      {me.problem && <MapMessage language={map.language} text={me.problem} />}
      {showLocateButton && (
        <LocateButton
          label={strings[map.language].locate}
          onPress={me.locate}
        />
      )}
    </>
  );
}

function Placeholder({ language }: { language: MapLanguage }): ReactElement {
  return (
    <View style={styles.placeholder}>
      <MapTrifold size={theme.size.icon} color={theme.color.iconMuted} />
      <Label language={language} variant="caption" tone="desc">
        {strings[language].unavailable}
      </Label>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    overflow: "hidden",
    borderRadius: theme.radius.cardSub,
    backgroundColor: theme.color.surface2,
  },
  placeholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space.sm,
  },
});
