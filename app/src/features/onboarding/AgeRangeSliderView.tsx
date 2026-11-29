import React, { useMemo, useRef, useState } from "react";
import { PanResponder, Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { AGE_GROUPS } from "../preferences/model";

export type AgeGroupValue = (typeof AGE_GROUPS)[number];

export type AgeRangeSliderViewProps = {
  selectedGroups: readonly AgeGroupValue[];
  disabled?: boolean;
  onChangeGroups: (groups: AgeGroupValue[]) => void;
};

function formatGroupLabel(group: number): string {
  return group >= 50 ? "50代+" : `${group}代`;
}

function formatStopButtonLabel(group: number): string {
  return group >= 50 ? "50代+" : `${group}代`;
}

export function AgeRangeSliderView({
  selectedGroups,
  disabled = false,
  onChangeGroups,
}: AgeRangeSliderViewProps) {
  const [trackWidth, setTrackWidth] = useState(0);
  const validIndices = AGE_GROUPS.map((g, idx) =>
    selectedGroups.includes(g) ? idx : -1,
  ).filter((idx) => idx >= 0);

  const minIdx = validIndices.length > 0 ? Math.min(...validIndices) : 0;
  const maxIdx =
    validIndices.length > 0 ? Math.max(...validIndices) : AGE_GROUPS.length - 1;
  const maxSpan = AGE_GROUPS.length - 1;
  const leftPct = (minIdx / maxSpan) * 100;
  const rightPct = (maxIdx / maxSpan) * 100;
  const isContiguous =
    validIndices.length > 0 && validIndices.length === maxIdx - minIdx + 1;

  const summaryText =
    validIndices.length === 0
      ? "未選択"
      : validIndices.length === 1
        ? formatGroupLabel(AGE_GROUPS[minIdx])
        : isContiguous
          ? `${formatGroupLabel(AGE_GROUPS[minIdx])} 〜 ${formatGroupLabel(AGE_GROUPS[maxIdx])}`
          : validIndices.map((i) => formatGroupLabel(AGE_GROUPS[i])).join("・");

  const applyRange = (nextMin: number, nextMax: number) => {
    const lo = Math.max(0, Math.min(nextMin, nextMax));
    const hi = Math.min(maxSpan, Math.max(nextMin, nextMax));
    onChangeGroups([...AGE_GROUPS.slice(lo, hi + 1)]);
  };

  const toggleGroup = (age: AgeGroupValue) => {
    if (disabled) return;
    if (selectedGroups.includes(age)) {
      onChangeGroups(selectedGroups.filter((item) => item !== age));
      return;
    }
    const next = [...selectedGroups, age].sort((a, b) => a - b);
    onChangeGroups(next);
  };

  const stateRef = useRef({
    disabled,
    trackWidth,
    minIdx,
    maxIdx,
    applyRange,
  });
  stateRef.current = { disabled, trackWidth, minIdx, maxIdx, applyRange };

  const dragOriginRef = useRef<{ minIdx: number; maxIdx: number }>({
    minIdx,
    maxIdx,
  });

  const leftThumbResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !stateRef.current.disabled,
        onMoveShouldSetPanResponder: (_, gs) =>
          !stateRef.current.disabled && Math.abs(gs.dx) > 1,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          dragOriginRef.current = {
            minIdx: stateRef.current.minIdx,
            maxIdx: stateRef.current.maxIdx,
          };
        },
        onPanResponderMove: (_, gs) => {
          const { trackWidth: w, applyRange: update } = stateRef.current;
          if (w <= 0) return;
          const stepPx = w / maxSpan;
          const deltaSteps = Math.round(gs.dx / stepPx);
          const origin = dragOriginRef.current;
          if (origin.minIdx === origin.maxIdx && deltaSteps > 0) {
            update(
              origin.minIdx,
              Math.min(maxSpan, origin.maxIdx + deltaSteps),
            );
            return;
          }
          const candidate = Math.max(
            0,
            Math.min(origin.maxIdx, origin.minIdx + deltaSteps),
          );
          update(candidate, origin.maxIdx);
        },
      }),
    [maxSpan],
  );

  const rightThumbResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => !stateRef.current.disabled,
        onMoveShouldSetPanResponder: (_, gs) =>
          !stateRef.current.disabled && Math.abs(gs.dx) > 1,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          dragOriginRef.current = {
            minIdx: stateRef.current.minIdx,
            maxIdx: stateRef.current.maxIdx,
          };
        },
        onPanResponderMove: (_, gs) => {
          const { trackWidth: w, applyRange: update } = stateRef.current;
          if (w <= 0) return;
          const stepPx = w / maxSpan;
          const deltaSteps = Math.round(gs.dx / stepPx);
          const origin = dragOriginRef.current;
          if (origin.minIdx === origin.maxIdx && deltaSteps < 0) {
            update(Math.max(0, origin.minIdx + deltaSteps), origin.maxIdx);
            return;
          }
          const candidate = Math.min(
            maxSpan,
            Math.max(origin.minIdx, origin.maxIdx + deltaSteps),
          );
          update(origin.minIdx, candidate);
        },
      }),
    [maxSpan],
  );

  const handleTrackPress = (locationX: number) => {
    if (disabled || trackWidth <= 0) return;
    const ratio = Math.max(0, Math.min(1, locationX / trackWidth));
    const idx = Math.round(ratio * maxSpan);
    if (validIndices.length === 0) {
      applyRange(idx, idx);
      return;
    }
    const distMin = Math.abs(idx - minIdx);
    const distMax = Math.abs(idx - maxIdx);
    if (idx < minIdx || (distMin <= distMax && idx <= maxIdx)) {
      applyRange(idx, maxIdx);
    } else {
      applyRange(minIdx, idx);
    }
  };

  return (
    <View style={s.wrap}>
      <View style={s.summaryHeader}>
        <Text
          style={[
            s.summaryValue,
            validIndices.length === 0 && s.summaryValueEmpty,
          ]}
        >
          {summaryText}
        </Text>
        {!isContiguous && validIndices.length > 1 ? (
          <Text style={s.nonContiguousHint}>
            個別選択中（ハンドル操作で連続範囲に変更）
          </Text>
        ) : null}
      </View>

      <Pressable
        accessibilityRole="adjustable"
        accessibilityLabel={`年齢層の範囲 ${summaryText}`}
        disabled={disabled}
        onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
        onPress={(e) => handleTrackPress(e.nativeEvent.locationX)}
        style={s.trackArea}
      >
        <View style={s.trackBase} />
        {isContiguous ? (
          <View
            style={[
              s.trackActive,
              {
                left: `${leftPct}%`,
                width: `${Math.max(rightPct - leftPct, 0)}%`,
              },
            ]}
          />
        ) : (
          validIndices.map((idx) => (
            <View
              key={idx}
              style={[
                s.stopDot,
                { left: `${(idx / maxSpan) * 100}%`, marginLeft: -5 },
              ]}
            />
          ))
        )}

        <View
          {...leftThumbResponder.panHandlers}
          accessible
          accessibilityLabel="最小年齢層ハンドル"
          style={[s.thumbHit, { left: `${leftPct}%`, marginLeft: -18 }]}
        >
          <View style={[s.thumb, validIndices.length === 0 && s.thumbMuted]} />
        </View>

        <View
          {...rightThumbResponder.panHandlers}
          accessible
          accessibilityLabel="最大年齢層ハンドル"
          style={[s.thumbHit, { left: `${rightPct}%`, marginLeft: -18 }]}
        >
          <View style={[s.thumb, validIndices.length === 0 && s.thumbMuted]} />
        </View>
      </Pressable>

      <View style={s.scaleRow}>
        <Text selectable={false} style={s.scaleText}>
          20代
        </Text>
        <Text selectable={false} style={s.scaleText}>
          50代+
        </Text>
      </View>

      <View style={s.stopsRow}>
        {AGE_GROUPS.map((age) => {
          const selected = selectedGroups.includes(age);
          return (
            <Pressable
              key={age}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              disabled={disabled}
              onPress={() => toggleGroup(age)}
              style={({ pressed }) => [
                s.stopBtn,
                selected && s.stopBtnSelected,
                disabled && s.stopDisabled,
                pressed && !disabled && s.stopBtnPressed,
              ]}
            >
              <Text
                numberOfLines={1}
                selectable={false}
                style={[s.stopBtnText, selected && s.stopBtnTextSelected]}
              >
                {formatStopButtonLabel(age)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  wrap: {
    backgroundColor: theme.color.surface,
    borderRadius: theme.radius.card,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.md,
    gap: theme.space.sm,
  },
  summaryHeader: {
    alignItems: "center",
    gap: 2,
  },
  summaryValue: {
    fontFamily: "NotoSansJP_700Bold",
    fontSize: 22,
    lineHeight: 28,
    fontVariant: ["tabular-nums"],
    color: theme.color.brandDeep,
  },
  summaryValueEmpty: {
    color: theme.color.labelDesc,
  },
  nonContiguousHint: {
    fontFamily: "NotoSansJP_400Regular",
    fontSize: 12,
    lineHeight: 16,
    color: theme.color.labelDesc,
    textAlign: "center",
  },
  trackArea: {
    height: 44,
    justifyContent: "center",
    position: "relative",
    marginHorizontal: 14,
  },
  trackBase: {
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.color.lineNormal,
  },
  trackActive: {
    position: "absolute",
    height: 4,
    borderRadius: 2,
    backgroundColor: theme.color.brand,
  },
  stopDot: {
    position: "absolute",
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.color.brand,
  },
  thumbHit: {
    position: "absolute",
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  thumb: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.color.surface,
    borderWidth: 2,
    borderColor: theme.color.brand,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 4,
    elevation: 2,
  },
  thumbMuted: {
    borderColor: theme.color.labelDisable,
  },
  scaleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: -6,
    paddingHorizontal: 4,
  },
  scaleText: {
    fontFamily: "NotoSansJP_500Medium",
    fontSize: 12,
    lineHeight: 16,
    color: theme.color.labelDesc,
  },
  stopsRow: {
    flexDirection: "row",
    gap: 6,
    marginTop: theme.space.xs,
  },
  stopBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    backgroundColor: theme.color.fillNormal,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  stopBtnSelected: {
    backgroundColor: theme.color.brandTint,
    borderWidth: 1,
    borderColor: theme.color.brand,
  },
  stopBtnPressed: {
    opacity: 0.85,
  },
  stopDisabled: {
    opacity: 0.5,
  },
  stopBtnText: {
    fontFamily: "NotoSansJP_500Medium",
    fontSize: 12,
    lineHeight: 16,
    color: theme.color.labelDesc,
  },
  stopBtnTextSelected: {
    fontFamily: "NotoSansJP_700Bold",
    color: theme.color.brandDeep,
  },
});
