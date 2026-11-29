import type { MapMarker } from "../app-map";
import type { MapSpot } from "./types";

/** 지도 핀의 번호는 스팟 목록의 순서와 같다. */
export function spotMarkers(spots: readonly MapSpot[]): MapMarker[] {
  return spots.map((spot, index) => ({
    id: String(spot.spotId),
    lat: spot.lat,
    lng: spot.lng,
    title: spot.name,
    order: index + 1,
  }));
}
