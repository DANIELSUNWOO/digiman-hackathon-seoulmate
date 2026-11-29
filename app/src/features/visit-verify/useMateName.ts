import { useEffect, useState } from "react";
import type { VisitVerifyApi } from "./api";

/** 인증 완료 문구에만 쓴다. 못 불러오면 이름 없이 안내한다. */
export function useMateName(
  api: VisitVerifyApi,
  matchId: number,
): string | null {
  const [name, setName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    api.getMateName(matchId).then(
      (value) => {
        if (active) setName(value);
      },
      () => {},
    );
    return () => {
      active = false;
    };
  }, [api, matchId]);

  return name;
}
