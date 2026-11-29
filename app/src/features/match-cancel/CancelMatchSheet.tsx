// M-93 메이트 매칭 끊기 (MATCH-07).
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, type ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { BottomSheet, Button, ErrorNotice, Label } from "../../ui";
import { ReasonList } from "./ReasonList";
import { strings } from "./strings";
import { useCancelRequest, type CancelRequest } from "./useCancelRequest";

export interface CancelMatchSheetProps {
  visible: boolean;
  matchId: number;
  token: string;
  onClose: () => void;
  /** 매칭이 끝난 것을 확인하고 시트를 닫은 뒤. 화면을 벗어난다. */
  onLeave: () => void;
}

export function CancelMatchSheet({
  matchId,
  token,
  ...sheet
}: CancelMatchSheetProps): ReactElement {
  const request = useCancelRequest(matchId, token);
  const { phase } = request;
  const ended = phase === "canceled" || phase === "ended";
  const { close, dismissed } = useSheetExit(sheet, request, ended);

  return (
    <BottomSheet
      visible={sheet.visible}
      onClose={close}
      onDismissed={dismissed}
    >
      <View style={styles.body}>
        {ended ? (
          <Result canceled={phase === "canceled"} onHome={close} />
        ) : (
          <Confirm request={request} onKeep={close} />
        )}
      </View>
    </BottomSheet>
  );
}

type SheetProps = Pick<
  CancelMatchSheetProps,
  "visible" | "onClose" | "onLeave"
>;

interface SheetExit {
  close: () => void;
  dismissed: () => void;
}

/** 열 때 비우고, 닫을 때 매칭이 끝났으면 화면을 벗어난다. */
function useSheetExit(
  { visible, onClose, onLeave }: SheetProps,
  { phase, reset, discard }: CancelRequest,
  ended: boolean,
): SheetExit {
  const leaving = useRef(false);
  const latestClose = useRef(onClose);
  latestClose.current = onClose;

  useEffect(() => {
    if (!visible) return;
    leaving.current = false;
    reset();
  }, [visible, reset]);
  // 화면을 벗어나면 닫고 늦은 응답을 버린다. 다시 돌아와 저절로 열리지 않는다.
  useFocusEffect(
    useCallback(
      () => () => {
        discard();
        latestClose.current();
      },
      [discard],
    ),
  );

  const close = (): void => {
    // 보내는 중에는 닫지 않아야 결과를 알 수 있다.
    if (phase === "sending") return;
    leaving.current = ended;
    onClose();
  };
  const dismissed = (): void => {
    if (!leaving.current) return;
    leaving.current = false;
    onLeave();
  };
  return { close, dismissed };
}

interface ConfirmProps {
  request: CancelRequest;
  onKeep: () => void;
}

function Confirm({ request, onKeep }: ConfirmProps): ReactElement {
  const { phase, reason, toggleReason, submit } = request;
  const sending = phase === "sending";
  return (
    <>
      <Label variant="sheetTitle" language="ko">
        {strings.title}
      </Label>
      <Label variant="desc" tone="desc" language="ko">
        {strings.description}
      </Label>
      <Label variant="caption" weight="semibold" tone="neutral" language="ko">
        {strings.reasonLabel}
      </Label>
      <ReasonList selected={reason} onToggle={toggleReason} />
      {(phase === "failed" || phase === "session") && (
        <ErrorNotice language="ko">{strings[phase]}</ErrorNotice>
      )}
      <Button
        danger
        language="ko"
        label={strings.submit}
        loading={sending}
        disabled={sending}
        onPress={() => void submit()}
      />
      <Button
        secondary
        language="ko"
        label={strings.keep}
        disabled={sending}
        onPress={onKeep}
      />
    </>
  );
}

interface ResultProps {
  canceled: boolean;
  onHome: () => void;
}

function Result({ canceled, onHome }: ResultProps): ReactElement {
  return (
    <>
      <Label variant="sheetTitle" center language="ko">
        {canceled ? strings.canceled : strings.ended}
      </Label>
      {canceled && (
        <Label variant="desc" tone="desc" center language="ko">
          {strings.canceledNote}
        </Label>
      )}
      <Button language="ko" label={strings.home} onPress={onHome} />
    </>
  );
}

const styles = StyleSheet.create({
  body: { gap: theme.space.md },
});
