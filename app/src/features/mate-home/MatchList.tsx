// M-20 진행 중인 여행자 카드.
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import { FlagJpIllustration } from "../../brandAssets";
import { theme } from "../../theme";
import { Card, Label, useFontFamily } from "../../ui";
import { Avatar } from "../avatar";
import { GoalBar } from "../visit-verify/GoalBar";
import { progressView } from "../visit-verify/progress";
import { tripLabel } from "./endedTripModel";
import { chatRemaining, sortByLastVisit } from "./model";
import { StatusPill } from "./StatusPill";
import { strings } from "./strings";
import type { MatchItem } from "./types";

const FLAG_SIZE = 18;

export interface MatchListProps {
  matches: readonly MatchItem[];
  onOpenTraveler: (matchId: number) => void;
}

export function MatchList({
  matches,
  onOpenTraveler,
}: MatchListProps): ReactElement {
  return (
    <>
      {sortByLastVisit(matches).map((match) => (
        <MatchCard
          key={match.matchId}
          match={match}
          onPress={() => onOpenTraveler(match.matchId)}
        />
      ))}
    </>
  );
}

interface MatchCardProps {
  match: MatchItem;
  onPress: () => void;
}

function MatchCard({ match, onPress }: MatchCardProps): ReactElement {
  const { partner, trip } = match;
  const bold = useFontFamily("bold", "ja");
  return (
    <Card onPress={onPress}>
      <View style={styles.body}>
        <View style={styles.row}>
          <Avatar
            url={partner.profileImageUrl ?? null}
            size={theme.size.thumbnail}
          />
          <View style={styles.who}>
            <Text numberOfLines={1} style={[styles.name, { fontFamily: bold }]}>
              {partner.nickname}
            </Text>
            {trip && (
              <View style={styles.meta}>
                <FlagJpIllustration size={FLAG_SIZE} />
                <Label variant="caption" tone="desc" language="ko">
                  {tripLabel(trip)}
                </Label>
              </View>
            )}
          </View>
          <StatusPill label={strings.tripPill} />
        </View>
        <MatchProgress match={match} />
      </View>
    </Card>
  );
}

/** M-20 카드와 M-22가 같이 쓴다. */
export function MatchProgress({
  match,
}: {
  match: Pick<MatchItem, "chatStatus" | "progress">;
}): ReactElement {
  const bold = useFontFamily("bold", "ko");
  const { progress } = match;
  if (!progress)
    return (
      <Label variant="caption" tone="desc" language="ko">
        {strings.courseNotSelected}
      </Label>
    );
  const remaining = chatRemaining(match);
  const title = strings.checkIns(progress.visited, progress.total);
  return (
    <View>
      <View style={styles.between}>
        <Label variant="caption" weight="semibold" tone="neutral" language="ko">
          {title}
        </Label>
        {remaining === 0 ? (
          <Text style={[styles.chatOk, { fontFamily: bold }]}>
            {strings.chatOk}
          </Text>
        ) : (
          remaining !== null && (
            <Label variant="caption" tone="alt" language="ko">
              {strings.chatLeft(remaining)}
            </Label>
          )
        )}
      </View>
      <GoalBar
        label={title}
        value={progress.visited}
        max={progress.total}
        goalAt={progressView(progress).chatAt}
        reached={remaining === 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: theme.space.lg },
  row: { flexDirection: "row", alignItems: "center", gap: theme.space.md },
  who: { flex: 1 },
  name: {
    fontSize: theme.typography.list.fontSize,
    lineHeight: theme.typography.list.lineHeight,
    color: theme.color.labelNormal,
  },
  meta: { flexDirection: "row", alignItems: "center", gap: theme.space.sm },
  between: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.space.sm,
  },
  chatOk: {
    fontSize: theme.typography.caption.fontSize,
    lineHeight: theme.typography.caption.lineHeight,
    color: theme.color.brandDeep,
  },
});
