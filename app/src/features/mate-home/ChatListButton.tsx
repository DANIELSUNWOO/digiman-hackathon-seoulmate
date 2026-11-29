// M-10 카드와 M-10a의 「대화 목록」. 공용 Button에는 이 두 색 조합이 없다.
import { ChatCircle } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { strings } from "./strings";

export interface ChatListButtonProps {
  /** card: 지도 카드 안의 회색 버튼, page: 회색 바탕 위의 흰 버튼 */
  placement: "card" | "page";
  onPress: () => void;
}

export function ChatListButton({
  placement,
  onPress,
}: ChatListButtonProps): ReactElement {
  const fontFamily = useFontFamily("semibold", "ko");
  const onPage = placement === "page";
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, onPage ? styles.page : styles.card]}
    >
      {onPage && (
        <ChatCircle size={theme.size.iconSmall} color={theme.color.labelAlt} />
      )}
      <Text
        style={[onPage ? styles.pageText : styles.cardText, { fontFamily }]}
      >
        {strings.chatList}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space.xs,
  },
  card: {
    minHeight: theme.size.buttonPair,
    borderRadius: theme.radius.buttonPair,
    backgroundColor: theme.color.surface2,
  },
  page: {
    minHeight: theme.size.button,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.surface,
  },
  cardText: {
    fontSize: theme.typography.body2.fontSize,
    lineHeight: theme.typography.body2.lineHeight,
    color: theme.color.brandInk,
  },
  pageText: {
    fontSize: theme.typography.button.fontSize,
    lineHeight: theme.typography.button.lineHeight,
    color: theme.color.labelAlt,
  },
});
