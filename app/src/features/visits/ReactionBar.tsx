import { HandHeart, Heart, Smiley, type Icon } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { Label, useFontFamily } from "../../ui";
import type { ViewerLang } from "../translation";
import { errorText } from "./errors";
import { strings } from "./strings";
import { REACTION_TYPES, type ReactionType } from "./types";
import { useSending } from "./useSending";

const ICONS: Record<ReactionType, Icon> = {
  LIKE: Heart,
  LAUGH: Smiley,
  CHEER: HandHeart,
};

export interface ReactionBarProps {
  reaction: ReactionType | null;
  lang: ViewerLang;
  /** 메이트만 누를 수 있다. 여행자는 받은 리액션을 읽는다. */
  canReact: boolean;
  onReact: (next: ReactionType | null) => Promise<void>;
  /** 줄 오른쪽에 붙는 방문 시각 */
  time: string;
  /** 리액션을 남긴 메이트. 모르면 리액션 이름을 보여 준다. */
  mateName?: string;
}

export function ReactionBar({
  reaction,
  lang,
  canReact,
  onReact,
  time,
  mateName,
}: ReactionBarProps): ReactElement {
  const { error, send } = useSending();
  const text = strings[lang];

  return (
    <>
      <View style={styles.bar}>
        {canReact
          ? REACTION_TYPES.map((type) => (
              <ReactionChip
                key={type}
                type={type}
                lang={lang}
                selected={reaction === type}
                // 같은 것을 다시 누르면 해제한다.
                onPress={() =>
                  void send(() => onReact(reaction === type ? null : type))
                }
              />
            ))
          : reaction !== null && (
              <ReceivedPill type={reaction} lang={lang} mateName={mateName} />
            )}
        <View style={styles.time}>
          <TimeText lang={lang}>{time}</TimeText>
        </View>
      </View>
      {error !== null && (
        <Label language={lang}>
          {errorText(error, text, text.errorAction)}
        </Label>
      )}
    </>
  );
}

interface TimeTextProps {
  lang: ViewerLang;
  children: string;
}

function TimeText({ lang, children }: TimeTextProps): ReactElement {
  const fontFamily = useFontFamily("regular", lang);
  return <Text style={[styles.timeText, { fontFamily }]}>{children}</Text>;
}

interface ReactionChipProps {
  type: ReactionType;
  lang: ViewerLang;
  selected: boolean;
  onPress: () => void;
}

function ReactionChip({
  type,
  lang,
  selected,
  onPress,
}: ReactionChipProps): ReactElement {
  const TypeIcon = ICONS[type];
  const fontFamily = useFontFamily(selected ? "semibold" : "medium", lang);
  const color = selected ? theme.color.surface : theme.color.labelNeutral;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={{ top: 6, bottom: 6 }}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected]}
    >
      <TypeIcon
        size={14}
        color={color}
        // 디자인은 하트만 채운 아이콘을 쓴다.
        weight={selected && type === "LIKE" ? "fill" : "regular"}
      />
      <Text style={[styles.chipText, { fontFamily, color }]}>
        {strings[lang].reactions[type]}
      </Text>
    </Pressable>
  );
}

interface ReceivedPillProps {
  type: ReactionType;
  lang: ViewerLang;
  mateName?: string;
}

function ReceivedPill({
  type,
  lang,
  mateName,
}: ReceivedPillProps): ReactElement {
  const TypeIcon = ICONS[type];
  const text = strings[lang];
  const fontFamily = useFontFamily("bold", lang);
  return (
    <View
      accessible
      accessibilityLabel={text.reactionReceived(text.reactions[type])}
      style={styles.pill}
    >
      <TypeIcon
        size={12}
        weight="fill"
        color={type === "LIKE" ? theme.color.like : theme.color.brandDeep}
      />
      <Text style={[styles.pillText, { fontFamily }]}>
        {mateName ? text.partnerName(mateName) : text.reactions[type]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: theme.space.sm + 2,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.xs,
    height: 32,
    paddingHorizontal: theme.space.md,
    borderWidth: 1,
    borderColor: theme.color.chipLine,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.surface,
  },
  selected: {
    borderColor: theme.color.brandDeep,
    backgroundColor: theme.color.brandDeep,
  },
  chipText: {
    fontSize: theme.typography.chip.fontSize,
    lineHeight: theme.typography.chip.lineHeight,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 11,
    backgroundColor: theme.color.brandWeak,
  },
  pillText: {
    fontSize: theme.typography.status.fontSize,
    lineHeight: theme.typography.status.lineHeight,
    color: theme.color.brandDeep,
  },
  time: { marginLeft: "auto", alignSelf: "flex-end" },
  timeText: {
    fontSize: theme.typography.metaCaption.fontSize,
    lineHeight: theme.typography.metaCaption.lineHeight,
    color: theme.color.labelDesc,
  },
});
