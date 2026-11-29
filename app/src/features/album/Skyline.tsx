// 카드 띠 오른쪽 아래의 서울 장식. 프로토타입의 SVG를 옮겼다.
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, G, Path, Rect } from "react-native-svg";
import { theme } from "../../theme";

interface Building {
  x: number;
  y: number;
  width: number;
  /** 창문 두 줄의 x */
  columns: [number, number];
  /** 맨 위 창문의 y */
  top: number;
}

const BUILDINGS: Building[] = [
  { x: 58, y: 30, width: 12, columns: [60.5, 65.5], top: 34 },
  { x: 72, y: 40, width: 10, columns: [74.5, 77.5], top: 44 },
  { x: 84, y: 22, width: 12, columns: [86.5, 91.5], top: 26 },
];
const GROUND = 70;
const WINDOW_STEP = 6;

export function Skyline(): ReactElement {
  return (
    <View style={styles.skyline} pointerEvents="none" aria-hidden>
      <Svg width="100%" height="100%" viewBox="0 0 160 70">
        <Circle cx={139} cy={5.5} r={5.5} fill={theme.color.accent} />
        <Path
          d="M0 70C16 70 28 55 58 54Q84 42 112 50Q136 44 160 50L160 70Z"
          fill={theme.color.brandDis}
          opacity={0.5}
        />
        {BUILDINGS.map((building) => (
          <Tower key={building.x} {...building} />
        ))}
        <Trees />
        <House />
        <SeoulTower />
      </Svg>
    </View>
  );
}

function Tower({ x, y, width, columns, top }: Building): ReactElement {
  const rows = Math.floor((GROUND - top - 1) / WINDOW_STEP) + 1;
  return (
    <G opacity={0.9}>
      <Rect
        x={x}
        y={y}
        width={width}
        height={GROUND - y}
        rx={1}
        fill={theme.color.brandDis}
      />
      {columns.flatMap((column) =>
        Array.from({ length: rows }, (_, row) => (
          <Rect
            key={`${column}-${row}`}
            x={column}
            y={top + row * WINDOW_STEP}
            width={2}
            height={2.5}
            rx={0.4}
            fill={theme.color.brand}
            opacity={0.55}
          />
        )),
      )}
    </G>
  );
}

function Trees(): ReactElement {
  const leaves = theme.color.brandSoft;
  const trunk = theme.color.brandDis;
  return (
    <G>
      <Rect x={102.5} y={56} width={2.5} height={14} rx={1} fill={trunk} />
      <Circle cx={103.7} cy={51} r={6.5} fill={leaves} />
      <Circle cx={99} cy={56} r={4.5} fill={leaves} />
      <Circle cx={108.4} cy={55.5} r={4.5} fill={leaves} />
      <Rect x={139.5} y={52} width={3} height={18} rx={1} fill={trunk} />
      <Circle cx={141} cy={45} r={8} fill={leaves} />
      <Circle cx={135.5} cy={51} r={5.5} fill={leaves} />
      <Circle cx={146.5} cy={50.5} r={5.5} fill={leaves} />
    </G>
  );
}

function House(): ReactElement {
  const door = theme.color.brandDis;
  return (
    <G fill={theme.color.surface} opacity={0.9}>
      <Rect x={22} y={58} width={30} height={12} rx={1} />
      <Path d="M16 58Q24 56 28 50L46 50Q50 56 58 58Z" />
      <Rect x={27} y={61} width={5} height={9} fill={door} />
      <Rect x={42} y={61} width={5} height={9} fill={door} />
    </G>
  );
}

function SeoulTower(): ReactElement {
  // 프로토타입의 translate·scale(1.3)을 풀어 둔 좌표
  return (
    <G fill={theme.color.surface} opacity={0.9}>
      <Rect x={118.55} y={16.2} width={3.9} height={33.8} rx={1.3} />
      <Rect x={113.35} y={16.2} width={14.3} height={6.5} rx={3.25} />
      <Rect x={115.95} y={11} width={9.1} height={5.2} rx={2.6} />
      <Rect x={119.85} y={-2} width={1.3} height={13} />
    </G>
  );
}

const styles = StyleSheet.create({
  skyline: {
    position: "absolute",
    right: 0,
    bottom: 0,
    width: "44%",
    aspectRatio: 160 / 70,
  },
});
