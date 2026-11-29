// T-23·T-19의 회색 안내 상자. 공통 Notice보다 글자가 작다.
import type { ReactElement, ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";

const LINE_HEIGHT = 22;

export interface VisitNoteProps {
  icon: ReactNode;
  children: string;
}

export function VisitNote({ icon, children }: VisitNoteProps): ReactElement {
  const fontFamily = useFontFamily("regular", "ja");
  return (
    <View style={styles.box}>
      <View style={styles.icon}>{icon}</View>
      <Text style={[styles.text, { fontFamily }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.space.sm,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.input,
    backgroundColor: theme.color.surface2,
  },
  icon: { height: LINE_HEIGHT, justifyContent: "center" },
  text: {
    flex: 1,
    fontSize: theme.typography.label.fontSize,
    lineHeight: LINE_HEIGHT,
    color: theme.color.labelNeutral,
  },
});
