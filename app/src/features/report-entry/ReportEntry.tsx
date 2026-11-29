// F-36: 방문 기록·앨범의 신고 버튼을 안전 메뉴(클라 P의 SafetySheet)에 연결한다.
import { useRef, type ReactElement, type ReactNode } from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../../theme";
import { BottomSheet, Button, Label } from "../../ui";
import { CancelMatchSheet, useCancelEntry } from "../match-cancel";
import { SafetySheet } from "../safety/SafetySheet";
import type { ViewerLang } from "../translation";
import type { ReportTarget } from "../visits";
import {
  useReportEntry,
  type ReportContext,
  type ReportEntryState,
} from "./useReportEntry";

const strings = {
  ko: {
    failed: "신고 화면을 열지 못했어요. 다시 시도해 주세요.",
    menuFailed: "메뉴를 열지 못했어요. 다시 시도해 주세요.",
    close: "닫기",
  },
  ja: {
    failed: "通報画面を開けませんでした。もう一度お試しください。",
    menuFailed: "メニューを開けませんでした。もう一度お試しください。",
    close: "閉じる",
  },
};

export interface ReportEntryProps extends ReportContext {
  lang: ViewerLang;
  /** 차단한 뒤 시트가 닫혔을 때. 매칭이 끝났으므로 화면을 벗어난다. */
  onBlocked: () => void;
  /** 주면 점 3개 메뉴가 생기고 매칭을 끊을 수 있다(M-93). 끊은 뒤 부른다. */
  onMatchLeft?: () => void;
  children: (
    onReport: (target: ReportTarget) => void,
    onMenu: (() => void) | undefined,
  ) => ReactNode;
}

export function ReportEntry({
  lang,
  onBlocked,
  onMatchLeft,
  children,
  ...context
}: ReportEntryProps): ReactElement {
  const matchCancel = useCancelEntry();
  const entry = useReportEntry({ ...context, onHide: matchCancel.drop });

  return (
    <>
      {children(entry.open, onMatchLeft && entry.openMenu)}
      {entry.partnerId !== "" && (
        <EntrySheet
          context={context}
          entry={entry}
          lang={lang}
          onBlocked={onBlocked}
          onCancelMatch={
            onMatchLeft && entry.fromMenu && entry.matchActive
              ? matchCancel.request
              : undefined
          }
          onClosed={matchCancel.openRequested}
        />
      )}
      {onMatchLeft && (
        <CancelMatchSheet
          visible={matchCancel.visible}
          matchId={context.matchId}
          token={context.token}
          onClose={matchCancel.close}
          onLeave={onMatchLeft}
        />
      )}
      <LoadFailed
        visible={entry.failed}
        lang={lang}
        message={strings[lang][entry.fromMenu ? "menuFailed" : "failed"]}
        onClose={entry.close}
      />
    </>
  );
}

interface EntrySheetProps {
  context: ReportContext;
  entry: ReportEntryState;
  lang: ViewerLang;
  onBlocked: () => void;
  onCancelMatch: (() => void) | undefined;
  onClosed: () => void;
}

function EntrySheet({
  context,
  entry,
  lang,
  onBlocked,
  onCancelMatch,
  onClosed,
}: EntrySheetProps): ReactElement {
  const blocked = useRef(false);
  return (
    <SafetySheet
      visible={entry.visible}
      active={entry.active}
      accountId={context.accountId}
      token={context.token}
      matchId={context.matchId}
      partnerId={entry.partnerId}
      language={lang}
      target={entry.target}
      controller={entry.controller}
      onClose={entry.close}
      onDismissed={() => {
        if (blocked.current) onBlocked();
        else onClosed();
      }}
      onBlocked={() => {
        blocked.current = true;
      }}
      // 이 화면에는 차단 결과를 기다리며 막을 입력이 없다.
      onBlockUncertain={() => {}}
      onCancelMatch={onCancelMatch}
      hideBlock={entry.fromMenu}
    />
  );
}

interface LoadFailedProps {
  visible: boolean;
  lang: ViewerLang;
  message: string;
  onClose: () => void;
}

function LoadFailed({
  visible,
  lang,
  message,
  onClose,
}: LoadFailedProps): ReactElement {
  const text = strings[lang];
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.failed}>
        <Label center language={lang}>
          {message}
        </Label>
        <Button
          secondary
          label={text.close}
          language={lang}
          onPress={onClose}
        />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  failed: { gap: theme.space.md },
});
