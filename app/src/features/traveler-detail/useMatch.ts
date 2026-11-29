import { useEffect, useState } from "react";
import type { TravelerApi } from "./api";
import type { TravelerMatch } from "./types";

export type MatchState =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | { status: "ready"; match: TravelerMatch };

export interface MatchLoad {
  state: MatchState;
  retry: () => void;
}

/** 시트가 열려 있는 동안 읽는다. 닫은 뒤 도착한 응답은 버린다. */
export function useMatch(
  api: TravelerApi,
  matchId: number,
  visible: boolean,
): MatchLoad {
  const [loaded, setLoaded] = useState<{
    matchId: number;
    state: MatchState;
  }>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    const set = (state: MatchState): void => {
      if (active) setLoaded({ matchId, state });
    };
    set({ status: "loading" });
    api.getMatch(matchId).then(
      (match) => set({ status: "ready", match }),
      (error: unknown) => set({ status: "error", error }),
    );
    return () => {
      active = false;
    };
  }, [api, matchId, visible, attempt]);

  const state: MatchState =
    loaded?.matchId === matchId ? loaded.state : { status: "loading" };
  return { state, retry: () => setAttempt((value) => value + 1) };
}
