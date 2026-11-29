import type { Href } from "expo-router";
import { strings } from "./strings";
import type {
  NotificationItem,
  NotificationLang,
  NotificationPage,
} from "./types";

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const KST_OFFSET_MS = 9 * HOUR_MS;

/**
 * 알림을 눌렀을 때 이동할 곳 (API 명세 알림 표). 화면이 없는 type은 홈이다.
 */
export function destinationFor(
  { type, matchId }: NotificationItem,
  role?: "TRAVELER" | "MATE",
): Href {
  if (
    typeof matchId !== "number" ||
    !Number.isSafeInteger(matchId) ||
    matchId <= 0
  )
    return "/(tabs)";
  if (type === "CHAT_READY" || type === "CHAT_OPEN")
    return {
      pathname: "/chats/[matchId]",
      params: { matchId: String(matchId) },
    };
  if (type === "VISIT" || type === "REACTION")
    return `/matches/${matchId}/visits`;
  if (type === "COMPLETED" || (type === "EXPIRED" && role === "MATE"))
    return {
      pathname: "/matches/[matchId]/album",
      params: { matchId: String(matchId) },
    };
  if (type === "EXPIRED" && role === "TRAVELER")
    return {
      pathname: "/matches/[matchId]/complete",
      params: { matchId: String(matchId) },
    };
  return "/(tabs)";
}

/** 다음 페이지를 붙인다. 그사이 새 알림이 생겨 겹쳐 온 항목은 버린다. */
export function appendPage(
  current: NotificationPage,
  next: NotificationPage,
): NotificationPage {
  const seen = new Set(current.items.map((item) => item.notificationId));
  return {
    items: [
      ...current.items,
      ...next.items.filter((item) => !seen.has(item.notificationId)),
    ],
    nextCursor: next.nextCursor,
    allRead: current.allRead,
  };
}

export function withReadFlag(
  page: NotificationPage,
  notificationId: number,
  isRead: boolean,
): NotificationPage {
  return {
    ...page,
    items: page.items.map((item) =>
      item.notificationId === notificationId ? { ...item, isRead } : item,
    ),
  };
}

export function withAllRead(page: NotificationPage): NotificationPage {
  return {
    ...page,
    items: page.items.map((item) => ({ ...item, isRead: true })),
    allRead: true,
  };
}

/** 아직 불러오지 않은 페이지에도 안 읽은 알림이 있을 수 있다. */
export function mayHaveUnread({
  items,
  nextCursor,
  allRead,
}: NotificationPage): boolean {
  if (items.some((item) => !item.isRead)) return true;
  return !allRead && nextCursor !== null;
}

/** 배지에 쓸 숫자. 안 읽은 알림이 없으면 null */
export function badgeLabel(count: number): string | null {
  if (count <= 0) return null;
  return count > 99 ? "99+" : String(count);
}

function kstDay(time: number): number {
  return Math.floor((time + KST_OFFSET_MS) / DAY_MS);
}

/**
 * "방금", "5분 전", "어제", "3일 전". 일주일이 지나면 "11/3"처럼 날짜를 보여 준다.
 * 어제·며칠 전은 KST 달력 날짜로 센다.
 */
export function relativeTime(
  dateTime: string,
  lang: NotificationLang,
  now: number = Date.now(),
): string {
  // 소수점 아래 초는 버린다. 자릿수가 많으면 못 읽는 엔진이 있다.
  const then = Date.parse(dateTime.replace(/\.\d+/, ""));
  if (Number.isNaN(then)) return "";
  const text = strings[lang].time;
  const elapsed = now - then;
  if (elapsed < MINUTE_MS) return text.now;
  if (elapsed < HOUR_MS) return text.minutes(Math.floor(elapsed / MINUTE_MS));
  const days = kstDay(now) - kstDay(then);
  if (days <= 0) return text.hours(Math.floor(elapsed / HOUR_MS));
  if (days === 1) return text.yesterday;
  if (days < 7) return text.days(days);
  // 서버가 KST(+09:00)로 내려주므로 문자열에서 잘라 쓴다.
  return `${Number(dateTime.slice(5, 7))}/${Number(dateTime.slice(8, 10))}`;
}
