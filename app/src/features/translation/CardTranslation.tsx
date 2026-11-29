// 방문 기록·앨범 카드에 쓰는 번역문 모양. 채팅 등의 기본 모양은 TranslatedText에 있다.
import { Translate } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { strings } from "./strings";
import type { ViewerLang } from "./types";

/** body는 카드 본문·댓글, headline은 앨범의 한마디 */
export type CardAppearance = "body" | "headline";

export interface CardTextProps {
  appearance: CardAppearance;
  lang: ViewerLang;
  children: string;
}

export function CardText({
  appearance,
  lang,
  children,
}: CardTextProps): ReactElement {
  const fontFamily = useFontFamily(
    appearance === "headline" ? "semibold" : "regular",
    lang,
  );
  return (
    <Text style={[styles.text, styles[appearance], { fontFamily }]}>
      {children}
    </Text>
  );
}

export interface CardTranslationToggleProps {
  viewerLang: ViewerLang;
  showOriginal: boolean;
  onToggle: () => void;
}

export function CardTranslationToggle({
  viewerLang,
  showOriginal,
  onToggle,
}: CardTranslationToggleProps): ReactElement {
  const text = strings[viewerLang];
  const fontFamily = useFontFamily("regular", viewerLang);
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={theme.space.md}
      onPress={onToggle}
      style={styles.toggle}
    >
      <Translate size={14} color={theme.color.labelAlt} />
      <Text style={[styles.meta, { fontFamily }]}>
        {showOriginal ? text.showTranslation : text.autoToggle}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  text: { color: theme.color.labelNormal, includeFontPadding: false },
  body: { fontSize: theme.typography.label.fontSize, lineHeight: 21 },
  headline: { fontSize: theme.typography.body2.fontSize, lineHeight: 24 },
  toggle: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: theme.space.xs,
    marginTop: 3,
    marginBottom: 2,
    marginHorizontal: theme.space.xs,
  },
  meta: {
    fontSize: theme.typography.metaCaption.fontSize,
    lineHeight: theme.typography.metaCaption.lineHeight,
    color: theme.color.labelAlt,
  },
});
