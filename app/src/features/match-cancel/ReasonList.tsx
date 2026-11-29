import { Check } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { MATE_CANCEL_REASONS, type MateCancelReason } from "./api";
import { reasonLabels } from "./strings";

interface ReasonListProps {
  selected: MateCancelReason | null;
  onToggle: (reason: MateCancelReason) => void;
}

export function ReasonList({
  selected,
  onToggle,
}: ReasonListProps): ReactElement {
  const font = useFontFamily("semibold", "ko");
  return (
    <View style={styles.list}>
      {MATE_CANCEL_REASONS.map((reason) => {
        const checked = reason === selected;
        return (
          <Pressable
            key={reason}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            aria-checked={checked}
            onPress={() => onToggle(reason)}
            style={[styles.row, checked && styles.rowSelected]}
          >
            <Text
              style={[
                styles.label,
                { fontFamily: font },
                checked && styles.labelSelected,
              ]}
            >
              {reasonLabels[reason]}
            </Text>
            <View style={[styles.radio, checked && styles.radioSelected]}>
              {checked && (
                <Check size={12} color={theme.color.surface} weight="bold" />
              )}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

// 신고 사유 목록(SafetySheet)과 같은 모양이다.
const styles = StyleSheet.create({
  list: { gap: theme.space.sm },
  row: {
    borderRadius: theme.radius.input,
    backgroundColor: theme.color.surface2,
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.md,
  },
  rowSelected: { backgroundColor: theme.color.brandTint },
  label: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: theme.color.labelNormal,
  },
  labelSelected: { color: theme.color.brandDeep },
  radio: {
    width: 22,
    height: 22,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey300,
    alignItems: "center",
    justifyContent: "center",
  },
  radioSelected: { backgroundColor: theme.color.brandDeep },
});
