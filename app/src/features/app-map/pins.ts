// 지도 핀 이미지. 라이브러리가 View 마커보다 이미지를 권장한다.
import type { MapMarker } from "./types";

export const PIN_WIDTH = 32;
export const PIN_HEIGHT = 38;
/** 이미지에서 좌표를 가리키는 뾰족한 끝 */
export const PIN_ANCHOR = { x: 0.5, y: 35.8 / PIN_HEIGHT };

const NUMBERED: readonly number[] = [
  require("./pins/pin-1.png"),
  require("./pins/pin-2.png"),
  require("./pins/pin-3.png"),
  require("./pins/pin-4.png"),
  require("./pins/pin-5.png"),
  require("./pins/pin-6.png"),
  require("./pins/pin-7.png"),
  require("./pins/pin-8.png"),
  require("./pins/pin-9.png"),
  require("./pins/pin-10.png"),
  require("./pins/pin-11.png"),
  require("./pins/pin-12.png"),
  require("./pins/pin-13.png"),
  require("./pins/pin-14.png"),
  require("./pins/pin-15.png"),
  require("./pins/pin-16.png"),
  require("./pins/pin-17.png"),
  require("./pins/pin-18.png"),
  require("./pins/pin-19.png"),
  require("./pins/pin-20.png"),
  require("./pins/pin-21.png"),
  require("./pins/pin-22.png"),
  require("./pins/pin-23.png"),
  require("./pins/pin-24.png"),
  require("./pins/pin-25.png"),
  require("./pins/pin-26.png"),
  require("./pins/pin-27.png"),
  require("./pins/pin-28.png"),
  require("./pins/pin-29.png"),
  require("./pins/pin-30.png"),
];
const DOT: number = require("./pins/pin-dot.png");
const VISITED: number = require("./pins/pin-visited.png");

/** 31번부터는 번호 없는 핀을 쓴다. */
export function pinImage({ visited, order }: MapMarker): number {
  if (visited) return VISITED;
  return (order === undefined ? undefined : NUMBERED[order - 1]) ?? DOT;
}
