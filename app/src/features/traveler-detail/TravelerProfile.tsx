// M-22 위쪽의 사진, 성별·나이대·일정, 소개.
import { GenderFemale, GenderMale } from "phosphor-react-native";
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { Label, useFontFamily } from "../../ui";
import { Avatar } from "../avatar";
import { tripLabel } from "../mate-home/endedTripModel";
import { strings } from "./strings";
import type { Traveler, TravelerMatch } from "./types";

const GENDER_ICON = 14;

export interface TravelerProfileProps {
  traveler: Traveler;
  trip: TravelerMatch["trip"];
}

export function TravelerProfile({
  traveler,
  trip,
}: TravelerProfileProps): ReactElement {
  const bold = useFontFamily("bold", "ja");
  const { nickname, gender, ageGroup, profileImageUrl, bio } = traveler;
  const meta = [
    ageGroup === null ? null : strings.ageGroup(ageGroup),
    trip && tripLabel(trip),
  ].filter(Boolean);
  return (
    <View style={styles.profile}>
      <View style={styles.row}>
        <Avatar url={profileImageUrl} size={theme.size.thumbnail} />
        <View style={styles.who}>
          <Text style={[styles.name, { fontFamily: bold }]}>{nickname}</Text>
          <View style={styles.meta}>
            {gender && <GenderIcon gender={gender} />}
            <Label variant="caption" tone="desc" language="ko">
              {meta.join(" · ")}
            </Label>
          </View>
        </View>
      </View>
      {!!bio && <Label language="ja">{bio}</Label>}
    </View>
  );
}

/** 성별은 글자 대신 아이콘으로 보여 준다 (11/28). */
function GenderIcon({
  gender,
}: {
  gender: NonNullable<Traveler["gender"]>;
}): ReactElement {
  const female = gender === "FEMALE";
  const Icon = female ? GenderFemale : GenderMale;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={female ? strings.female : strings.male}
    >
      <Icon
        size={GENDER_ICON}
        weight="bold"
        color={female ? theme.color.like : theme.color.brandDeep}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  profile: { gap: theme.space.md },
  row: { flexDirection: "row", alignItems: "center", gap: theme.space.md },
  who: { flex: 1 },
  name: {
    fontSize: theme.typography.list.fontSize,
    lineHeight: theme.typography.list.lineHeight,
    color: theme.color.labelNormal,
  },
  meta: { flexDirection: "row", alignItems: "center", gap: theme.space.xs },
});
