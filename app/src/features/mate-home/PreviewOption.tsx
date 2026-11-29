// M-14의 스팟 한 줄: 체크 원, 이름, 고른 곳에는 「공개」 라벨.
import { Check } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { StatusPill } from "./StatusPill";
import { strings } from "./strings";

export interface PreviewOptionProps {
  name: string;
  selected: boolean;
  /** 2곳이 차서 더 고를 수 없는 줄. 눌러서 이유를 볼 수 있게 막지는 않는다. */
  dimmed: boolean;
  onPress: () => void;
}

export function PreviewOption({
  name,
  selected,
  dimmed,
  onPress,
}: PreviewOptionProps): ReactElement {
  const fontFamily = useFontFamily("medium", "ko");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityState={{ selected, disabled: dimmed }}
      onPress={onPress}
      style={[styles.row, selected && styles.selected]}
    >
      <View
        style={[
          styles.check,
          selected && styles.checkOn,
          dimmed && styles.faded,
        ]}
      >
        <Check size={14} weight="bold" color={theme.color.surface} />
      </View>
      <Text
        numberOfLines={1}
        style={[
          styles.name,
          { fontFamily },
          selected && styles.nameOn,
          dimmed && styles.nameDimmed,
        ]}
      >
        {name}
      </Text>
      {selected && <StatusPill label={strings.spotPublic} tone="brandWeak" />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.md,
    minHeight: theme.size.button,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.lineAlt,
  },
  selected: {
    backgroundColor: theme.color.brandTint,
    borderBottomColor: theme.color.brandTint,
  },
  check: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.checkOff,
  },
  checkOn: { backgroundColor: theme.color.brandDeep },
  faded: { opacity: 0.45 },
  name: {
    flex: 1,
    fontSize: theme.typography.list.fontSize,
    lineHeight: theme.typography.list.lineHeight,
    color: theme.color.labelNeutral,
  },
  nameOn: { color: theme.color.brandDeep },
  nameDimmed: { color: theme.color.labelDisable },
});
