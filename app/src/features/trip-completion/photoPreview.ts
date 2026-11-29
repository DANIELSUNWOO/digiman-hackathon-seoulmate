export type CompletionPhoto = {
  visitId: number;
  photoUrl: string;
  spotName: string;
  verifiedAt: string;
};

function timestamp(value: string): number {
  const clean = value.replace(/(\.\d{3})\d+/, "$1");
  return Date.parse(
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(clean)
      ? `${clean}+09:00`
      : clean,
  );
}

export function visitDateLabel(value: string): string {
  const time = timestamp(value);
  if (!Number.isFinite(time)) return "";
  const date = new Date(time + 9 * 60 * 60 * 1000);
  return `${date.getUTCMonth() + 1}/${date.getUTCDate()}`;
}

export function parseCompletionPhotos(value: unknown): CompletionPhoto[] {
  if (!Array.isArray(value)) throw new Error("Invalid visits response");
  const seen = new Set<number>();
  return value
    .map((item: unknown): CompletionPhoto => {
      if (!item || typeof item !== "object") throw new Error("Invalid visit");
      const v = item as Record<string, unknown>;
      const spot = v.spot as Record<string, unknown> | null;
      if (
        typeof v.visitId !== "number" ||
        !Number.isSafeInteger(v.visitId) ||
        v.visitId <= 0 ||
        typeof v.photoUrl !== "string" ||
        typeof v.verifiedAt !== "string" ||
        !spot ||
        typeof spot.name !== "string"
      )
        throw new Error("Invalid visit preview");
      return {
        visitId: v.visitId,
        photoUrl: v.photoUrl.trim(),
        spotName: spot.name,
        verifiedAt: v.verifiedAt,
      };
    })
    .filter((photo) => {
      if (!photo.photoUrl || seen.has(photo.visitId)) return false;
      seen.add(photo.visitId);
      return true;
    })
    .sort((a, b) => {
      const first = timestamp(a.verifiedAt),
        second = timestamp(b.verifiedAt);
      return Number.isFinite(first) && Number.isFinite(second)
        ? first - second || a.visitId - b.visitId
        : a.visitId - b.visitId;
    });
}
