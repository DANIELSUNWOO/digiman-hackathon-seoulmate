import type { MapMarker } from "../app-map/types";
import type { AreaCount, PreviewSpot } from "./model";

// MapArea.java 지역 분류 중심과 V4 AREA 이름. 개별 스팟 위치는 MAP-08에서만 받는다.
const centers = [
  ["성수", "聖水", 37.5445, 127.0557],
  ["연남", "延南洞", 37.5617, 126.9247],
  ["을지로", "乙支路", 37.566, 126.992],
  ["망원", "望遠", 37.5556, 126.9019],
  ["익선", "益善洞", 37.5743, 126.9895],
  ["한남", "漢南洞", 37.5343, 127.0026],
] as const;

export function areaMarkers(
  areas: readonly AreaCount[],
  selected?: number,
): MapMarker[] {
  return areas.flatMap((area) => {
    const center = centers.find(
      ([ko, ja]) => ko === area.name || ja === area.name,
    );
    return center
      ? [
          {
            id: String(area.tagId),
            title: area.name,
            lat: center[2],
            lng: center[3],
            areaBadge: {
              count: area.mapCount,
              selected: selected === area.tagId,
            },
          },
        ]
      : [];
  });
}

export function publicMarkers(spots: readonly PreviewSpot[]): MapMarker[] {
  const [first, second] = spots;
  const overlap =
    first && second && first.lat === second.lat && first.lng === second.lng;
  return spots.map((spot, index) => ({
    id: String(spot.spotId),
    title: spot.name,
    lat: spot.lat,
    lng: spot.lng,
    order: index + 1,
    horizontalAnchor: overlap ? (index === 0 ? 1 : 0) : undefined,
  }));
}
