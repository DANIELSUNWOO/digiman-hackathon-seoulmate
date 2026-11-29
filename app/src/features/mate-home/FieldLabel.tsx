// 프로토타입의 입력칸 제목(.lbl). 공용 Label에는 이 크기·색 조합이 없다.
import type { ReactElement } from "react";
import { StyleSheet, Text } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";

export interface FieldLabelProps {
  children: string;
}

export function FieldLabel({ children }: FieldLabelProps): ReactElement {
  const fontFamily = useFontFamily("semibold", "ko");
  return <Text style={[styles.label, { fontFamily }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  label: {
    marginTop: theme.space.xl - theme.space.xs,
    marginBottom: theme.space.sm,
    fontSize: theme.typography.label.fontSize,
    lineHeight: theme.typography.label.lineHeight,
    color: theme.color.labelNeutral,
  },
});
