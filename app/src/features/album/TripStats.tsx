// 여행 일수, 인증한 곳 수, 함께한 사람.
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { Label, useFontFamily } from "../../ui";
import { Avatar } from "../avatar";
import type { ViewerLang } from "../translation";
import { strings } from "./strings";
import type { AlbumMember } from "./types";

const AVATAR_SIZE = 28;

export interface TripStatsProps {
  lang: ViewerLang;
  /** 일정을 못 읽으면 null */
  days: number | null;
  spotCount: number;
  partner: AlbumMember | null;
}

export function TripStats({
  lang,
  days,
  spotCount,
  partner,
}: TripStatsProps): ReactElement {
  const text = strings[lang];
  return (
    <View style={styles.row}>
      {days !== null && (
        <Stat
          value={days}
          unit={text.dayUnit}
          label={text.dayLabel}
          lang={lang}
        />
      )}
      <Stat
        divided={days !== null}
        value={spotCount}
        unit={text.spotUnit}
        label={text.spotLabel}
        lang={lang}
      />
      {partner && (
        <View style={styles.cell}>
          <View style={styles.divider} />
          <Avatar url={partner.profileImageUrl} size={AVATAR_SIZE} />
          {/* 상대의 언어: 메이트가 보는 여행자는 일본어, 반대는 한국어. */}
          <Label
            language={lang === "ko" ? "ja" : "ko"}
            variant="status"
            tone="neutral"
          >
            {partner.nickname}
          </Label>
        </View>
      )}
    </View>
  );
}

interface StatProps {
  value: number;
  unit: string;
  label: string;
  lang: ViewerLang;
  /** 왼쪽 칸과 나누는 선 */
  divided?: boolean;
}

function Stat({
  value,
  unit,
  label,
  lang,
  divided = false,
}: StatProps): ReactElement {
  const fontFamily = useFontFamily("bold", lang);
  const smallFont = useFontFamily("regular", lang);
  return (
    <View style={styles.cell}>
      {divided && <View style={styles.divider} />}
      <View style={styles.value}>
        <Text style={[styles.number, { fontFamily }]}>{value}</Text>
        <Text style={[styles.small, { fontFamily: smallFont }]}>{unit}</Text>
      </View>
      <Text style={[styles.small, { fontFamily: smallFont }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    paddingVertical: theme.space.lg,
    paddingHorizontal: theme.space.xs,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.grey50,
  },
  cell: { flex: 1, alignItems: "center", justifyContent: "center", gap: 2 },
  divider: {
    position: "absolute",
    left: 0,
    top: theme.space.sm,
    bottom: theme.space.sm,
    width: 1,
    backgroundColor: theme.color.dividerStat,
  },
  value: { flexDirection: "row", alignItems: "baseline", gap: 2 },
  number: {
    fontSize: theme.typography.greet.fontSize,
    lineHeight: 30,
    color: theme.color.labelNormal,
  },
  small: {
    fontSize: theme.typography.metaCaption.fontSize,
    lineHeight: theme.typography.metaCaption.lineHeight,
    color: theme.color.labelDesc,
  },
});
