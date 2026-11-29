// 네이버 지도는 웹을 지원하지 않는다. Metro가 웹 번들에 이 파일을 쓴다.
import type { ComponentType } from "react";
import type { NativeMapProps } from "./types";

export function loadNativeMap(): ComponentType<NativeMapProps> | null {
  return null;
}
