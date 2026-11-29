// 채팅이 열리는 지점에 표시를 둔 인증 진행 막대 (T-25, M-20).
import { ChatCircle, ChatCircleDots, LockSimple } from "phosphor-react-native";
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";

const SIZES = {
  regular: { track: 8, marker: 24 },
  large: { track: 12, marker: 28 },
} as const;
const MARKER_ICON = 13;
const LOCK_SIZE = 13;
const LOCK_ICON = 8;

export interface GoalBarProps {
  /** 읽어 줄 말 */
  label: string;
  value: number;
  max: number;
  /** 채팅이 열리는 지점 (0~1). 모르면 null */
  goalAt: number | null;
  reached: boolean;
  size?: keyof typeof SIZES;
}

export function GoalBar({
  label,
  value,
  max,
  goalAt,
  reached,
  size = "regular",
}: GoalBarProps): ReactElement {
  const { track, marker } = SIZES[size];
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      // accessibilityValue는 웹에 전달되지 않는다.
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      style={[styles.bar, { height: track }]}
    >
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${ratio * 100}%` }]} />
      </View>
      {goalAt !== null && (
        <Marker at={goalAt} size={marker} track={track} reached={reached} />
      )}
    </View>
  );
}

interface MarkerProps {
  at: number;
  size: number;
  track: number;
  reached: boolean;
}

function Marker({ at, size, track, reached }: MarkerProps): ReactElement {
  const Icon = reached ? ChatCircleDots : ChatCircle;
  const position = {
    left: `${at * 100}%` as const,
    top: (track - size) / 2,
    width: size,
    height: size,
    marginLeft: -size / 2,
  };
  return (
    <View style={[styles.marker, reached && styles.reached, position]}>
      <Icon
        size={MARKER_ICON}
        weight="fill"
        color={reached ? theme.color.surface : theme.color.labelAssist}
      />
      {!reached && (
        <View style={styles.lock}>
          <LockSimple
            size={LOCK_ICON}
            weight="fill"
            color={theme.color.surface}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // 표시가 막대보다 커서 위아래 자리를 마련한다.
  bar: { marginVertical: theme.space.sm },
  track: {
    flex: 1,
    overflow: "hidden",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey200,
  },
  fill: {
    height: "100%",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.accent,
  },
  marker: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    borderWidth: 1.5,
    borderColor: theme.color.grey200,
    backgroundColor: theme.color.surface,
  },
  reached: {
    borderColor: theme.color.surface,
    borderWidth: 2,
    backgroundColor: theme.color.brandDeep,
  },
  lock: {
    position: "absolute",
    right: -theme.space.xs,
    bottom: -theme.space.xs,
    width: LOCK_SIZE,
    height: LOCK_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey400,
  },
});
