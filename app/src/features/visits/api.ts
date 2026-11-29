import { apiRequest } from "../../api";
import type { ReactionType, VisitPartner, VisitRecord } from "./types";

export interface VisitsApi {
  /** 최근 인증 순으로 내려온다. */
  list: (matchId: number) => Promise<VisitRecord[]>;
  setReaction: (visitId: number, type: ReactionType) => Promise<void>;
  clearReaction: (visitId: number) => Promise<void>;
  addComment: (visitId: number, content: string) => Promise<void>;
  /** MATCH-03에서 상대의 이름과 사진만 읽는다. */
  getPartner: (matchId: number) => Promise<VisitPartner>;
}

interface MatchPartnerResponse {
  partner?: { nickname?: unknown; profileImageUrl?: unknown };
}

function toPartner({ partner }: MatchPartnerResponse): VisitPartner {
  const nickname = partner?.nickname;
  if (typeof nickname !== "string" || !nickname)
    throw new Error("Invalid partner");
  const photo = partner?.profileImageUrl;
  return {
    nickname,
    profileImageUrl: typeof photo === "string" ? photo : null,
  };
}

function jsonRequest(method: string, body: unknown): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export const visitsApi: VisitsApi = {
  list: (matchId) => apiRequest<VisitRecord[]>(`matches/${matchId}/visits`),
  setReaction: async (visitId, type) => {
    await apiRequest(
      `visits/${visitId}/reaction`,
      jsonRequest("PUT", { type }),
    );
  },
  clearReaction: (visitId) =>
    apiRequest<void>(`visits/${visitId}/reaction`, { method: "DELETE" }),
  addComment: async (visitId, content) => {
    await apiRequest(
      `visits/${visitId}/comments`,
      jsonRequest("POST", { content }),
    );
  },
  getPartner: async (matchId) =>
    toPartner(await apiRequest<MatchPartnerResponse>(`matches/${matchId}`)),
};
