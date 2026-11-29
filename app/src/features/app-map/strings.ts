import type { MapLanguage } from "./types";

export interface MapStrings {
  unavailable: string;
  failed: string;
  denied: string;
  noPosition: string;
  locate: string;
}

export const strings: Record<MapLanguage, MapStrings> = {
  ko: {
    unavailable: "지도는 앱에서 볼 수 있어요",
    failed: "지도를 불러오지 못했어요",
    denied: "위치 권한이 꺼져 있어요",
    noPosition: "현재 위치를 확인하지 못했어요",
    locate: "현재 위치",
  },
  ja: {
    unavailable: "地図はアプリで確認できます",
    failed: "地図を読み込めませんでした",
    denied: "位置情報の権限がオフです",
    noPosition: "現在地を確認できませんでした",
    locate: "現在地",
  },
};
