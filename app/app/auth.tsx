import { Redirect, useRouter } from "expo-router";
import { CaretLeft } from "phosphor-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, {
  Defs,
  LinearGradient,
  Rect,
  Stop,
  SvgXml,
} from "react-native-svg";
import { BrandWordmark, LogoMark } from "../src/brandAssets";
import { authIllustration } from "../src/authIllustration.generated";
import { theme } from "../src/theme";
import { useRole } from "../src/state";
import {
  Button,
  HelperNotice,
  Label,
  Notice,
  Screen,
  ScreenFooter,
} from "../src/ui";
import { useSession } from "../src/session";
import { noticeMessage } from "../src/authMessages";

function SeoulHero() {
  return (
    <View style={s.heroWrap}>
      <SvgXml xml={authIllustration} width="100%" height={250} />
      <Svg style={s.heroFade} width="100%" height={36}>
        <Defs>
          <LinearGradient id="authFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset="1" stopColor="#FFFFFF" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#authFade)" />
      </Svg>
    </View>
  );
}

export default function Auth() {
  const router = useRouter();
  const { role, ready } = useRole();
  const {
    notice,
    flow,
    session,
    busy,
    load,
    ready: sessionReady,
  } = useSession();
  if (!ready || !sessionReady) return null;
  if (!role) return <Redirect href="/country" />;
  const ko = role === "mate";
  const language = ko ? "ko" : "ja";

  return (
    <Screen contentStyle={s.content}>
      <View style={s.heroContainer}>
        <SeoulHero />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={ko ? "뒤로" : "戻る"}
          onPress={() => router.dismissTo("/country")}
          style={s.backButton}
        >
          <CaretLeft size={theme.size.icon} color={theme.color.labelNormal} />
        </Pressable>
      </View>

      <View style={s.body}>
        <View style={s.brandHeader}>
          <View style={s.logoRow}>
            <LogoMark size={36} variant="blue" />
            <BrandWordmark language={language} size={26} />
          </View>
          <Label variant="desc" tone="desc" language={language}>
            {ko
              ? "나만 아는 서울을, 일본에서 온 여행자에게"
              : "ソウルに住む人の「秘密の地図」で旅しよう"}
          </Label>
        </View>

        {notice && (
          <View style={s.noticeSection}>
            <Notice language={language}>{noticeMessage(notice, ko)}</Notice>
            <Button
              secondary
              language={language}
              label={ko ? "확인" : "確認"}
              onPress={() => flow?.dismissNotice()}
            />
          </View>
        )}

        <ScreenFooter>
          <View style={s.socialGroup}>
            <HelperNotice language={language}>
              {ko
                ? "소셜 로그인은 준비 중입니다"
                : "ソーシャルログインは準備中です"}
            </HelperNotice>
            <Button
              label={ko ? "카카오로 계속하기" : "Appleで続ける"}
              language={language}
              secondary
              disabled
            />
            <Button
              label={ko ? "Apple로 계속하기" : "Googleで続ける"}
              language={language}
              secondary
              disabled
            />
            {!ko && (
              <Button
                label="LINEで続ける"
                language={language}
                secondary
                disabled
              />
            )}
          </View>
          {session && !busy && load.kind !== "loading" && (
            <Button
              secondary
              language={language}
              label={ko ? "계정으로" : "アカウントへ"}
              onPress={() => router.push("/account")}
            />
          )}
          <Button
            label={ko ? "이메일로 시작하기" : "メールで始める"}
            language={language}
            disabled={busy}
            onPress={() => router.push("/email")}
          />
          {__DEV__ && (
            <Button
              label="[DEV] 지도 검증"
              language="ko"
              secondary
              onPress={() => router.push("/dev/map")}
            />
          )}
          <Text
            style={[
              s.termsNotice,
              {
                fontFamily: ko
                  ? "NotoSansKR_400Regular"
                  : "NotoSansJP_400Regular",
              },
            ]}
          >
            {ko
              ? "계속하면 이용약관 및 개인정보처리방침에\n동의하게 됩니다."
              : "続けることで利用規約とプライバシーポリシーに\n同意したものとみなされます。"}
          </Text>
        </ScreenFooter>
      </View>
    </Screen>
  );
}

const s = StyleSheet.create({
  content: {
    paddingTop: 0,
    gap: 0,
  },
  heroContainer: {
    marginHorizontal: -theme.space.screen,
    position: "relative",
  },
  heroWrap: {
    overflow: "hidden",
  },
  heroFade: { position: "absolute", bottom: 0, left: 0 },
  backButton: {
    position: "absolute",
    top: theme.space.sm,
    left: theme.space.lg,
    width: theme.size.touchMin,
    height: theme.size.touchMin,
    borderRadius: theme.radius.pill,
    backgroundColor: "rgba(255,255,255,0.85)",
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    flex: 1,
    paddingTop: 0,
    gap: theme.space.group,
  },
  brandHeader: {
    gap: theme.space.sm,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  noticeSection: {
    gap: theme.space.sm,
  },
  socialGroup: {
    gap: theme.space.sm,
  },
  termsNotice: {
    fontSize: 12,
    lineHeight: 18,
    color: theme.color.labelAlt,
    textAlign: "center",
    marginTop: theme.space.xs,
  },
});
