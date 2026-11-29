import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { LoadingSkeleton } from "../../loading";
import { theme } from "../../theme";
import { Button, ErrorNotice, Label } from "../../ui";
import { errorMessage } from "./errors";
import { MagnifierArt } from "./MagnifierArt";
import { PlaceRow } from "./PlaceRow";
import { strings } from "./strings";
import type { PlaceResult } from "./types";
import type { SearchState } from "./usePlaceSearch";

export interface PlaceResultsProps {
  state: SearchState;
  query: string;
  isAdded?: (place: PlaceResult) => boolean;
  onSelect: (place: PlaceResult) => void;
  onRetry: () => void;
}

export function PlaceResults({
  state,
  query,
  isAdded,
  onSelect,
  onRetry,
}: PlaceResultsProps): ReactElement {
  if (state.status === "loading")
    return <LoadingSkeleton label={strings.loading} shape="rows" />;
  if (state.status === "error")
    return (
      <View style={styles.message}>
        <ErrorNotice language="ko">{errorMessage(state.error)}</ErrorNotice>
        <Button
          label={strings.retry}
          language="ko"
          secondary
          onPress={onRetry}
        />
      </View>
    );
  if (state.status === "idle")
    return (
      <View style={styles.message}>
        <Label center language="ko" tone="desc">
          {strings.hint}
        </Label>
      </View>
    );
  if (state.places.length === 0) return <Empty query={query} />;
  return (
    <View>
      {state.places.map((place, index) => (
        // 이름과 좌표가 같은 결과가 있을 수 있어 순서를 함께 쓴다.
        <PlaceRow
          key={`${index}-${place.name}`}
          place={place}
          added={isAdded?.(place) ?? false}
          onSelect={onSelect}
        />
      ))}
    </View>
  );
}

function Empty({ query }: { query: string }): ReactElement {
  return (
    <View style={styles.empty}>
      <MagnifierArt />
      <Label center language="ko" weight="bold" variant="body1">
        {strings.emptyTitle(query)}
      </Label>
      <Label center language="ko" tone="desc">
        {strings.emptyBody}
      </Label>
    </View>
  );
}

const styles = StyleSheet.create({
  message: { gap: theme.space.md, marginTop: theme.space.lg },
  empty: {
    alignItems: "center",
    gap: theme.space.sm,
    paddingVertical: theme.space.xxl,
    paddingHorizontal: theme.space.md,
  },
});
