/** Display the Auth signup instant in UTC+9, shared by Korea and Japan. */
export function formatJoinedAt(
  createdAt: string | null | undefined,
  language: "ko" | "ja",
  now: Date = new Date(),
): string | null {
  if (!createdAt) return null;
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|[+-]\d{2}:\d{2})$/.exec(
      createdAt,
    );
  if (!match) return null;
  const [, ys, ms, ds, hs, mins, ss, zone] = match;
  const year = Number(ys),
    month = Number(ms),
    day = Number(ds);
  const hour = Number(hs),
    minute = Number(mins),
    second = Number(ss);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (
    year < 1 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > days[month - 1] ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  )
    return null;
  if (
    zone !== "Z" &&
    (Number(zone.slice(1, 3)) > 23 || Number(zone.slice(4, 6)) > 59)
  )
    return null;
  const timestamp = Date.parse(createdAt);
  if (
    !Number.isFinite(timestamp) ||
    !Number.isFinite(now.getTime()) ||
    timestamp > now.getTime()
  )
    return null;
  const local = new Date(timestamp + 9 * 60 * 60 * 1000);
  const y = local.getUTCFullYear(),
    m = local.getUTCMonth() + 1;
  return language === "ko" ? `${y}년 ${m}월부터 이용` : `${y}年${m}月から利用`;
}
