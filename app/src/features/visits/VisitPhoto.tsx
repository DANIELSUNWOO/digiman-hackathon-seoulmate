import { useState, type ReactElement } from "react";
import { Image, StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Label } from "../../ui";
import type { ViewerLang } from "../translation";
import { strings } from "./strings";
import type { VisitRecord } from "./types";

export interface VisitPhotoProps {
  visit: VisitRecord;
  lang: ViewerLang;
  /** 없으면 4:3으로 보여 준다. */
  height?: number;
  radius?: number;
}

export function VisitPhoto({
  visit,
  lang,
  height,
  radius = theme.radius.sm,
}: VisitPhotoProps): ReactElement {
  const [failed, setFailed] = useState(false);
  const text = strings[lang];
  const size = height ? { height, aspectRatio: undefined } : null;
  const shape = [styles.photo, { borderRadius: radius }, size];
  if (failed)
    return (
      <View style={[shape, styles.failed]}>
        <Label center language={lang}>
          {text.photoFailed}
        </Label>
      </View>
    );
  return (
    <Image
      source={{ uri: visit.photoUrl }}
      accessibilityLabel={text.photoLabel(visit.spot.name)}
      onError={() => setFailed(true)}
      style={shape}
    />
  );
}

const styles = StyleSheet.create({
  photo: {
    width: "100%",
    aspectRatio: 4 / 3,
    backgroundColor: theme.color.surface2,
  },
  failed: { alignItems: "center", justifyContent: "center" },
});
