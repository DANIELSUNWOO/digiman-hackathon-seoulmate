// M-12의 등록한 스팟 묶음: 개수와 남은 수, 이름과 휴지통.
import { MapPin, Trash } from "phosphor-react-native";
import { useState, type ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { Notice, useFontFamily } from "../../ui";
import {
  ConfirmDelete,
  MAP_MIN_SPOTS,
  StatusPill,
  type MapSpot,
} from "../mate-home";
import type { SpotFormApi } from "./api";
import { removeSpot } from "./edit";
import { errorMessage } from "./errors";
import { strings } from "./strings";

export interface SpotHubListProps {
  api: SpotFormApi;
  spots: readonly MapSpot[];
  /** 여행 중인 여행자가 있으면 있는 스팟은 지울 수 없다. */
  locked: boolean;
  onOpenSpot: (spotId: number) => void;
  onRemoved: () => void;
}

export function SpotHubList({
  spots,
  locked,
  ...row
}: SpotHubListProps): ReactElement {
  // 지울 수 없는 스팟의 휴지통을 누르면 그 아래에 이유를 보여 준다.
  const [blockedId, setBlockedId] = useState<number | null>(null);
  return (
    <View style={styles.section}>
      <Summary count={spots.length} />
      {spots.map((spot, index) => {
        const reason = locked
          ? strings.editLocked
          : spot.isPreview
            ? strings.editPreview
            : null;
        return (
          <View key={spot.spotId} style={index > 0 && styles.divider}>
            <SpotRow
              {...row}
              spot={spot}
              blocked={reason !== null}
              onBlocked={() => setBlockedId(spot.spotId)}
            />
            {reason !== null && blockedId === spot.spotId && (
              <Notice language="ko">{reason}</Notice>
            )}
          </View>
        );
      })}
    </View>
  );
}

function Summary({ count }: { count: number }): ReactElement {
  const bold = useFontFamily("bold", "ko");
  const enough = count >= MAP_MIN_SPOTS;
  return (
    <View style={styles.summary}>
      <Text style={[styles.heading, { fontFamily: bold }]}>
        {strings.registeredBefore}
        <Text style={styles.count}>{count}</Text>
        {strings.registeredAfter}
      </Text>
      <StatusPill
        label={
          enough
            ? strings.enoughSpots
            : strings.spotsShort(MAP_MIN_SPOTS - count)
        }
        tone={enough ? "positive" : "neutral"}
      />
    </View>
  );
}

interface SpotRowProps extends Pick<
  SpotHubListProps,
  "api" | "onOpenSpot" | "onRemoved"
> {
  spot: MapSpot;
  blocked: boolean;
  onBlocked: () => void;
}

function SpotRow({
  api,
  spot,
  blocked,
  onBlocked,
  onOpenSpot,
  onRemoved,
}: SpotRowProps): ReactElement {
  const fontFamily = useFontFamily("medium", "ko");
  return (
    <View style={styles.row}>
      <MapPin size={theme.size.iconSmall} color={theme.color.labelNormal} />
      <Pressable
        accessibilityRole="button"
        onPress={() => onOpenSpot(spot.spotId)}
        style={styles.open}
      >
        <Text numberOfLines={1} style={[styles.name, { fontFamily }]}>
          {spot.name}
        </Text>
      </Pressable>
      {blocked ? (
        <TrashButton name={spot.name} onPress={onBlocked} />
      ) : (
        <ConfirmDelete
          label={strings.removeNamed(spot.name)}
          title={strings.removeConfirm}
          warning={strings.removeWarning}
          renderTrigger={(show) => (
            <TrashButton name={spot.name} onPress={show} />
          )}
          onDelete={() => removeSpot(api, spot.spotId)}
          onDeleted={onRemoved}
          errorText={(cause) => errorMessage(cause, strings.errorRemove)}
        />
      )}
    </View>
  );
}

interface TrashButtonProps {
  name: string;
  onPress: () => void;
}

function TrashButton({ name, onPress }: TrashButtonProps): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={strings.removeNamed(name)}
      onPress={onPress}
      style={styles.trash}
    >
      <Trash size={18} color={theme.color.labelAssist} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: {
    paddingHorizontal: theme.space.lg,
    paddingTop: theme.space.lg,
    paddingBottom: theme.space.xs,
    borderRadius: theme.radius.card,
    backgroundColor: theme.color.fillG,
  },
  summary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: theme.space.xl,
    marginBottom: theme.space.xs,
  },
  heading: {
    fontSize: theme.typography.body2.fontSize,
    lineHeight: theme.typography.body2.lineHeight,
    color: theme.color.labelNormal,
  },
  count: { color: theme.color.brandInk2 },
  divider: { borderTopWidth: 1, borderTopColor: theme.color.lineAlt },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
    paddingVertical: theme.space.sm,
  },
  open: {
    flex: 1,
    minHeight: theme.size.touchMin,
    justifyContent: "center",
  },
  name: {
    fontSize: theme.typography.body2.fontSize,
    lineHeight: theme.typography.body2.lineHeight,
    color: theme.color.labelNormal,
  },
  trash: {
    width: theme.size.touchMin,
    height: theme.size.touchMin,
    alignItems: "center",
    justifyContent: "center",
  },
});
