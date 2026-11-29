import { useState, type ReactNode } from "react";
import type { NotificationItem } from "../notifications";
import { MatchedSheet } from "./MatchedSheet";

export interface MatchedSheetEntry {
  /** 메이트가 받은 MATCHED 알림이면 M-21을 열고 true */
  open: (item: NotificationItem, role: "TRAVELER" | "MATE") => boolean;
  sheet: ReactNode;
}

/** identity가 바뀌면(계정 전환 등) 시트를 새로 만든다. */
export function useMatchedSheet(
  identity: string,
  onViewTraveler: (matchId: number) => void,
): MatchedSheetEntry {
  // 닫는 동안에도 내용이 남도록 매칭 번호와 표시 여부를 따로 둔다.
  const [matched, setMatched] = useState({ matchId: 0, visible: false });
  const { matchId, visible } = matched;
  return {
    open: ({ type, matchId: target }, role) => {
      if (type !== "MATCHED" || role !== "MATE") return false;
      if (typeof target !== "number" || target <= 0) return false;
      setMatched({ matchId: target, visible: true });
      return true;
    },
    sheet: matchId > 0 && (
      <MatchedSheet
        key={identity}
        visible={visible}
        matchId={matchId}
        onClose={() => setMatched({ matchId, visible: false })}
        onViewTraveler={() => onViewTraveler(matchId)}
      />
    ),
  };
}
