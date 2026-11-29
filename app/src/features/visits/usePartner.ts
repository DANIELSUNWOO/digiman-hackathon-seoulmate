import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { pollWhileActive } from "../polling";
import type { VisitsApi } from "./api";
import type { VisitPartner } from "./types";

// 못 읽었을 때만 다시 시도하는 간격
const RETRY_INTERVAL_MS = 15_000;

interface Loaded {
  matchId: number;
  partner: VisitPartner;
}

/**
 * 상대의 이름과 사진. 곁들이는 정보라 못 읽으면 null이고 화면은 그대로 쓴다.
 * 화면이 보이는 동안 읽힐 때까지 다시 시도한다. api는 참조가 고정돼 있어야 한다.
 */
export function usePartner(
  api: VisitsApi,
  matchId: number,
): VisitPartner | null {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const loadedMatch = useRef<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      // 화면을 벗어난 뒤 도착한 응답은 버린다.
      let active = true;
      let pending = false;
      const refresh = (): void => {
        if (pending || loadedMatch.current === matchId) return;
        pending = true;
        api.getPartner(matchId).then(
          (partner) => {
            pending = false;
            if (!active) return;
            loadedMatch.current = matchId;
            setLoaded({ matchId, partner });
          },
          () => {
            pending = false;
          },
        );
      };
      const poll = pollWhileActive(refresh, RETRY_INTERVAL_MS);
      return () => {
        active = false;
        poll.stop();
      };
    }, [api, matchId]),
  );

  return loaded?.matchId === matchId ? loaded.partner : null;
}
