// M-23 / F-UI-17 방문 기록 목록과 리액션·댓글.
import { DotsThreeVertical } from "phosphor-react-native";
import type { ReactElement } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import { theme } from "../../theme";
import { AppBar, Button, Label, Screen } from "../../ui";
import type { ViewerLang } from "../translation";
import { visitsApi, type VisitsApi } from "./api";
import { errorText } from "./errors";
import { strings } from "./strings";
import type { ReportTarget, VisitPartner, VisitRecord } from "./types";
import { usePartner } from "./usePartner";
import { useVisitActions, type VisitActions } from "./useVisitActions";
import { useVisits, type VisitsState } from "./useVisits";
import { VisitCard } from "./VisitCard";

export interface VisitListScreenProps {
  api?: VisitsApi;
  matchId: number;
  lang: ViewerLang;
  /** 메이트면 리액션·댓글을 남길 수 있다. */
  canWrite: boolean;
  /** 메이트 댓글 옆에 두는 내 사진 */
  myPhotoUrl?: string | null;
  onBack: () => void;
  onReport?: (target: ReportTarget) => void;
  /** 주면 앱바에 점 3개 메뉴를 둔다. */
  onMenu?: () => void;
}

export function VisitListScreen({
  api = visitsApi,
  matchId,
  lang,
  canWrite,
  myPhotoUrl = null,
  onBack,
  onReport,
  onMenu,
}: VisitListScreenProps): ReactElement {
  const { state, retry, write, updateVisit } = useVisits(api, matchId);
  const actions = useVisitActions(api, write, updateVisit);
  const partner = usePartner(api, matchId);
  const text = strings[lang];
  const title =
    canWrite && partner ? text.mateTitle(partner.nickname) : text.title;

  return (
    <KeyboardAvoidingView
      // 댓글 입력창이 키보드에 가리지 않게 한다.
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.keyboard}
    >
      <Screen contentStyle={styles.content}>
        <AppBar
          title={title}
          language={lang}
          backLabel={text.back}
          onBack={onBack}
          right={onMenu && <MenuButton label={text.menu} onPress={onMenu} />}
        />
        <VisitBody
          state={state}
          retry={retry}
          lang={lang}
          canWrite={canWrite}
          actions={actions}
          partner={partner}
          myPhotoUrl={myPhotoUrl}
          onReport={onReport}
        />
      </Screen>
    </KeyboardAvoidingView>
  );
}

interface MenuButtonProps {
  label: string;
  onPress: () => void;
}

function MenuButton({ label, onPress }: MenuButtonProps): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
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

type VisitBodyProps = Omit<VisitListProps, "visits" | "refreshError"> & {
  state: VisitsState;
  retry: () => void;
};

function VisitBody({ state, retry, ...list }: VisitBodyProps): ReactElement {
  const { lang } = list;
  if (state.status === "loading")
    return (
      <ActivityIndicator
        accessibilityLabel={strings[lang].loading}
        color={theme.color.mainInk}
      />
    );
  if (state.status === "error")
    return <LoadError error={state.error} lang={lang} onRetry={retry} />;
  return (
    <VisitList
      visits={state.visits}
      refreshError={state.refreshError}
      {...list}
    />
  );
}

interface LoadErrorProps {
  error: unknown;
  lang: ViewerLang;
  onRetry: () => void;
}

function LoadError({ error, lang, onRetry }: LoadErrorProps): ReactElement {
  const text = strings[lang];
  return (
    <View style={styles.list}>
      <Label center language={lang}>
        {errorText(error, text, text.errorLoad)}
      </Label>
      <Button label={text.retry} language={lang} secondary onPress={onRetry} />
    </View>
  );
}

interface VisitListProps {
  visits: VisitRecord[];
  refreshError: unknown;
  lang: ViewerLang;
  canWrite: boolean;
  actions: VisitActions;
  partner: VisitPartner | null;
  myPhotoUrl: string | null;
  onReport?: (target: ReportTarget) => void;
}

function VisitList({
  visits,
  refreshError,
  ...card
}: VisitListProps): ReactElement {
  const { lang } = card;
  const text = strings[lang];
  // 서버는 최근 순으로 준다. 여행자 화면(T-26)은 다녀온 순서로 보여 준다.
  const ordered = card.canWrite ? visits : [...visits].reverse();
  return (
    <View style={styles.list}>
      {refreshError !== null && (
        <Label center language={lang}>
          {errorText(refreshError, text, text.errorRefresh)}
        </Label>
      )}
      {visits.length === 0 && (
        <Label center language={lang}>
          {text.empty}
        </Label>
      )}
      {ordered.map((visit) => (
        <VisitCard key={visit.visitId} visit={visit} {...card} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  keyboard: { flex: 1 },
  content: { paddingTop: theme.space.xs, gap: theme.space.sm },
  list: { gap: theme.space.md },
  menu: { padding: theme.space.md },
});
