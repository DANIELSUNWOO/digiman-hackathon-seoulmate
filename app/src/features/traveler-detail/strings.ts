import type { TripRange } from "../mate-home/types";

/** 받침이 있으면 "을", 없거나 한글이 아니면 "를" */
function objectParticle(word: string): string {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return code >= 0 && code < 11172 && code % 28 !== 0 ? "을" : "를";
}

/** "12월 3일부터 8일까지". 달이 바뀌면 "11월 28일부터 12월 3일까지" */
function tripSpan({ startDate, endDate }: TripRange): string {
  const [, startMonth, startDay] = startDate.split("-").map(Number);
  const [, endMonth, endDay] = endDate.split("-").map(Number);
  const end =
    startMonth === endMonth ? `${endDay}일` : `${endMonth}월 ${endDay}일`;
  return `${startMonth}월 ${startDay}일부터 ${end}까지`;
}

/** M-21·M-22는 메이트 화면이라 한국어만 둔다. */
export const strings = {
  back: "뒤로",
  menu: "메뉴",
  loading: "불러오는 중",
  ended: "매칭이 종료되었습니다",
  male: "남성",
  female: "여성",
  ageGroup: (age: number) => `${age}대`,
  selectedMap: (title: string) => `선택한 지도 · ${title}`,
  noCourse: "지도를 아직 고르지 않았어요",
  onlyVisited: "인증한 스팟만 표시돼요. 여행자의 현재 위치는 보이지 않아요.",
  visits: "방문 기록 보기",
  matched: (name: string) => `${name}님과 매칭되었어요`,
  trip: (trip: TripRange) => `${tripSpan(trip)} 서울을 여행해요.`,
  choseMap: (title: string) => `「${title}」${objectParticle(title)} 골랐어요.`,
  viewTraveler: "여행자 보기",
  close: "닫기",
};
