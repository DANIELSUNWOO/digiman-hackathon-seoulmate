// 동시 매칭 현황 막대. 인증 진행은 visit-verify의 GoalBar를 쓴다.
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";

export interface ProgressBarProps {
  value: number;
  max: number;
}

export function ProgressBar({ value, max }: ProgressBarProps): ReactElement {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      // accessibilityValue는 웹에 전달되지 않는다.
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      style={styles.track}
    >
      <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: theme.space.sm,
    overflow: "hidden",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey200,
  },
  fill: {
    height: "100%",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brand,
  },
});
