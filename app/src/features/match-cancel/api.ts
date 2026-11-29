import { ApiError, apiRequest } from "../../api";

/** M-93에서 메이트가 고르는 사유 (MATCH-07). 선택하지 않아도 끊을 수 있다. */
export const MATE_CANCEL_REASONS = [
  "UNCOMFORTABLE",
  "NO_REPLY",
  "CANNOT_HELP",
  "OTHER",
] as const;
export type MateCancelReason = (typeof MATE_CANCEL_REASONS)[number];

/** ended: 이미 끝나 있던 매칭. session: 다시 로그인해야 한다. */
export type CancelOutcome = "canceled" | "ended" | "failed" | "session";

interface MatchStatusResponse {
  status?: unknown;
}

export async function cancelMatch(
  matchId: number,
  token: string,
  reason: MateCancelReason | null,
): Promise<CancelOutcome> {
  try {
    const response = await apiRequest<MatchStatusResponse>(
      `matches/${matchId}/cancel`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reason ? { reason } : {}),
      },
      token,
    );
    if (response?.status === "CANCELED") return "canceled";
    return confirmOutcome(matchId, token);
  } catch (error) {
    if (!(error instanceof ApiError)) return "failed";
    if (error.code === "SESSION_EXPIRED") return "session";
    if (error.serverError?.code === "MATCH_NOT_ACTIVE") return "ended";
    return confirmOutcome(matchId, token);
  }
}

/** 응답을 못 받아도 서버는 처리했을 수 있어, 상태를 읽어 결과를 정한다. */
async function confirmOutcome(
  matchId: number,
  token: string,
): Promise<CancelOutcome> {
  try {
    const { status } = await apiRequest<MatchStatusResponse>(
      `matches/${matchId}`,
      {},
      token,
    );
    if (status === "CANCELED") return "canceled";
    return typeof status !== "string" || isActiveStatus(status)
      ? "failed"
      : "ended";
  } catch {
    return "failed";
  }
}

export function isActiveStatus(status: unknown): boolean {
  return status === "ON_COURSE" || status === "MATCHED";
}
