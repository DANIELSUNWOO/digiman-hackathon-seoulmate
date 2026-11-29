// M-12a의 「추가됨」: 검색 결과가 이 지도에 이미 등록한 스팟인지 본다.
import type { MapSpot } from "../mate-home";
import type { PlaceResult } from "../place-search";
import { NAME_MAX } from "../spot-location";

// 서버가 소수 7자리로 저장한다.
const SAME_COORDINATE = 0.000001;

/**
 * 같은 건물의 다른 가게는 좌표가 같을 수 있어 이름까지 같아야 한다.
 * 이름을 고쳐 저장한 곳은 알아보지 못한다.
 */
export function isRegistered(
  place: PlaceResult,
  spots: readonly MapSpot[],
): boolean {
  const name = place.name.slice(0, NAME_MAX).trim();
  return spots.some(
    (spot) =>
      spot.name === name &&
      Math.abs(spot.lat - place.lat) < SAME_COORDINATE &&
      Math.abs(spot.lng - place.lng) < SAME_COORDINATE,
  );
}
