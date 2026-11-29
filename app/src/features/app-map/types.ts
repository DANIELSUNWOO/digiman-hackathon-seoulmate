export interface MapPoint {
  lat: number;
  lng: number;
}

export interface MapMarker extends MapPoint {
  id: string;
  title: string;
  /** 방문 완료 스탬프 핀 */
  visited?: boolean;
  areaBadge?: { count: number; selected: boolean };
  /** 핀에 쓰는 순번(1부터). 없으면 점 */
  order?: number;
  horizontalAnchor?: number;
}

export type MapLanguage = "ko" | "ja";

export interface AppMapViewProps {
  markers: readonly MapMarker[];
  /** 없으면 모든 핀이 보이게 맞춘다. */
  center?: MapPoint;
  onMarkerPress?: (id: string) => void;
  onMapPress?: (point: MapPoint) => void;
  /** 지도 라벨과 안내 문구의 언어 */
  language?: MapLanguage;
  height?: number;
  cornerRadius?: number;
  showLocateButton?: boolean;
}

export interface NativeMapProps extends Omit<
  AppMapViewProps,
  "height" | "cornerRadius" | "showLocateButton"
> {
  language: MapLanguage;
  /** 현재 위치 버튼을 눌러 한 번 읽은 위치 */
  myPosition: MapPoint | null;
}
