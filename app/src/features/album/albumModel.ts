// 앨범 화면에 쓰는 날짜 계산. 서버 날짜는 KST라 문자열에서 잘라 쓴다.
import type { AlbumContext } from "./api";
import { japaneseMapTranslation } from "../translation/travelerMapText";
import type { ViewerLang } from "../translation";
import type { VisitRecord } from "../visits";
import { strings } from "./strings";
import type { Album, TripRange } from "./types";

export function japaneseAlbumTitle(
  album: Pick<Album, "map" | "title">,
  courseMap: AlbumContext["courseMap"],
): string | null {
  const title = courseMap?.title;
  if (
    !album.map ||
    !courseMap ||
    !Number.isSafeInteger(courseMap.mapId) ||
    courseMap.mapId <= 0 ||
    courseMap.mapId !== album.map.mapId ||
    !title ||
    typeof title !== "object" ||
    typeof title.original !== "string" ||
    title.original !== album.map.title ||
    title.original !== album.title
  )
    return null;
  return japaneseMapTranslation(title);
}

const DAY_MS = 24 * 60 * 60 * 1000;

export type AlbumPage =
  { kind: "visit"; visit: VisitRecord } | { kind: "summary" };

export interface CalendarDay {
  month: number;
  day: number;
}

/** 서버는 최근 순으로 준다. 여행한 순서의 방문 카드 뒤에 요약을 붙인다. */
export function albumPages(items: readonly VisitRecord[]): AlbumPage[] {
  const visits = [...items]
    .reverse()
    .map((visit): AlbumPage => ({ kind: "visit", visit }));
  return [...visits, { kind: "summary" }];
}

export function calendarDay(dateTime: string): CalendarDay {
  const [, month, day] = dateTime.slice(0, 10).split("-").map(Number);
  return { month, day };
}

/** "2026.12.3 – 12.8". 해가 바뀌면 끝 날짜에도 연도를 붙인다. */
export function tripPeriod({ startDate, endDate }: TripRange): string {
  const [startYear, startMonth, startDay] = startDate.split("-").map(Number);
  const [endYear, endMonth, endDay] = endDate.split("-").map(Number);
  const end = `${endMonth}.${endDay}`;
  const endText = startYear === endYear ? end : `${endYear}.${end}`;
  return `${startYear}.${startMonth}.${startDay} – ${endText}`;
}

/** 시작일과 종료일을 모두 센다. */
export function tripDays({ startDate, endDate }: TripRange): number {
  return Math.round((Date.parse(endDate) - Date.parse(startDate)) / DAY_MS) + 1;
}

export interface AlbumHeading {
  title: string;
  /** 제목에 쓸 글꼴의 언어 */
  lang: ViewerLang;
}

/**
 * 서버의 제목 기본값은 한국어 지도 이름이라 "누구의 서울, 며칠"로 바꿔 보여 준다.
 * 따로 정한 제목(지도 이름과 다름)은 그대로 둔다. 지도 정보가 없으면 비교할 수
 * 없어 저장한 제목을 쓴다.
 */
export function albumHeading(
  { title, map, traveler }: Album,
  days: number | null,
  lang: ViewerLang,
  japaneseTitle?: string | null,
): AlbumHeading {
  const custom = Boolean(title && title !== map?.title);
  if (!custom && traveler)
    return { title: strings[lang].tripTitle(traveler.nickname, days), lang };
  if (!custom && lang === "ja" && japaneseTitle)
    return { title: japaneseTitle, lang };
  return title ? { title, lang: "ko" } : { title: strings[lang].title, lang };
}
