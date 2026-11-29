import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { createSafetyApi } from "../safety/api";
import { SafetyController } from "../safety/controller";
import type { ReportTarget as SafetyTarget } from "../safety/model";
import type { ReportTarget } from "../visits";
import { fetchMatchPartner, type MatchPartner } from "./partner";

const safetyApi = createSafetyApi();

export interface ReportContext {
  matchId: number;
  accountId: string;
  token: string;
}

export interface ReportEntryState {
  controller: SafetyController;
  partnerId: string;
  target: SafetyTarget;
  /** 화면이 보이는 동안에만 보낼 수 있다. */
  active: boolean;
  visible: boolean;
  /** 상대 정보를 불러오지 못했다. */
  failed: boolean;
  /** 신고 버튼이 아니라 점 3개 메뉴로 열었다. */
  fromMenu: boolean;
  matchActive: boolean;
  open: (target: ReportTarget) => void;
  openMenu: () => void;
  close: () => void;
}

/** 화면이 앞에 있는지. 가려지면 onHide를 부른다. */
function useShown(onHide: () => void): boolean {
  const [focused, setFocused] = useState(false);
  const [foreground, setForeground] = useState(
    AppState.currentState === "active",
  );
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => {
        setFocused(false);
        onHide();
      };
    }, [onHide]),
  );
  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      setForeground(state === "active");
      if (state !== "active") onHide();
    });
    return () => subscription.remove();
  }, [onHide]);
  return focused && foreground;
}

interface PartnerSheet extends MatchPartner {
  visible: boolean;
  failed: boolean;
  /** 상대 ID가 없거나 refresh면 읽은 뒤에 연다. */
  show: (refresh: boolean) => void;
  close: () => void;
}

function usePartnerSheet(matchId: number, token: string): PartnerSheet {
  const [partner, setPartner] = useState<MatchPartner>({
    partnerId: "",
    matchActive: false,
  });
  const [visible, setVisible] = useState(false);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);
  const latest = useRef(0);
  // 닫거나 화면이 가려지면 진행 중인 조회를 버린다. 시트는 새 입력으로만 연다.
  const close = useCallback(() => {
    latest.current += 1;
    loading.current = false;
    setVisible(false);
    setFailed(false);
  }, []);
  const load = async (): Promise<void> => {
    const request = ++latest.current;
    loading.current = true;
    try {
      const next = await fetchMatchPartner(matchId, token);
      if (request !== latest.current) return;
      setPartner(next);
      setVisible(true);
    } catch {
      if (request === latest.current) setFailed(true);
    } finally {
      if (request === latest.current) loading.current = false;
    }
  };
  const show = (refresh: boolean): void => {
    if (loading.current || visible || failed) return;
    if (partner.partnerId && !refresh) setVisible(true);
    else void load();
  };
  return { ...partner, visible, failed, show, close };
}

export function useReportEntry({
  matchId,
  accountId,
  token,
  onHide,
}: ReportContext & { onHide: () => void }): ReportEntryState {
  const [controller] = useState(() => new SafetyController(safetyApi));
  const [target, setTarget] = useState<SafetyTarget>({
    type: "PROFILE",
    id: null,
  });
  const [fromMenu, setFromMenu] = useState(false);
  const sheet = usePartnerSheet(matchId, token);
  const { partnerId, matchActive, visible, failed, show, close } = sheet;
  const hide = useCallback(() => {
    controller.invalidate();
    close();
    onHide();
  }, [controller, close, onHide]);
  const shown = useShown(hide);
  const active = shown && partnerId !== "";
  controller.configure(accountId, token, matchId, partnerId, active);

  const start = (next: SafetyTarget, menu: boolean): void => {
    // 열려 있는 시트의 대상은 바꾸지 않는다.
    if (visible || failed) return;
    setTarget(next);
    setFromMenu(menu);
    // 메뉴는 매칭이 그사이 끝났을 수 있어 다시 읽는다.
    show(menu);
  };
  const open = (next: ReportTarget): void =>
    start({ type: next.targetType, id: next.targetId }, false);
  const openMenu = (): void => start({ type: "PROFILE", id: null }, true);

  return {
    controller,
    partnerId,
    target,
    active,
    visible,
    failed,
    fromMenu,
    matchActive,
    open,
    openMenu,
    close,
  };
}
