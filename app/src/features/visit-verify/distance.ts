// 반경 밖 안내에 쓰는 대략의 거리. 판정은 서버가 하고, 좌표는 저장하지 않는다.
import type { Position } from "./types";

const EARTH_RADIUS_M = 6_371_000;
// 서버의 방문 인증 반경(policy.visit-radius-meters 기본값)
const VISIT_RADIUS_M = 200;

export interface Coordinates {
  lat: number;
  lng: number;
}

function radians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function haversine(from: Coordinates, to: Coordinates): number {
  const lat = Math.sin(radians(to.lat - from.lat) / 2);
  const lng = Math.sin(radians(to.lng - from.lng) / 2);
  const a =
    lat * lat +
    Math.cos(radians(from.lat)) * Math.cos(radians(to.lat)) * lng * lng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a));
}

/** "450m", "1.2km". 계산할 수 없거나 반경 안으로 나오면 null */
export function farDistance(
  position: Position,
  spot: Coordinates,
): string | null {
  const meters = haversine(position, spot);
  if (!Number.isFinite(meters) || meters <= VISIT_RADIUS_M) return null;
  const rounded = Math.round(meters / 10) * 10;
  return rounded < 1000 ? `${rounded}m` : `${(rounded / 1000).toFixed(1)}km`;
}
