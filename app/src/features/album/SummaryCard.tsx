// 캐러셀 마지막 장: 여행 요약.
import { CaretRight } from "phosphor-react-native";
import type { ReactElement } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { theme } from "../../theme";
import { Label, useFontFamily } from "../../ui";
import type { ViewerLang } from "../translation";
import { strings } from "./strings";

export interface SummaryCardProps {
  lang: ViewerLang;
  period: string | null;
  partnerName: string | null;
  days: number | null;
  spotCount: number;
  onOpenVisits: () => void;
  style?: StyleProp<ViewStyle>;
}

export function SummaryCard({
  lang,
  period,
  partnerName,
  days,
  spotCount,
  onOpenVisits,
  style,
}: SummaryCardProps): ReactElement {
  const text = strings[lang];
  const { lead, highlight, tail } = text.summaryTitle(partnerName, days);
  const titleFont = useFontFamily("bold", lang);
  const bodyFont = useFontFamily("regular", lang);
  return (
    <View style={[styles.card, style]}>
      {period && (
        <Label language={lang} variant="caption" tone="desc">
          {period}
        </Label>
      )}
      <Text style={[styles.title, { fontFamily: titleFont }]}>
        {`${lead}\n`}
        <Text style={styles.highlight}>{highlight}</Text>
        {tail}
      </Text>
      <Text style={[styles.body, { fontFamily: bodyFont }]}>
        {spotCount > 0 ? text.summaryBody(spotCount) : text.empty}
      </Text>
      <View style={styles.divider} />
      <MoreButton lang={lang} onPress={onOpenVisits} />
    </View>
  );
}

interface MoreButtonProps {
  lang: ViewerLang;
  onPress: () => void;
}

function MoreButton({ lang, onPress }: MoreButtonProps): ReactElement {
  const fontFamily = useFontFamily("semibold", lang);
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.more}>
      <Text style={[styles.moreText, { fontFamily }]}>
        {strings[lang].more}
      </Text>
      <CaretRight size={14} color={theme.color.labelNeutral} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    justifyContent: "center",
    paddingVertical: theme.space.group,
    paddingHorizontal: 22,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.grey50,
  },
  title: {
    marginTop: theme.space.sm + 2,
    marginBottom: theme.space.md,
    fontSize: theme.typography.greet.fontSize,
    lineHeight: 33,
    color: theme.color.labelNormal,
  },
  highlight: { color: theme.color.brandDeep },
  body: {
    fontSize: theme.typography.body2.fontSize,
    lineHeight: 24,
    color: theme.color.labelNeutral,
  },
  divider: {
    height: 1,
    marginTop: theme.space.screen,
    marginBottom: 6,
    backgroundColor: theme.color.grey200,
  },
  more: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 2,
    minHeight: theme.size.touchMin,
  },
  moreText: {
    fontSize: theme.typography.body2.fontSize,
    lineHeight: theme.typography.body2.lineHeight,
    color: theme.color.labelNeutral,
  },
});
