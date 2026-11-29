// 내용이 짧아도 하단 버튼이 화면 아래에 붙게 남은 높이를 채운다.
import type { ReactElement, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";

export interface PageFooterProps {
  children: ReactNode;
}

export function PageFooter({ children }: PageFooterProps): ReactElement {
  return <View style={styles.footer}>{children}</View>;
}

const styles = StyleSheet.create({
  footer: {
    flexGrow: 1,
    justifyContent: "flex-end",
    gap: theme.space.md,
    paddingTop: theme.space.lg,
  },
});
