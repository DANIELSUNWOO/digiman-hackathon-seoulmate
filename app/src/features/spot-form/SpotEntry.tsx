// 스팟 한 곳 추가: 장소 검색(M-12a) → 확인 시트(M-12b) → 스팟 정보(M-13) → 저장.
import { useEffect, useState, type ReactElement } from "react";
import { BackHandler, Platform } from "react-native";
import { spotMarkers, type MapSpot } from "../mate-home";
import type { PickPhoto } from "../photo-upload";
import type { PlaceSearchApi } from "../place-search";
import { SpotLocationScreen, type SpotLocation } from "../spot-location";
import { isRegistered } from "./registered";
import { SpotFormScreen } from "./SpotFormScreen";
import type { SubmitSpot } from "./types";
import { useSpotFields } from "./useSpotFields";
import { useSpotSave } from "./useSpotSave";

export interface SpotEntryProps {
  placeApi?: PlaceSearchApi;
  pickPhoto: PickPhoto;
  submit: SubmitSpot;
  /** 이 지도에 등록한 스팟 */
  spots: readonly MapSpot[];
  /** 검색에서 뒤로 */
  onExit: () => void;
  onSaved: () => void;
}

/** 안드로이드 뒤로 키는 흐름을 닫지 않고 앞 단계로 간다. */
function useStepBack(goBack: () => void): void {
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        goBack();
        return true;
      },
    );
    return () => subscription.remove();
  }, [goBack]);
}

export function SpotEntry({
  placeApi,
  pickPhoto,
  submit,
  spots,
  onExit,
  onSaved,
}: SpotEntryProps): ReactElement {
  const [location, setLocation] = useState<SpotLocation | null>(null);
  const fields = useSpotFields();
  const saving = useSpotSave(submit, onSaved);
  const busy = saving.progress !== null;
  const showPlaces = (): void => {
    if (!busy) setLocation(null);
  };
  useStepBack(location === null ? onExit : showPlaces);

  if (location === null)
    return (
      <SpotLocationScreen
        api={placeApi}
        isAdded={(place) => isRegistered(place, spots)}
        registered={spotMarkers(spots)}
        onBack={onExit}
        onPicked={setLocation}
      />
    );
  return (
    <SpotFormScreen
      location={location}
      fields={fields}
      saving={saving}
      pickPhoto={pickPhoto}
      onRename={(name) => setLocation({ ...location, name })}
      onBack={showPlaces}
    />
  );
}
