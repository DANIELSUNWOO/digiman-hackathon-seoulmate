// 핀과 중심에서 지도가 보여 줄 범위를 정한다.
import type { MapPoint } from "./types";

// 핀이 없을 때 보여 주는 곳 (성수)
const DEFAULT_CENTER: MapPoint = { lat: 37.5446, lng: 127.0557 };
const DEFAULT_ZOOM = 14;
const FOCUS_ZOOM = 16;
// 약 150m. 핀이 가까이 모여 있어도 이보다 좁게 보여 주지 않는다.
const MIN_PADDING = 0.0015;
const PADDING_RATIO = 0.2;

interface Camera {
  latitude: number;
  longitude: number;
  zoom: number;
}

interface Region {
  /** 남서쪽 모서리 */
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

/** 둘 중 하나만 있다. 값은 지도 네이티브 코드에 그대로 넘긴다. */
export type Viewport =
  | { camera: Camera; region?: undefined }
  | { region: Region; camera?: undefined };

function camera({ lat, lng }: MapPoint, zoom: number): Viewport {
  return { camera: { latitude: lat, longitude: lng, zoom } };
}

function padding(span: number): number {
  return Math.max(span * PADDING_RATIO, MIN_PADDING);
}

export function viewportFor(
  markers: readonly MapPoint[],
  center?: MapPoint,
): Viewport {
  if (center) return camera(center, FOCUS_ZOOM);
  if (markers.length === 0) return camera(DEFAULT_CENTER, DEFAULT_ZOOM);
  const lats = markers.map((marker) => marker.lat);
  const lngs = markers.map((marker) => marker.lng);
  const south = Math.min(...lats);
  const west = Math.min(...lngs);
  const latSpan = Math.max(...lats) - south;
  const lngSpan = Math.max(...lngs) - west;
  if (latSpan === 0 && lngSpan === 0) return camera(markers[0], FOCUS_ZOOM);
  const latPad = padding(latSpan);
  const lngPad = padding(lngSpan);
  return {
    region: {
      latitude: south - latPad,
      longitude: west - lngPad,
      // 핀 머리가 좌표 위로 솟아 북쪽 여백을 더 둔다.
      latitudeDelta: latSpan + latPad * 2.5,
      longitudeDelta: lngSpan + lngPad * 2,
    },
  };
}
