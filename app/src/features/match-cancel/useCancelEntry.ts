import { useCallback, useRef, useState } from "react";

export interface CancelEntry {
  visible: boolean;
  /** 메뉴에서 골랐다. 메뉴가 닫힌 뒤에 연다. */
  request: () => void;
  /** 메뉴가 닫히기 전에 화면이 가려지면 버린다. */
  drop: () => void;
  openRequested: () => void;
  close: () => void;
}

/** 시트 두 개를 겹쳐 띄우지 않도록 메뉴 → 매칭 끊기 순서를 잇는다. */
export function useCancelEntry(): CancelEntry {
  const requested = useRef(false);
  const [visible, setVisible] = useState(false);
  const request = useCallback(() => {
    requested.current = true;
  }, []);
  const drop = useCallback(() => {
    requested.current = false;
  }, []);
  const openRequested = useCallback(() => {
    if (!requested.current) return;
    requested.current = false;
    setVisible(true);
  }, []);
  const close = useCallback(() => setVisible(false), []);
  return { visible, request, drop, openRequested, close };
}
