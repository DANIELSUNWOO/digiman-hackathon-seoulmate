import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { createCourseApi } from "../course-map/api";
import type { TravelerHomeNextSpotPreview } from "./TravelerHome";

const api = createCourseApi();

export function useHomeNextSpot(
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
    spot: TravelerHomeNextSpotPreview | null;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      const abort = new AbortController();
      setResult(null);
      if (enabled && account && token && matchId !== null && mapId !== null) {
        void api
          .load(token, matchId, abort.signal)
          .then((data) => {
            if (!alive || current.current.revision !== revision) return;
            if (
              data.match.status !== "ON_COURSE" ||
              data.course.map.mapId !== mapId
            )
              return;
            const index = data.course.spots.findIndex((spot) => !spot.visited);
            const spot = data.course.spots[index];
            setResult({
              revision,
              spot: spot
                ? {
                    matchId,
                    spotId: spot.spotId,
                    name: spot.name,
                    subtitle: spot.address,
                    orderLabel: `${index + 1}`,
                  }
                : null,
            });
          })
          .catch(() => {});
      }
      return () => {
        alive = false;
        abort.abort();
      };
    }, [account, token, enabled, matchId, mapId, revision]),
  );
  return result?.revision === revision ? result.spot : null;
}
