// Q-02 샘플 화면: 핀 표시·선택, 방문 스탬프, 지도 탭 좌표, 중심 이동, 지도 언어를 확인한다.
import { useState, type ReactElement } from "react";
import { Button, Label, Screen } from "../../ui";
import { AppMapView } from "./AppMapView";
import type { MapLanguage, MapMarker, MapPoint } from "./types";

const PINS: readonly MapMarker[] = [
  { id: "seongsu", title: "성수역", lat: 37.5446, lng: 127.0557, order: 1 },
  { id: "forest", title: "서울숲", lat: 37.5444, lng: 127.0374, order: 2 },
  { id: "ttukseom", title: "뚝섬역", lat: 37.5474, lng: 127.0473, order: 3 },
];

interface SampleState {
  selected: string | null;
  center?: MapPoint;
  message: string;
}

export interface MapSampleProps {
  onBack: () => void;
}

export function MapSample({ onBack }: MapSampleProps): ReactElement {
  const [language, setLanguage] = useState<MapLanguage>("ko");
  const [{ selected, center, message }, setState] = useState<SampleState>({
    selected: null,
    message: "핀이나 지도를 눌러 보세요",
  });
  const select = (id: string): void => {
    const pin = PINS.find((item) => item.id === id);
    setState({ selected: id, center: pin, message: `선택: ${pin?.title}` });
  };
  const tapMap = ({ lat, lng }: MapPoint): void => {
    const message = `지도 탭: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
    setState((previous) => ({ ...previous, message }));
  };
  return (
    <Screen>
      <AppMapView
        height={420}
        language={language}
        // 고른 핀은 방문 스탬프로 바꿔 두 가지 핀 모양을 함께 본다.
        markers={PINS.map((p) => ({ ...p, visited: p.id === selected }))}
        center={center}
        onMarkerPress={select}
        onMapPress={tapMap}
      />
      <Label language="ko">{message}</Label>
      <Button
        label="전체 보기"
        language="ko"
        secondary
        onPress={() => setState({ selected: null, message: "전체 보기" })}
      />
      <Button
        label={language === "ko" ? "지도 언어: 한국어" : "地図の言語: 日本語"}
        language={language}
        secondary
        onPress={() => setLanguage(language === "ko" ? "ja" : "ko")}
      />
      <Button label="뒤로" language="ko" secondary onPress={onBack} />
    </Screen>
  );
}
