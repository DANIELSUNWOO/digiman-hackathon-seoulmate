// M-22 여행자 상세: 프로필, 선택한 지도, 인증한 스팟, 진행률.
import { DotsThreeVertical, ShieldWarning } from "phosphor-react-native";
import { useCallback, type ReactElement } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { AppBar, Button, HelperNotice, Label, Screen } from "../../ui";
import { AppMapView } from "../app-map";
import { isActiveStatus } from "../match-cancel";
import { LoadError, Loading } from "../mate-home/LoadStatus";
import { MatchProgress } from "../mate-home/MatchList";
import { useLoad } from "../mate-home/useLoad";
import { travelerApi, type TravelerApi } from "./api";
import { strings } from "./strings";
import { TravelerProfile } from "./TravelerProfile";
import type { TravelerMatch, VisitedMap } from "./types";

const MAP_HEIGHT = 220;

export interface TravelerDetailScreenProps {
  api?: TravelerApi;
  matchId: number;
  onBack: () => void;
  /** 주면 앱바에 점 3개 메뉴를 둔다. */
  onMenu?: () => void;
  onOpenVisits: () => void;
}

interface Detail {
  match: TravelerMatch;
  map: VisitedMap | null;
}

async function loadDetail(api: TravelerApi, matchId: number): Promise<Detail> {
  const match = await api.getMatch(matchId);
  const shown = isActiveStatus(match.status) && match.courseMap;
  return { match, map: shown ? await api.getVisitedMap(matchId) : null };
}

export function TravelerDetailScreen({
  api = travelerApi,
  matchId,
  onBack,
  onMenu,
  onOpenVisits,
}: TravelerDetailScreenProps): ReactElement {
  const load = useCallback(() => loadDetail(api, matchId), [api, matchId]);
  const { state, retry } = useLoad(load);
  const detail = state.status === "ready" ? state.data : null;

  return (
    <Screen contentStyle={styles.content}>
      <AppBar
        title={detail?.match.partner.nickname ?? ""}
        language="ja"
        backLabel={strings.back}
        onBack={onBack}
        right={onMenu && <MenuButton onPress={onMenu} />}
      />
      {state.status === "loading" && <Loading />}
      {state.status === "error" && (
        <LoadError error={state.error} onRetry={retry} />
      )}
      {detail && <DetailBody {...detail} onOpenVisits={onOpenVisits} />}
    </Screen>
  );
}

function DetailBody({
  match,
  map,
  onOpenVisits,
}: Detail & { onOpenVisits: () => void }): ReactElement {
  // 끝난 이유는 드러내지 않는다 (차단당한 쪽, API 명세 MATCH-03).
  if (!isActiveStatus(match.status))
    return (
      <Label center language="ko">
        {strings.ended}
      </Label>
    );
  return (
    <>
      <TravelerProfile traveler={match.partner} trip={match.trip} />
      {match.courseMap && map ? (
        <Course title={match.courseMap.title} match={match} map={map} />
      ) : (
        <Label center language="ko">
          {strings.noCourse}
        </Label>
      )}
      <Button language="ko" label={strings.visits} onPress={onOpenVisits} />
    </>
  );
}

interface CourseProps {
  title: string;
  match: TravelerMatch;
  map: VisitedMap;
}

function Course({ title, match, map }: CourseProps): ReactElement {
  return (
    <View style={styles.course}>
      <Label variant="caption" weight="semibold" tone="neutral" language="ko">
        {strings.selectedMap(title)}
      </Label>
      <AppMapView {...map} height={MAP_HEIGHT} language="ko" />
      <MatchProgress match={match} />
      <HelperNotice
        language="ko"
        icon={
          <ShieldWarning
            size={theme.size.iconSmall}
            color={theme.color.brandDeep}
          />
        }
      >
        {strings.onlyVisited}
      </HelperNotice>
    </View>
  );
}

function MenuButton({ onPress }: { onPress: () => void }): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={strings.menu}
      onPress={onPress}
      style={styles.menu}
    >
      <DotsThreeVertical
        size={theme.size.icon}
        color={theme.color.labelNormal}
        weight="bold"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: theme.space.xs, gap: theme.space.lg },
  course: { gap: theme.space.sm },
  menu: { padding: theme.space.md },
});
