import type { Match } from "../chat/model";
import { japaneseAlbumTitle } from "../album/albumModel";
import { ApiError, apiRequest } from "../../api";

export type AlbumPreview = {
  matchId: number;
  albumId: number;
  title: string | null;
  coverUrl: string | null;
  createdAt: string | null;
};

type PreviewInput = {
  account: string;
  token: string;
  role: "TRAVELER" | "MATE";
  matchId: number;
  match?: Pick<Match, "matchId" | "courseMap">;
  language?: "ko" | "ja";
  signal?: AbortSignal;
  isCurrent?: () => boolean;
};

type Request = typeof apiRequest;

export function createMyAlbumPreviewApi(request: Request = apiRequest) {
  return async (input: PreviewInput): Promise<AlbumPreview | undefined> => {
    const current = () =>
      !input.signal?.aborted && (input.isCurrent?.() ?? true);
    if (!current()) return undefined;
    if (
      typeof input.account !== "string" ||
      !input.account.trim() ||
      typeof input.token !== "string" ||
      !input.token.trim() ||
      (input.role !== "TRAVELER" && input.role !== "MATE") ||
      !Number.isSafeInteger(input.matchId) ||
      input.matchId <= 0
    )
      throw new ApiError("INVALID_RESPONSE", "Invalid album preview request");

    let raw: unknown;
    try {
      raw = await request<unknown>(
        `/matches/${input.matchId}/album`,
        {
          method: "GET",
          signal: input.signal,
        },
        input.token,
      );
    } catch (error) {
      if (!current()) return undefined;
      throw error;
    }
    if (!current()) return undefined;
    const value = raw as Record<string, unknown> | null;
    const member = value?.[input.role === "TRAVELER" ? "traveler" : "mate"] as
      Record<string, unknown> | null | undefined;
    const nullableString = (v: unknown) => v === null || typeof v === "string";
    if (
      !value ||
      typeof value !== "object" ||
      Array.isArray(value) ||
      !Number.isSafeInteger(value.albumId) ||
      (value.albumId as number) <= 0 ||
      !nullableString(value.title) ||
      !nullableString(value.coverUrl) ||
      !nullableString(value.createdAt) ||
      (typeof value.createdAt === "string" &&
        !Number.isFinite(Date.parse(value.createdAt))) ||
      !member ||
      typeof member !== "object" ||
      Array.isArray(member) ||
      member.userId !== input.account
    )
      throw new ApiError("INVALID_RESPONSE", "Invalid album preview response");
    const map = value.map as { mapId?: unknown; title?: unknown } | null;
    const saved = value.title as string | null;
    const translated =
      input.role === "TRAVELER" &&
      input.language === "ja" &&
      input.match?.matchId === input.matchId &&
      typeof saved === "string" &&
      typeof map?.mapId === "number" &&
      typeof map.title === "string"
        ? japaneseAlbumTitle(
            { title: saved, map: { mapId: map.mapId, title: map.title } },
            input.match.courseMap,
          )
        : null;
    return {
      matchId: input.matchId,
      albumId: value.albumId as number,
      title: translated ?? saved,
      coverUrl: value.coverUrl as string | null,
      createdAt: value.createdAt as string | null,
    };
  };
}
