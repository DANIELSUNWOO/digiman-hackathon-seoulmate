// 스팟 추가 흐름: 등록한 스팟(M-12) ↔ 한 곳 추가(M-12a → M-13).
import { Stack } from "expo-router";
import { useState, type ReactElement } from "react";
import { mateHomeApi, useMapWithLock, type MateHomeApi } from "../mate-home";
import { pickPhoto as pickFromDevice, type PickPhoto } from "../photo-upload";
import type { PlaceSearchApi } from "../place-search";
import { spotFormApi, type SpotFormApi } from "./api";
import { SpotEntry } from "./SpotEntry";
import { SpotHub } from "./SpotHub";
import { createSpotSubmit } from "./submission";

export interface AddSpotFlowProps {
  mapId: number;
  api?: SpotFormApi;
  mapApi?: MateHomeApi;
  placeApi?: PlaceSearchApi;
  pickPhoto?: PickPhoto;
  onBack: () => void;
  onOpenSpot: (spotId: number) => void;
  onPickPreviews: () => void;
}

export function AddSpotFlow({
  mapId,
  api = spotFormApi,
  mapApi = mateHomeApi,
  placeApi,
  pickPhoto = pickFromDevice,
  onBack,
  onOpenSpot,
  onPickPreviews,
}: AddSpotFlowProps): ReactElement {
  const map = useMapWithLock(mapApi, mapId);
  const [adding, setAdding] = useState(false);
  // 저장에 성공하기 전까지 같은 함수를 써야 같은 스팟이 두 번 생기지 않는다.
  const [submit, setSubmit] = useState(() => createSpotSubmit(api, mapId));
  // 저장한 뒤에는 올린 사진 URL을 다음 스팟과 나눠 쓰지 않게 새로 만든다.
  const renewSubmit = (): void => setSubmit(() => createSpotSubmit(api, mapId));
  // 응답을 못 받은 저장이 들어갔을 수 있어 돌아올 때마다 다시 불러온다.
  const showHub = (): void => {
    setAdding(false);
    map.reload();
  };
  const saved = (): void => {
    renewSubmit();
    showHub();
  };

  return (
    <>
      {/* 입력 중에는 밀어서 흐름 전체를 닫지 못하게 한다. */}
      <Stack.Screen options={{ gestureEnabled: !adding }} />
      {adding ? (
        <SpotEntry
          placeApi={placeApi}
          pickPhoto={pickPhoto}
          submit={submit}
          spots={map.state.status === "ready" ? map.state.data.map.spots : []}
          onExit={showHub}
          onSaved={saved}
        />
      ) : (
        <SpotHub
          api={api}
          map={map}
          onBack={onBack}
          onSearch={() => setAdding(true)}
          // 연 화면에서 지울 수 있다.
          onOpenSpot={(spotId) => {
            submit.forgetSaved();
            onOpenSpot(spotId);
          }}
          onRemoved={() => {
            submit.forgetSaved();
            map.reload();
          }}
          onPickPreviews={onPickPreviews}
        />
      )}
    </>
  );
}
