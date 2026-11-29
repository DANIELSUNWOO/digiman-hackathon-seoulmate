// 지도 모듈은 불러오는 순간 네이티브 코드를 요구한다. 이 코드가 없는 빌드(Expo Go,
// 지도를 넣기 전에 만든 개발 빌드)에서도 화면이 열리도록 있을 때만 불러온다.
import type { ComponentType } from "react";
import { TurboModuleRegistry } from "react-native";
import type { NativeMapProps } from "./types";

export function loadNativeMap(): ComponentType<NativeMapProps> | null {
  if (!TurboModuleRegistry.get("RNCNaverMapUtil")) return null;
  const { NativeMap } = require("./NativeMap") as typeof import("./NativeMap");
  return NativeMap;
}
