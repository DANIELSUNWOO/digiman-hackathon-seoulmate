import type { MateCancelReason } from "./api";

/** M-93은 메이트 화면이라 한국어만 둔다. */
export const strings = {
  title: "매칭을 끊을까요?",
  description: "대화가 종료되고, 여행자에게 매칭이 끝났다고 알려 줘요.",
  reasonLabel: "사유 (선택)",
  submit: "매칭 끊기",
  keep: "계속하기",
  canceled: "매칭을 끊었어요",
  canceledNote: "여행자에게 알림이 가요",
  ended: "이미 끝난 매칭이에요.",
  home: "홈으로",
  failed: "저장하지 못했어요. 다시 시도해 주세요.",
  session: "로그인이 만료됐어요. 다시 로그인해 주세요.",
};

export const reasonLabels: Record<MateCancelReason, string> = {
  UNCOMFORTABLE: "대화가 불편했어요",
  NO_REPLY: "답장이 오지 않아요",
  CANNOT_HELP: "더 이상 도와주기 어려워요",
  OTHER: "기타",
};
