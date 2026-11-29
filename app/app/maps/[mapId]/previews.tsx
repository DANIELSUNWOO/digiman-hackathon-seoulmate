import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import type { ReactElement } from "react";
import {
  parseMapId,
  PreviewSelectScreen,
  useBackOr,
} from "../../../src/features/mate-home";

export default function Previews(): ReactElement {
  const router = useRouter();
  const params = useLocalSearchParams();
  const mapId = parseMapId(params.mapId);
  const back = useBackOr(mapId === null ? "/map" : `/maps/${mapId}`);
  if (mapId === null) return <Redirect href="/map" />;
  // 스팟 추가에서 왔으면 지도 만들기가 끝난 것이라 내 지도 목록으로 간다.
  const done =
    params.from === "spots" ? () => router.dismissTo("/map") : () => back();
  return <PreviewSelectScreen mapId={mapId} onBack={back} onSaved={done} />;
}
