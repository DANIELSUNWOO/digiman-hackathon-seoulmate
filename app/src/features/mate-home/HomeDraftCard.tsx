// M-20에서 공개한 지도가 없을 때: 남은 조건을 채우러 가는 버튼.
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { Card, Label, useFontFamily } from "../../ui";
import { homeStrings } from "./HomeStrings";
import { MAP_MIN_SPOTS, MAP_PREVIEW_SPOTS } from "./model";
import type { MyMap } from "./types";

export interface HomeDraftCardProps {
  map: MyMap;
  onOpenSpots: () => void;
  onPickPreviews: () => void;
}

export function HomeDraftCard({
  map,
  onOpenSpots,
  onPickPreviews,
}: HomeDraftCardProps): ReactElement {
  return (
    <Card>
      <Label variant="label" weight="bold" language="ko">
        {map.title}
      </Label>
      <View style={styles.actions}>
        <StepButton
          label={homeStrings.spotStep}
          count={map.spotCount}
          required={MAP_MIN_SPOTS}
          onPress={onOpenSpots}
        />
        <StepButton
          label={homeStrings.previewStep}
          count={map.previewCount}
          required={MAP_PREVIEW_SPOTS}
          disabled={map.spotCount < MAP_MIN_SPOTS}
          onPress={onPickPreviews}
        />
      </View>
    </Card>
  );
}

interface StepButtonProps {
  label: string;
  count: number;
  required: number;
  disabled?: boolean;
  onPress: () => void;
}

// 지금 개수만 진하게 보여야 해서 공통 Button을 쓰지 않는다.
function StepButton({
  label,
  count,
  required,
  disabled = false,
  onPress,
}: StepButtonProps): ReactElement {
  const medium = useFontFamily("medium", "ko");
  const bold = useFontFamily("bold", "ko");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.step, pressed && styles.pressed]}
    >
      <Text
        style={[
          styles.text,
          { fontFamily: medium },
          disabled && styles.disabled,
        ]}
      >
        {`${label} `}
        <Text style={[styles.count, { fontFamily: bold }]}>{count}</Text>
        {` / ${required}`}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: "row",
    gap: theme.space.sm,
    marginTop: theme.space.md,
  },
  step: {
    flex: 1,
    minHeight: theme.size.buttonPair,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.buttonPair,
    backgroundColor: theme.color.grey100,
  },
  pressed: { backgroundColor: theme.color.grey200 },
  text: {
    fontSize: theme.typography.body2.fontSize,
    lineHeight: theme.typography.body2.lineHeight,
    color: theme.color.grey700,
  },
  count: { color: theme.color.labelNormal },
  disabled: { color: theme.color.grey400 },
});
