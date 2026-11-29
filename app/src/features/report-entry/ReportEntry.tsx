// F-36: 방문 기록·앨범의 신고 버튼을 안전 메뉴(클라 P의 SafetySheet)에 연결한다.
import { useRef, type ReactElement, type ReactNode } from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../../theme";
import { BottomSheet, Button, Label } from "../../ui";
import { SafetySheet } from "../safety/SafetySheet";
import type { ViewerLang } from "../translation";
import type { ReportTarget } from "../visits";
import { useReportEntry, type ReportContext } from "./useReportEntry";

const strings = {
  ko: {
    failed: "신고 화면을 열지 못했어요. 다시 시도해 주세요.",
    close: "닫기",
  },
  ja: {
    failed: "通報画面を開けませんでした。もう一度お試しください。",
    close: "閉じる",
  },
};

export interface ReportEntryProps extends ReportContext {
  lang: ViewerLang;
  /** 차단한 뒤 시트가 닫혔을 때. 매칭이 끝났으므로 화면을 벗어난다. */
  onBlocked: () => void;
  children: (onReport: (target: ReportTarget) => void) => ReactNode;
}

export function ReportEntry({
  lang,
  onBlocked,
  children,
  ...context
}: ReportEntryProps): ReactElement {
  const entry = useReportEntry(context);
  const blocked = useRef(false);

  return (
    <>
      {children(entry.open)}
      {entry.partnerId !== "" && (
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
          }}
          onBlocked={() => {
            blocked.current = true;
          }}
          // 이 화면에는 차단 결과를 기다리며 막을 입력이 없다.
          onBlockUncertain={() => {}}
        />
      )}
      <LoadFailed visible={entry.failed} lang={lang} onClose={entry.close} />
    </>
  );
}

interface LoadFailedProps {
  visible: boolean;
  lang: ViewerLang;
  onClose: () => void;
}

function LoadFailed({ visible, lang, onClose }: LoadFailedProps): ReactElement {
  const text = strings[lang];
  return (
    <BottomSheet visible={visible} onClose={onClose}>
      <View style={styles.failed}>
        <Label center language={lang}>
          {text.failed}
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
