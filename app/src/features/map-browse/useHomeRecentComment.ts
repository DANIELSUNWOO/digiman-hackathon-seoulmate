import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { apiRequest } from "../../api";
import type { TravelerHomeCommentPreview } from "./TravelerHome";

export function latestMateComment(
  value: unknown,
  matchId: number,
): TravelerHomeCommentPreview | null {
  if (!Array.isArray(value)) throw new Error("Invalid visits");
  let latest: { time: number; id: number; body: string } | null = null;
  for (const visit of value) {
    if (!visit || !Array.isArray(visit.comments))
      throw new Error("Invalid visit");
    for (const comment of visit.comments) {
      const content = comment?.content;
      const time = Date.parse(comment?.createdAt);
      if (
        !Number.isSafeInteger(comment?.commentId) ||
        comment.commentId <= 0 ||
        !Number.isFinite(time) ||
        !content ||
        content.sourceLang !== "ko" ||
        typeof content.original !== "string" ||
        (content.translated !== null && typeof content.translated !== "string")
      )
        throw new Error("Invalid comment");
      const body = (content.translated || content.original).trim();
      if (
        body &&
        (!latest ||
          time > latest.time ||
          (time === latest.time && comment.commentId > latest.id))
      )
        latest = { time, id: comment.commentId, body };
    }
  }
  return latest ? { matchId, body: latest.body } : null;
}

export function useHomeRecentComment(
  account: string,
  token: string,
  enabled: boolean,
  matchId: number | null,
  mapId: number | null,
) {
  const identity = JSON.stringify([account, token, enabled, matchId, mapId]);
  const current = useRef({ identity, revision: 0 });
  if (current.current.identity !== identity)
    current.current = { identity, revision: current.current.revision + 1 };
  const revision = current.current.revision;
  const [result, setResult] = useState<{
    revision: number;
    comment: TravelerHomeCommentPreview | null;
  } | null>(null);
  useFocusEffect(
    useCallback(() => {
      let alive = true;
      const abort = new AbortController();
      setResult(null);
      if (enabled && account && token && matchId !== null && mapId !== null) {
        void apiRequest<unknown>(
          `/matches/${matchId}/visits`,
          { method: "GET", signal: abort.signal },
          token,
        )
          .then((value) => {
            const comment = latestMateComment(value, matchId);
            if (alive && current.current.revision === revision)
              setResult({ revision, comment });
          })
          .catch(() => {});
      }
      return () => {
        alive = false;
        abort.abort();
      };
    }, [account, token, enabled, matchId, mapId, revision]),
  );
  return result?.revision === revision ? result.comment : null;
}
