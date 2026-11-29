// M-12a 결과 한 줄: 핀, 이름, 업종·주소. 이미 추가한 곳은 누를 수 없다.
import { MapPin } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { StatusPill } from "../mate-home";
import { strings } from "./strings";
import { placeDetail, type PlaceResult } from "./types";

export interface PlaceRowProps {
  place: PlaceResult;
  added: boolean;
  onSelect: (place: PlaceResult) => void;
}

export function PlaceRow({
  place,
  added,
  onSelect,
}: PlaceRowProps): ReactElement {
  const semibold = useFontFamily("semibold", "ko");
  const regular = useFontFamily("regular", "ko");
  const detail = placeDetail(place);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: added }}
      disabled={added}
      onPress={() => onSelect(place)}
      style={styles.row}
    >
      <View style={styles.icon}>
        <MapPin size={18} color={theme.color.brandDeep} />
      </View>
      <View style={styles.body}>
        <Text
          numberOfLines={1}
          style={[
            styles.name,
            added && styles.nameAdded,
            { fontFamily: semibold },
          ]}
        >
          {place.name}
        </Text>
        {!!detail && (
          <Text
            numberOfLines={1}
            style={[styles.detail, { fontFamily: regular }]}
          >
            {detail}
          </Text>
        )}
      </View>
      {added && <StatusPill label={strings.added} tone="neutral" />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.md,
    minHeight: theme.size.touchMin,
    paddingVertical: theme.space.md,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.lineAlt,
  },
  icon: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandTint,
  },
  body: { flex: 1, minWidth: 0, gap: 2 },
  name: {
    fontSize: theme.typography.body2.fontSize,
    lineHeight: theme.typography.body2.lineHeight,
    color: theme.color.labelNormal,
  },
  nameAdded: { color: theme.color.labelAlt },
  detail: {
    fontSize: theme.typography.caption.fontSize,
    lineHeight: theme.typography.caption.lineHeight,
    color: theme.color.labelDesc,
  },
});
