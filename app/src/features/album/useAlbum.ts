import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { japaneseAlbumTitle } from "./albumModel";
import type { AlbumApi } from "./api";
import type { Album, TripRange } from "./types";

export type AlbumState =
  | { status: "loading" }
  | { status: "error"; error: unknown }
  | {
      status: "ready";
      album: Album;
      trip: TripRange | null;
      japaneseTitle: string | null;
    };

export interface AlbumLoad {
  state: AlbumState;
  retry: () => void;
}

/** 현재 화면의 앨범과 부가 정보를 함께 읽는다. */
export function useAlbum(api: AlbumApi, matchId: number): AlbumLoad {
  const [state, setState] = useState<AlbumState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setState({ status: "loading" });
      let active = true;
      // 여행 일정은 곁들이는 정보라 못 읽어도 앨범은 보여 준다.
      const context = (
        api.getMatchContext
          ? api.getMatchContext(matchId)
          : api
              .getTrip(matchId)
              .then((trip) => ({ matchId, trip, courseMap: null }))
      ).catch(() => null);
      Promise.all([api.get(matchId), context]).then(
        ([album, response]) => {
          if (!active) return;
          const match = response?.matchId === matchId ? response : null;
          setState({
            status: "ready",
            album,
            trip: match?.trip ?? null,
            japaneseTitle: japaneseAlbumTitle(album, match?.courseMap ?? null),
          });
        },
        (error: unknown) => {
          if (active) setState({ status: "error", error });
        },
      );
      return () => {
        active = false;
      };
    }, [api, matchId, attempt]),
  );

  const retry = useCallback((): void => {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  return { state, retry };
}
