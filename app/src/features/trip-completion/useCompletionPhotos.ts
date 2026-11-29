import { useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import type { CompletionApi } from "./api";
import type { CompletionPhoto } from "./photoPreview";

export function useCompletionPhotos(
  api: CompletionApi,
  identity: string,
  token: string,
  matchId: number,
  enabled: boolean,
) {
  const [state, setState] = useState<{
    identity: string;
    photos: CompletionPhoto[];
    loading: boolean;
    error: boolean;
  }>({ identity: "", photos: [], loading: false, error: false });
  const [revision, setRevision] = useState(0);
  const generation = useRef(0);
  const latest = useRef(identity);
  latest.current = identity;
  useFocusEffect(
    useCallback(() => {
      const current = ++generation.current;
      if (!enabled) return;
      const controller = new AbortController();
      const valid = () =>
        generation.current === current &&
        latest.current === identity &&
        !controller.signal.aborted;
      setState({ identity, photos: [], loading: true, error: false });
      void api
        .visits(token, matchId, controller.signal)
        .then((photos) => {
          if (valid())
            setState({ identity, photos, loading: false, error: false });
        })
        .catch(() => {
          if (valid())
            setState({ identity, photos: [], loading: false, error: true });
        });
      return () => {
        generation.current++;
        controller.abort();
      };
    }, [api, identity, token, matchId, enabled, revision]),
  );
  return {
    ...(state.identity === identity
      ? state
      : { photos: [], loading: enabled, error: false }),
    retry: () => setRevision((n) => n + 1),
  };
}
