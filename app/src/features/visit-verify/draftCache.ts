// 「地図で場所を見る」로 화면을 벗어났다 돌아와도 쓰던 사진과 후기가 남게 한다.
// 앱이 떠 있는 동안 메모리에만 두며 위치는 담지 않는다.
import type { PickedPhoto } from "../photo-upload";

export interface KeptDraft {
  photo: PickedPhoto | null;
  review: string;
}

const drafts = new Map<string, KeptDraft>();

export function keepDraft(key: string, draft: KeptDraft): void {
  drafts.set(key, draft);
}

export function readDraft(key: string): KeptDraft | null {
  return drafts.get(key) ?? null;
}

export function dropDraft(key: string): void {
  drafts.delete(key);
}
