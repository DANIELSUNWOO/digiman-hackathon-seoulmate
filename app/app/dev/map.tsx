import { Redirect, useRouter } from "expo-router";
import type { ReactElement } from "react";
import { MapSample } from "../../src/features/app-map";

// 공통 지도 컴포넌트의 샘플 화면. 개발 빌드에서만 열린다.
export default function DevMap(): ReactElement {
  const router = useRouter();
  if (!__DEV__) return <Redirect href="/" />;
  return <MapSample onBack={() => router.dismissTo("/auth")} />;
}
