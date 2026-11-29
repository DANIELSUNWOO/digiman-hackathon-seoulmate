import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import type { Match } from "../chat/model";
import { createMyAlbumPreviewApi, type AlbumPreview } from "./albumPreview";
const load = createMyAlbumPreviewApi();
export function useMyAlbumPreviews({
  account,
  token,
  role,
  language,
  matches,
  enabled,
}: {
  account: string | null | undefined;
  token: string | null | undefined;
  role: "TRAVELER" | "MATE" | null;
  language?: "ja" | "ko";
  matches: Match[] | null;
  enabled: boolean;
}): AlbumPreview[] {
  const key = JSON.stringify([account, token, role, language, enabled]);
  const identity = useRef({ key, revision: 0 });
  if (identity.current.key !== key)
    identity.current = { key, revision: identity.current.revision + 1 };
  const revision = identity.current.revision;
  const [snapshot, setSnapshot] = useState<{
    revision: number;
    matches: Match[];
    items: AlbumPreview[];
  } | null>(null);
  useFocusEffect(
    useCallback(() => {
      if (!enabled || !account || !token || !role || !matches) return;
      const abort = new AbortController();
      let active = true;
      const current = () =>
        active &&
        !abort.signal.aborted &&
        identity.current.revision === revision;
      setSnapshot({ revision, matches, items: [] });
      const byId = new Map(matches.map((match) => [match.matchId, match]));
      const ids = [
        ...new Set(
          matches
            .filter((m) => m.status === "COMPLETED" || m.status === "EXPIRED")
            .map((m) => m.matchId),
        ),
      ];
      const results: (AlbumPreview | undefined)[] = new Array(ids.length);
      let next = 0;
      const worker = async () => {
        while (current() && next < ids.length) {
          const index = next++;
          try {
            results[index] = await load({
              account,
              token,
              role,
              matchId: ids[index],
              match: byId.get(ids[index]),
              language,
              signal: abort.signal,
              isCurrent: current,
            });
          } catch {
            /* Other albums remain usable. */
          }
        }
      };
      void Promise.all(
        Array.from({ length: Math.min(3, ids.length) }, worker),
      ).then(() => {
        if (current())
          setSnapshot({
            revision,
            matches,
            items: results.filter((v): v is AlbumPreview => !!v),
          });
      });
      return () => {
        active = false;
        abort.abort();
      };
    }, [account, token, role, language, enabled, matches, revision]),
  );
  return enabled &&
    matches &&
    snapshot?.revision === revision &&
    snapshot.matches === matches
    ? snapshot.items
    : [];
}
