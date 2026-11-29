// M-20 파란 머리: 로고, 알림 종, 상태에 맞는 인사말.
import type { ReactElement, ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LogoMark } from "../../brandAssets";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { BellColorContext } from "../notifications";
import { HomeSky } from "./HomeSky";
import { keepWords } from "./HomeText";
import { strings } from "./strings";

const BAND_BOTTOM = 64;

export interface Greeting {
  title: string;
  subtitle: string;
}

export interface HomeBandProps {
  /** 홈을 불러오기 전에는 null */
  greeting: Greeting | null;
  /** 로고 오른쪽에 둘 것 (알림 종) */
  right?: ReactNode;
}

export function HomeBand({ greeting, right }: HomeBandProps): ReactElement {
  const bold = useFontFamily("bold", "ko");
  const regular = useFontFamily("regular", "ko");
  return (
    <View style={styles.band}>
      <HomeSky />
      <View style={styles.header}>
        <View style={styles.logo}>
          <LogoMark size={22} variant="white" />
          <Text style={styles.wordmark}>{strings.appName}</Text>
        </View>
        <BellColorContext.Provider value={theme.color.surface}>
          {right}
        </BellColorContext.Provider>
      </View>
      {greeting && (
        <>
          <Text
            accessibilityRole="header"
            style={[styles.title, { fontFamily: bold }]}
          >
            {greeting.title}
          </Text>
          <Text
            lineBreakStrategyIOS="hangul-word"
            style={[styles.subtitle, keepWords, { fontFamily: regular }]}
          >
            {greeting.subtitle}
          </Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  band: {
    paddingHorizontal: theme.space.screen,
    // 그림과, 겹쳐 올라오는 첫 카드의 자리
    paddingBottom: BAND_BOTTOM,
    backgroundColor: theme.color.brand,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: theme.size.appbar,
    marginHorizontal: -theme.space.md,
    paddingLeft: theme.space.xl,
  },
  logo: { flexDirection: "row", alignItems: "center", gap: theme.space.xs },
  wordmark: {
    fontFamily: "Cafe24Ssurround",
    fontSize: theme.typography.wordmarkKr.fontSize,
    lineHeight: theme.typography.wordmarkKr.lineHeight,
    color: theme.color.surface,
  },
  title: {
    fontSize: theme.typography.greet.fontSize,
    lineHeight: theme.typography.greet.lineHeight,
    letterSpacing: theme.typography.greet.letterSpacing,
    color: theme.color.surface,
    marginTop: theme.space.xs,
    marginHorizontal: theme.space.xs,
  },
  subtitle: {
    fontSize: theme.typography.label.fontSize,
    lineHeight: theme.typography.label.lineHeight,
    color: theme.color.surface,
    opacity: 0.92,
    marginTop: theme.space.sm,
    marginHorizontal: theme.space.xs,
  },
});
