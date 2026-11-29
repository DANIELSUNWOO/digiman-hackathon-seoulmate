import { useCallback, useRef, useState } from "react";
import { cancelMatch, type CancelOutcome, type MateCancelReason } from "./api";

export type CancelPhase = "choose" | "sending" | CancelOutcome;

export interface CancelRequest {
  phase: CancelPhase;
  reason: MateCancelReason | null;
  /** 같은 사유를 다시 누르면 해제한다. */
  toggleReason: (reason: MateCancelReason) => void;
  submit: () => Promise<void>;
  /** 진행 중인 요청의 응답을 버린다. */
  discard: () => void;
  reset: () => void;
}

export function useCancelRequest(
  matchId: number,
  token: string,
): CancelRequest {
  const [phase, setPhase] = useState<CancelPhase>("choose");
  const [reason, setReason] = useState<MateCancelReason | null>(null);
  const latest = useRef(0);
  const sending = useRef(false);
  const discard = useCallback(() => {
    latest.current += 1;
    sending.current = false;
  }, []);
  const reset = useCallback(() => {
    discard();
    setPhase("choose");
    setReason(null);
  }, [discard]);
  const toggleReason = (next: MateCancelReason): void => {
    if (!sending.current) setReason(reason === next ? null : next);
  };
  const submit = async (): Promise<void> => {
    if (sending.current) return;
    sending.current = true;
    const request = ++latest.current;
    setPhase("sending");
    const outcome = await cancelMatch(matchId, token, reason);
    if (request !== latest.current) return;
    sending.current = false;
    setPhase(outcome);
  };
  return { phase, reason, toggleReason, submit, discard, reset };
}
