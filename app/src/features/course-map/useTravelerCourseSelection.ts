import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import {
  createMatchApi,
  type ActiveMatch,
  type MatchApi,
} from "../map-browse/matches";
const defaultApi = createMatchApi();
type State = {
  scope: string;
  items: ActiveMatch[] | null;
  selected: number | null;
  preferred: number | null | undefined;
  loading: boolean;
  error: boolean;
};
export function useTravelerCourseSelection({
  account,
  token,
  enabled,
  preferredMatchId,
  api = defaultApi,
}: {
  account: string | null | undefined;
  token: string | null | undefined;
  enabled: boolean;
  preferredMatchId?: number | null;
  api?: Pick<MatchApi, "active">;
}) {
  const scope = JSON.stringify([account, token]);
  const valid = enabled && !!account && !!token;
  const identity = JSON.stringify([account, token, enabled, preferredMatchId]);
  const liveIdentity = useRef({ value: identity, revision: 0 });
  if (liveIdentity.current.value !== identity) {
    liveIdentity.current = {
      value: identity,
      revision: liveIdentity.current.revision + 1,
    };
  }
  const identityRevision = liveIdentity.current.revision;
  const focusGeneration = useRef(0);
  const [, renderFocus] = useState(0);
  useFocusEffect(
    useCallback(() => {
      focusGeneration.current++;
      renderFocus((n) => n + 1);
      return () => {
        focusGeneration.current++;
      };
    }, []),
  );
  const generation = focusGeneration.current;
  const isCurrent = () =>
    valid &&
    liveIdentity.current.value === identity &&
    liveIdentity.current.revision === identityRevision &&
    focusGeneration.current === generation;
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<State>({
    scope: "",
    items: null,
    selected: null,
    preferred: undefined,
    loading: false,
    error: false,
  });
  useFocusEffect(
    useCallback(() => {
      if (!valid || !token) return;
      let active = true;
      const controller = new AbortController();
      setState((s) => ({
        scope,
        items: s.scope === scope ? s.items : null,
        selected: s.scope === scope ? s.selected : null,
        preferred: s.scope === scope ? s.preferred : undefined,
        loading: true,
        error: false,
      }));
      void api
        .active(token, controller.signal)
        .then((all) => {
          if (!active || controller.signal.aborted) return;
          const items = all.filter((item) => item.mapId !== null);
          setState((s) => {
            const old = s.scope === scope ? s.selected : null;
            const has = (id: number | null | undefined) =>
              id != null && items.some((item) => item.matchId === id);
            const changed =
              s.scope !== scope || s.preferred !== preferredMatchId;
            const explicit = preferredMatchId != null;
            const selected =
              changed && explicit
                ? has(preferredMatchId)
                  ? preferredMatchId
                  : null
                : has(old)
                  ? old
                  : explicit
                    ? null
                    : items.length === 1
                      ? items[0].matchId
                      : null;
            return {
              scope,
              items,
              selected,
              preferred: preferredMatchId,
              loading: false,
              error: false,
            };
          });
        })
        .catch(() => {
          if (!active || controller.signal.aborted) return;
          setState((s) => ({
            scope,
            items: s.scope === scope ? s.items : null,
            selected: s.scope === scope ? s.selected : null,
            preferred: s.scope === scope ? s.preferred : undefined,
            loading: false,
            error: true,
          }));
        });
      return () => {
        active = false;
        controller.abort();
      };
    }, [scope, token, valid, api, revision, preferredMatchId]),
  );
  const current = valid && state.scope === scope ? state : null;
  const items = current?.items ?? [];
  const selected =
    current && current.preferred === preferredMatchId ? current.selected : null;
  const selectMatch = useCallback(
    (id: number) => {
      if (!isCurrent()) return;
      setState((s) =>
        isCurrent() &&
        s.scope === scope &&
        s.items?.some((item) => item.matchId === id)
          ? { ...s, selected: id }
          : s,
      );
    },
    [valid, scope, identity, identityRevision, generation],
  );
  const retry = useCallback(() => {
    if (isCurrent()) setRevision((n) => n + 1);
  }, [valid, identity, identityRevision, generation]);
  const status = !valid
    ? "loading"
    : !current || (current.loading && current.items === null)
      ? "loading"
      : current.error
        ? "error"
        : items.length === 0
          ? "empty"
          : "ready";
  return {
    status,
    refreshing: !!current?.loading && current.items !== null,
    items,
    selectedMatchId: selected ?? null,
    needsSelection: items.length > 0 && selected == null,
    selectMatch,
    retry,
  } as const;
}
