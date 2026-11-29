// 지도 키 인증 실패는 SDK 전체에 한 번만 전달돼 처음 불러올 때부터 듣고 기억한다.
import { addNaverMapAuthFailureListener } from "@mj-studio/react-native-naver-map";
import { useSyncExternalStore } from "react";

let failed = false;
const listeners = new Set<() => void>();

try {
  addNaverMapAuthFailureListener(() => {
    failed = true;
    listeners.forEach((notify) => notify());
  });
} catch {
  // 들을 수 없어도 지도는 그린다. 이때는 SDK의 기본 안내가 뜬다.
}

function subscribe(notify: () => void): () => void {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

const read = (): boolean => failed;

export function useAuthFailed(): boolean {
  return useSyncExternalStore(subscribe, read);
}
