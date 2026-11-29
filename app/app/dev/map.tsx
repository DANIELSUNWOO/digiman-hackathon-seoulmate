import { Redirect, useRouter } from "expo-router";

// Q-01 검증 전용 경로. 개발 빌드에서만 열린다.
export default function DevMap() {
  const router = useRouter();
  if (!__DEV__) return <Redirect href="/" />;
  // 지도 모듈은 불러오는 순간 네이티브 코드를 요구한다. 이 모듈이 없는 빌드에서도
  // 앱이 켜지도록 화면을 열 때 불러온다.
  const { MapSpikeScreen } =
    require("../../src/features/map-spike/MapSpikeScreen") as typeof import("../../src/features/map-spike/MapSpikeScreen");
  return <MapSpikeScreen onBack={() => router.dismissTo("/auth")} />;
}
