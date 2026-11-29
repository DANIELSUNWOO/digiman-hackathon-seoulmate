import { ApiError } from "../../api";
import type { PickPhoto } from "../photo-upload";
import type { VisitVerifyApi } from "./api";
import type { ReadPosition } from "./types";

export type MockScenario = "data" | "visited" | "missing" | "error" | "denied";
export type MockSubmit = "ok" | "far" | "uploadFail" | "already";
/** slow: 위치 확인 시트(T-24)와 늦은 응답을 보기 위한 것 */
export type MockLocation = "ok" | "slow" | "denied" | "off" | "unavailable";

const SLOW_MS = 5000;

const SUBMIT_ERRORS: Partial<Record<MockSubmit, string>> = {
  far: "OUT_OF_RANGE",
  already: "ALREADY_VISITED",
};

export function createMockVerifyApi(
  scenario: MockScenario,
  submit: MockSubmit,
): VisitVerifyApi {
  return {
    getSpot: async (_matchId, spotId) => {
      if (scenario === "error")
        throw new ApiError("NETWORK", "mock network error");
      if (scenario === "missing") return null;
      return {
        spotId,
        name: "카페 어니언 성수",
        // createMockPosition의 위치에서 약 450m
        lat: 37.54875,
        lng: 127.0582,
        visited: scenario === "visited",
      };
    },
    getMateName: async () => "지우",
    uploadPhoto: async (uri) => {
      if (submit === "uploadFail") throw new Error("mock upload failure");
      return uri;
    },
    verify: async (_matchId, { spotId }) => {
      const code = SUBMIT_ERRORS[submit];
      if (code) throw new ApiError("HTTP", "mock", 400, { code });
      return {
        visitId: 900,
        spotId,
        verifiedAt: "2026-11-29T14:03:00+09:00",
        progress: { visited: 2, required: 2, total: 5 },
        chatReady: true,
      };
    },
  };
}

/** 카메라 권한을 거부한 기기 */
export const deniedPicker: PickPhoto = async () => ({ status: "denied" });

export function createMockPosition(location: MockLocation): ReadPosition {
  return async () => {
    if (location !== "ok" && location !== "slow") return { status: location };
    if (location === "slow")
      await new Promise((resolve) => setTimeout(resolve, SLOW_MS));
    return {
      status: "ok",
      position: { lat: 37.5447, lng: 127.0582, accuracy: 20 },
    };
  };
}
