import { ApiError } from "../../api";
import type { VisitsApi } from "./api";
import type { VisitRecord } from "./types";

export type MockScenario = "data" | "empty" | "error" | "actionError";

// 1×1 회색 PNG. 네트워크 없이 사진 자리를 채운다.
const PHOTO =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mO8d+/efwAIvAN9pVxJRwAAAABJRU5ErkJggg==";

/** 지금에서 minutes분 전의 서버 형식(KST) 시각 */
function ago(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000 + 9 * 3_600_000)
    .toISOString()
    .replace("Z", "+09:00");
}

const VISITS: VisitRecord[] = [
  {
    visitId: 803,
    spot: { spotId: 33, name: "서울숲 북쪽 벤치" },
    photoUrl: PHOTO,
    review: {
      original: "北側のベンチ、本当に静かでした。",
      translated: "북쪽 벤치 정말 조용했어요.",
      sourceLang: "ja",
    },
    verifiedAt: ago(0),
    reaction: null,
    comments: [],
  },
  {
    visitId: 802,
    spot: { spotId: 32, name: "붉은벽돌 로스터리" },
    photoUrl: PHOTO,
    review: {
      original: "窓際の席、朝の光がきれいでした。",
      translated: "창가 자리, 아침 햇살이 예뻤어요.",
      sourceLang: "ja",
    },
    verifiedAt: ago(24 * 60),
    reaction: "LIKE",
    comments: [
      {
        commentId: 9001,
        content: {
          original: "로스터리 창가, 저도 제일 좋아하는 자리예요!",
          translated: "焙煎所の窓際、私も大好きな席です！",
          sourceLang: "ko",
        },
        createdAt: ago(23 * 60),
      },
    ],
  },
  {
    visitId: 801,
    spot: { spotId: 31, name: "서울숲 은행나무길" },
    photoUrl: "https://photo.invalid/missing.jpg",
    review: {
      original: "黄色い道がとてもきれいでした",
      translated: null,
      sourceLang: "ja",
    },
    verifiedAt: ago(3 * 24 * 60),
    reaction: null,
    comments: [],
  },
];

/** 리액션·댓글이 반영되는 목. actionError는 읽기만 되고 쓰기는 실패한다. */
export function createMockVisitsApi(
  scenario: MockScenario,
  /** 상대 이름. 메이트 화면은 여행자, 여행자 화면은 메이트다. */
  partnerName = "ゆき",
): VisitsApi {
  let visits = scenario === "empty" ? [] : VISITS;
  let nextCommentId = 9100;

  const write = async (
    visitId: number,
    change: (visit: VisitRecord) => VisitRecord,
  ): Promise<void> => {
    if (scenario === "actionError")
      throw new ApiError("NETWORK", "mock network error");
    visits = visits.map((visit) =>
      visit.visitId === visitId ? change(visit) : visit,
    );
  };

  return {
    list: async () => {
      if (scenario === "error")
        throw new ApiError("NETWORK", "mock network error");
      return visits;
    },
    getPartner: async () => {
      if (scenario === "error")
        throw new ApiError("NETWORK", "mock network error");
      return { nickname: partnerName, profileImageUrl: null };
    },
    setReaction: (visitId, reaction) =>
      write(visitId, (visit) => ({ ...visit, reaction })),
    clearReaction: (visitId) =>
      write(visitId, (visit) => ({ ...visit, reaction: null })),
    addComment: (visitId, original) =>
      write(visitId, (visit) => ({
        ...visit,
        comments: [
          ...visit.comments,
          {
            commentId: nextCommentId++,
            content: { original, translated: null, sourceLang: "ko" },
            createdAt: ago(0),
          },
        ],
      })),
  };
}
