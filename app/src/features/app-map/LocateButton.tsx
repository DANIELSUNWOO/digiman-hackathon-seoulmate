// 지도 오른쪽 아래의 현재 위치 버튼.
import { Crosshair } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet } from "react-native";
import { theme } from "../../theme";

const SIZE = 36;

export interface LocateButtonProps {
  label: string;
  onPress: () => void;
}

export function LocateButton({
  label,
  onPress,
}: LocateButtonProps): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={(theme.size.touchMin - SIZE) / 2}
      style={styles.button}
    >
      <Crosshair size={20} color={theme.color.labelNormal} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: "absolute",
    right: theme.space.sm,
    bottom: theme.space.sm,
    width: SIZE,
    height: SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.surface,
    elevation: 2,
    boxShadow: "0 1px 4px rgba(0,0,0,0.22)",
  },
});
