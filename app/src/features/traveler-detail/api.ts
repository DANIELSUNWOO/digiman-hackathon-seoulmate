import { apiRequest } from "../../api";
import type { TravelerMatch, VisitedMap } from "./types";

interface CourseResponse {
  spots: {
    spotId: number;
    name: string;
    lat: number;
    lng: number;
    visited: boolean;
  }[];
}

export interface TravelerApi {
  getMatch: (matchId: number) => Promise<TravelerMatch>;
  getVisitedMap: (matchId: number) => Promise<VisitedMap>;
}

export const travelerApi: TravelerApi = {
  getMatch: async (matchId) => {
    const match = await apiRequest<TravelerMatch>(`matches/${matchId}`);
    if (typeof match.partner?.nickname !== "string")
      throw new Error("Invalid match");
    return match;
  },
  getVisitedMap: async (matchId) => {
    const { spots } = await apiRequest<CourseResponse>(
      `matches/${matchId}/course`,
    );
    const markers = spots
      .filter((spot) => spot.visited)
      .map(({ spotId, name, lat, lng }) => ({
        id: String(spotId),
        title: name,
        lat,
        lng,
        visited: true,
      }));
    const [first] = spots;
    if (markers.length > 0 || !first) return { markers };
    return { markers, center: { lat: first.lat, lng: first.lng } };
  },
};
