// 지도 위에 짧게 알리는 말.
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Label } from "../../ui";
import { strings, type MapStrings } from "./strings";
import type { MapLanguage } from "./types";

export interface MapMessageProps {
  language: MapLanguage;
  text: keyof MapStrings;
}

export function MapMessage({ language, text }: MapMessageProps): ReactElement {
  return (
    <View style={styles.message} pointerEvents="none">
      <Label language={language} variant="caption">
        {strings[language][text]}
      </Label>
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    position: "absolute",
    top: theme.space.sm,
    alignSelf: "center",
    paddingHorizontal: theme.space.md,
    paddingVertical: theme.space.xs,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.surface,
  },
});
