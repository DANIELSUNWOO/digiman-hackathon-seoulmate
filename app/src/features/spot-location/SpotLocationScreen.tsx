// M-12a 장소 검색과 M-12b 확인: 검색으로 위치를 정한다. 지도 탭으로 지정하지 않는다 (2026-11-28 결정).
import type { ReactElement } from "react";
import { StyleSheet } from "react-native";
import { Screen } from "../../ui";
import type { MapMarker } from "../app-map";
import {
  PlaceSearch,
  type PlaceResult,
  type PlaceSearchApi,
} from "../place-search";
import { SpotConfirmSheet } from "./SpotConfirmSheet";
import type { SpotLocation } from "./types";
import { useSpotDraft } from "./useSpotDraft";

export interface SpotLocationScreenProps {
  api?: PlaceSearchApi;
  /** 이미 추가한 곳 */
  isAdded?: (place: PlaceResult) => boolean;
  /** 확인 시트의 지도에 함께 보일 등록한 스팟 */
  registered?: readonly MapMarker[];
  onBack: () => void;
  /** 확인 시트가 닫힌 뒤 한 번 불린다. 저장은 하지 않는다. */
  onPicked: (location: SpotLocation) => void;
}

export function SpotLocationScreen({
  api,
  isAdded,
  registered,
  onBack,
  onPicked,
}: SpotLocationScreenProps): ReactElement {
  const spot = useSpotDraft(onPicked);
  return (
    <Screen contentStyle={styles.content}>
      <PlaceSearch
        api={api}
        onBack={onBack}
        isAdded={isAdded}
        onSelect={spot.select}
      />
      <SpotConfirmSheet spot={spot} registered={registered} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { gap: 0, paddingTop: 0 },
});
