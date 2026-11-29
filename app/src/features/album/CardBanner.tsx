// 방문 카드 위의 블루 띠: 달력 타일, 스팟 이름, 서울 장식.
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import type { ViewerLang } from "../translation";
import { calendarDay } from "./albumModel";
import { Skyline } from "./Skyline";
import { strings } from "./strings";

export interface CardBannerProps {
  spotName: string;
  verifiedAt: string;
  lang: ViewerLang;
}

export function CardBanner({
  spotName,
  verifiedAt,
  lang,
}: CardBannerProps): ReactElement {
  const { month, day } = calendarDay(verifiedAt);
  const monthFont = useFontFamily("bold", lang);
  // 스팟 이름은 한국어다.
  const nameFont = useFontFamily("bold", "ko");
  return (
    <View style={styles.banner}>
      <Skyline />
      <View style={styles.tile}>
        <Text style={[styles.month, { fontFamily: monthFont }]}>
          {strings[lang].month(month)}
        </Text>
        <Text style={[styles.day, { fontFamily: monthFont }]}>{day}</Text>
      </View>
      <Text style={[styles.name, { fontFamily: nameFont }]}>{spotName}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.md,
    minHeight: 84,
    padding: theme.space.lg,
    backgroundColor: theme.color.brand,
  },
  tile: {
    width: 52,
    overflow: "hidden",
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.surface,
  },
  month: {
    textAlign: "center",
    fontSize: theme.typography.status.fontSize,
    lineHeight: theme.typography.status.lineHeight,
    color: theme.color.surface,
    backgroundColor: theme.color.labelNeutral,
  },
  day: {
    textAlign: "center",
    fontSize: theme.typography.statNumber.fontSize,
    lineHeight: theme.typography.statNumber.lineHeight,
    color: theme.color.labelNormal,
  },
  name: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
    color: theme.color.surface,
  },
});
