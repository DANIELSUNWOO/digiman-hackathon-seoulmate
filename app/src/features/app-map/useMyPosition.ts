// 현재 위치 버튼을 누를 때만 위치를 한 번 읽는다. 계속 따라가거나 저장하지 않는다.
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import type { MapPoint } from "./types";

export type PositionProblem = "denied" | "noPosition";

export interface MyPosition {
  position: MapPoint | null;
  problem: PositionProblem | null;
  locate: () => void;
}

async function readOnce(): Promise<MapPoint | PositionProblem> {
  try {
    const { granted } = await Location.requestForegroundPermissionsAsync();
    if (!granted) return "denied";
    const { coords } = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return { lat: coords.latitude, lng: coords.longitude };
  } catch {
    return "noPosition";
  }
}

export function useMyPosition(): MyPosition {
  const [position, setPosition] = useState<MapPoint | null>(null);
  const [problem, setProblem] = useState<PositionProblem | null>(null);
  const busy = useRef(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const locate = async (): Promise<void> => {
    if (busy.current) return;
    busy.current = true;
    setProblem(null);
    const result = await readOnce();
    busy.current = false;
    if (!mounted.current) return;
    if (typeof result === "string") setProblem(result);
    else setPosition(result);
  };

  return { position, problem, locate: () => void locate() };
}
