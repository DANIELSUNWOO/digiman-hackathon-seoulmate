import { apiRequest } from "../../api";
import { isActiveStatus } from "../match-cancel";

export interface MatchPartner {
  /** 차단과 차단 확인에 필요하다. */
  partnerId: string;
  /** 끝난 매칭은 끊을 수 없다. */
  matchActive: boolean;
}

/** MATCH-03에서 상대 ID와 매칭 상태만 읽는다. */
export async function fetchMatchPartner(
  matchId: number,
  token: string,
): Promise<MatchPartner> {
  const match = await apiRequest<{
    status?: unknown;
    partner?: { userId?: unknown };
  }>(`matches/${matchId}`, {}, token);
  const userId = match.partner?.userId;
  if (typeof userId !== "string" || !userId) throw new Error("Invalid partner");
  return { partnerId: userId, matchActive: isActiveStatus(match.status) };
}
