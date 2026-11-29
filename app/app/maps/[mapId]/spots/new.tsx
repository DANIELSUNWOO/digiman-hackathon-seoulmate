import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import type { ReactElement } from "react";
import { parseMapId, useBackOr } from "../../../../src/features/mate-home";
import { AddSpotFlow } from "../../../../src/features/spot-form";

export default function NewSpot(): ReactElement {
  const router = useRouter();
  const mapId = parseMapId(useLocalSearchParams().mapId);
  const back = useBackOr(mapId === null ? "/map" : `/maps/${mapId}`);
  if (mapId === null) return <Redirect href="/map" />;
  return (
    <AddSpotFlow
      mapId={mapId}
      onBack={back}
      onOpenSpot={(spotId) => router.push(`/maps/${mapId}/spots/${spotId}`)}
      // 여기서 고른 뒤에는 내 지도 목록으로 간다.
      onPickPreviews={() => router.push(`/maps/${mapId}/previews?from=spots`)}
    />
  );
}
