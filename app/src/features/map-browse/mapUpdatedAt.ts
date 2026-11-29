const DAY_MS = 86_400_000;
const SEOUL_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 지도 갱신 날짜를 한국과 일본의 같은 달력 날짜 기준으로 표시한다. */
export function mapUpdatedAt(value: string, now = Date.now()): string {
  const clean = value.trim().replace(/(\.\d{3})\d+/, "$1");
  const timestamp = Date.parse(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(clean)
      ? `${clean}+09:00`
      : clean,
  );
  if (!Number.isFinite(timestamp) || !Number.isFinite(now)) return "";
  const day = (time: number) => Math.floor((time + SEOUL_OFFSET_MS) / DAY_MS);
  const days = Math.max(0, day(now) - day(timestamp));
  if (days === 0) return "今日更新";
  if (days === 1) return "昨日更新";
  if (days < 7) return `${days}日前更新`;
  if (days < 28) return `${Math.floor(days / 7)}週間前更新`;
  const date = new Date(timestamp + SEOUL_OFFSET_MS);
  return `${date.getUTCFullYear()}/${date.getUTCMonth() + 1}/${date.getUTCDate()}更新`;
}
