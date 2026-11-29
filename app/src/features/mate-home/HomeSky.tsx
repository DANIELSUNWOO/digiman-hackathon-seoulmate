// M-20 파란 머리의 배경 그림. 글자 뒤에 깔린다.
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { theme } from "../../theme";
import { SKY_ART } from "./HomeArt";

const SKY_HEIGHT = 92;
const SUN = { size: 18, right: 30, top: 62 };

export function HomeSky(): ReactElement {
  return (
    <View pointerEvents="none" aria-hidden style={StyleSheet.absoluteFill}>
      <View style={styles.sky}>
        <SvgXml
          xml={SKY_ART}
          width="100%"
          height={SKY_HEIGHT}
          preserveAspectRatio="xMidYMax slice"
        />
      </View>
      <View style={styles.sun} />
    </View>
  );
}

const styles = StyleSheet.create({
  sky: { position: "absolute", left: 0, right: 0, bottom: 0 },
  sun: {
    position: "absolute",
    right: SUN.right,
    top: SUN.top,
    width: SUN.size,
    height: SUN.size,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.surface,
    opacity: 0.45,
  },
});
