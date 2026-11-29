import {
  Bell,
  ChatCircle,
  ChatCircleDots,
  CheckCircle,
  Heart,
  Hourglass,
  Images,
  MapPin,
  MapTrifold,
  XCircle,
  type Icon,
} from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { relativeTime } from "./model";
import { strings } from "./strings";
import type { NotificationItem, NotificationLang } from "./types";

const ICON_CIRCLE = 40;

const ICONS = new Map<string, Icon>([
  ["CANCELED", XCircle],
  ["VISIT", MapPin],
  ["REACTION", Heart],
  ["CHAT_READY", ChatCircleDots],
  ["CHAT_OPEN", ChatCircle],
  ["EXPIRED", Hourglass],
  ["COMPLETED", Images],
]);

/** 매칭 알림 문장이 다르다. 메이트(ko)는 "내 지도를 골랐어요"를 받는다. */
function iconFor(type: string, lang: NotificationLang): Icon {
  if (type === "MATCHED") return lang === "ko" ? MapTrifold : CheckCircle;
  return ICONS.get(type) ?? Bell;
}

export interface NotificationRowProps {
  item: NotificationItem;
  lang: NotificationLang;
  onPress: (item: NotificationItem) => void;
}

export function NotificationRow({
  item,
  lang,
  onPress,
}: NotificationRowProps): ReactElement {
  const TypeIcon = iconFor(item.type, lang);
  const time = relativeTime(item.createdAt, lang);
  const messageFont = useFontFamily(item.isRead ? "medium" : "bold", lang);
  const timeFont = useFontFamily("regular", lang);
  const status = item.isRead ? "" : `${strings[lang].unread}, `;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${status}${item.message}, ${time}`}
      onPress={() => onPress(item)}
      style={styles.row}
    >
      <View style={styles.circle}>
        <TypeIcon size={theme.size.iconSmall} color={theme.color.brandDeep} />
      </View>
      <View style={styles.body}>
        <Text style={[styles.message, { fontFamily: messageFont }]}>
          {item.message}
        </Text>
      </View>
      {!item.isRead && <View style={styles.dot} />}
      <Text style={[styles.time, { fontFamily: timeFont }]}>{time}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.space.md,
    paddingVertical: theme.space.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.lineAlt,
  },
  circle: {
    width: ICON_CIRCLE,
    height: ICON_CIRCLE,
    borderRadius: theme.radius.pill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.color.brandTint,
  },
  // 오른쪽 아래의 시각과 겹치지 않게 비워 둔다.
  body: { flex: 1, paddingRight: 56 },
  message: {
    fontSize: theme.typography.label.fontSize,
    lineHeight: 22,
    color: theme.color.labelNormal,
    includeFontPadding: false,
  },
  dot: {
    width: theme.space.sm,
    height: theme.space.sm,
    marginTop: 6,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brand,
  },
  time: {
    position: "absolute",
    right: 0,
    bottom: theme.space.md,
    fontSize: theme.typography.metaCaption.fontSize,
    lineHeight: theme.typography.metaCaption.lineHeight,
    color: theme.color.labelDesc,
  },
});
