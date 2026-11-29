// 핀이 바뀌거나 현재 위치를 읽었을 때 카메라를 옮긴다.
import type { NaverMapViewRef } from "@mj-studio/react-native-naver-map";
import { useEffect, useRef, type RefObject } from "react";
import type { MapPoint } from "./types";
import type { Viewport } from "./viewport";

const MY_POSITION_ZOOM = 16;

export function useCameraMoves(
  viewport: Viewport,
  myPosition: MapPoint | null,
): RefObject<NaverMapViewRef | null> {
  const ref = useRef<NaverMapViewRef>(null);
  // 같은 범위로는 다시 옮기지 않아 손으로 옮긴 화면이 유지된다.
  const key = JSON.stringify(viewport);
  const applied = useRef(key);

  useEffect(() => {
    if (applied.current === key) return;
    applied.current = key;
    const next = JSON.parse(key) as Viewport;
    if (next.camera) ref.current?.animateCameraTo(next.camera);
    else ref.current?.animateRegionTo(next.region);
  }, [key]);

  useEffect(() => {
    if (!myPosition) return;
    ref.current?.animateCameraTo({
      latitude: myPosition.lat,
      longitude: myPosition.lng,
      zoom: MY_POSITION_ZOOM,
    });
  }, [myPosition]);

  return ref;
}
