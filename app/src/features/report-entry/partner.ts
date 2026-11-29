import { apiRequest } from "../../api";

/** MATCH-03에서 상대 ID만 읽는다. 차단과 차단 확인에 필요하다. */
export async function fetchPartnerId(
  matchId: number,
  token: string,
): Promise<string> {
  const match = await apiRequest<{ partner?: { userId?: unknown } }>(
    `matches/${matchId}`,
    {},
    token,
  );
  const userId = match.partner?.userId;
  if (typeof userId !== "string" || !userId) throw new Error("Invalid partner");
  return userId;
}
