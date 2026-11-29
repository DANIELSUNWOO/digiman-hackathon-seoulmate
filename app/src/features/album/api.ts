import { apiRequest } from "../../api";
import type { Match } from "../chat/model";
import type { Album, TripRange } from "./types";

export type AlbumContext = Pick<Match, "matchId" | "courseMap"> & {
  trip: TripRange | null;
};

export interface AlbumApi {
  get: (matchId: number) => Promise<Album>;
  getTrip: (matchId: number) => Promise<TripRange | null>;
  getMatchContext?: (matchId: number) => Promise<AlbumContext>;
}

const getMatchContext = (matchId: number) =>
  apiRequest<AlbumContext>(`matches/${matchId}`);

export const albumApi: AlbumApi = {
  get: (matchId) => apiRequest<Album>(`matches/${matchId}/album`),
  getMatchContext,
  getTrip: async (matchId) => (await getMatchContext(matchId)).trip,
};
