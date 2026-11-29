// M-20 동시에 함께하는 여행자 수.
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { Card, Label, useFontFamily } from "../../ui";
import { ProgressBar } from "./ProgressBar";
import { strings } from "./strings";

export interface CapacityCardProps {
  active: number;
  max: number;
}

export function CapacityCard({ active, max }: CapacityCardProps): ReactElement {
  const fontFamily = useFontFamily("bold", "ko");
  return (
    <Card>
      <View>
        <View style={styles.row}>
          <Label variant="label" weight="bold" language="ko">
            {strings.traveling}
          </Label>
          <View style={styles.count}>
            <Text style={[styles.number, { fontFamily }]}>{active}</Text>
            <Label variant="label" weight="bold" tone="assist" language="ko">
              {`/${max}`}
            </Label>
          </View>
        </View>
        <View style={styles.bar}>
          <ProgressBar value={active} max={max} />
        </View>
        <Label variant="caption" tone="alt" language="ko">
          {strings.capacityHint(max)}
        </Label>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  bar: { marginTop: theme.space.sm, marginBottom: theme.space.xs },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  count: { flexDirection: "row", alignItems: "baseline" },
  number: {
    fontSize: theme.typography.statNumber.fontSize,
    lineHeight: theme.typography.statNumber.lineHeight,
    color: theme.color.labelNormal,
  },
});
