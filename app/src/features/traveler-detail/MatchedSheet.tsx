// M-21 매칭 알림 시트. MATCHED 알림을 누르면 열린다.
import { useFocusEffect } from "expo-router";
import { Handshake } from "phosphor-react-native";
import { useCallback, useRef, type ReactElement } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { BottomSheet, Button, Label } from "../../ui";
import { isActiveStatus } from "../match-cancel";
import { LoadError } from "../mate-home/LoadStatus";
import { travelerApi, type TravelerApi } from "./api";
import { strings } from "./strings";
import type { TravelerMatch } from "./types";
import { useMatch, type MatchLoad } from "./useMatch";

const ART_SIZE = 72;
const ART_ICON = 36;

export interface MatchedSheetProps {
  api?: TravelerApi;
  visible: boolean;
  matchId: number;
  onClose: () => void;
  /** "여행자 보기"를 누르고 시트가 닫힌 뒤 */
  onViewTraveler: () => void;
}

export function MatchedSheet({
  api = travelerApi,
  visible,
  matchId,
  onClose,
  onViewTraveler,
}: MatchedSheetProps): ReactElement {
  const load = useMatch(api, matchId, visible);
  const exit = useSheetExit(onClose, onViewTraveler);

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      onDismissed={exit.dismissed}
    >
      <View style={styles.body}>
        <Content load={load} onView={exit.view} />
        <Button
          secondary
          language="ko"
          label={strings.close}
          onPress={onClose}
        />
      </View>
    </BottomSheet>
  );
}

/** 화면을 벗어나면 닫고, "여행자 보기"는 시트가 닫힌 뒤에 이동한다. */
function useSheetExit(onClose: () => void, onViewTraveler: () => void) {
  const viewing = useRef(false);
  const latestClose = useRef(onClose);
  latestClose.current = onClose;
  // 돌아와 저절로 열리거나 이동하지 않는다.
  useFocusEffect(
    useCallback(
      () => () => {
        viewing.current = false;
        latestClose.current();
      },
      [],
    ),
  );
  return {
    view: (): void => {
      viewing.current = true;
      onClose();
    },
    dismissed: (): void => {
      if (!viewing.current) return;
      viewing.current = false;
      onViewTraveler();
    },
  };
}

interface ContentProps {
  load: MatchLoad;
  onView: () => void;
}

function Content({ load, onView }: ContentProps): ReactElement {
  const { state, retry } = load;
  if (state.status === "loading")
    return (
      <ActivityIndicator
        accessibilityLabel={strings.loading}
        color={theme.color.brandDeep}
      />
    );
  if (state.status === "error")
    return <LoadError error={state.error} onRetry={retry} />;
  if (!isActiveStatus(state.match.status))
    return (
      <Label center language="ko">
        {strings.ended}
      </Label>
    );
  return <Matched match={state.match} onView={onView} />;
}

function Matched({
  match,
  onView,
}: {
  match: TravelerMatch;
  onView: () => void;
}): ReactElement {
  const { partner, trip, courseMap } = match;
  return (
    <>
      <View style={styles.art}>
        <Handshake size={ART_ICON} color={theme.color.brandDeep} />
      </View>
      <Label variant="sheetTitle" center language="ko">
        {strings.matched(partner.nickname)}
      </Label>
      <View>
        {trip && (
          <Label variant="desc" tone="desc" center language="ko">
            {strings.trip(trip)}
          </Label>
        )}
        {courseMap && (
          <Label variant="desc" tone="desc" center language="ko">
            {strings.choseMap(courseMap.title)}
          </Label>
        )}
      </View>
      <Button language="ko" label={strings.viewTraveler} onPress={onView} />
    </>
  );
}

const styles = StyleSheet.create({
  body: { gap: theme.space.md },
  art: {
    alignSelf: "center",
    width: ART_SIZE,
    height: ART_SIZE,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
});
