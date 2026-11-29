// T-23 사진 상자. 누르면 상자 안에서 카메라와 앨범 중에 고른다.
import { useState, type ReactElement } from "react";
import { Linking, Platform } from "react-native";
import type { PhotoSource } from "../photo-upload";
import { Button, ErrorNotice } from "../../ui";
import { PhotoChoices, PhotoPreview, PhotoEmpty } from "./PhotoBox";
import { strings } from "./strings";
import type { PhotoPicking } from "./usePhoto";

export interface PhotoFieldProps {
  picking: PhotoPicking;
}

export function PhotoField({ picking }: PhotoFieldProps): ReactElement {
  const [choosing, setChoosing] = useState(false);
  const { photo, preparing, choose } = picking;
  const pick = (source: PhotoSource): void => {
    // 웹의 파일 선택기는 누른 직후에만 열린다.
    void choose(source);
    setChoosing(false);
  };
  const open = (): void => setChoosing(true);

  const box = choosing ? (
    <PhotoChoices onPick={pick} onClose={() => setChoosing(false)} />
  ) : photo && !preparing ? (
    <PhotoPreview uri={photo.uri} onPress={open} />
  ) : (
    <PhotoEmpty preparing={preparing} onPress={open} />
  );
  return (
    <>
      {box}
      <PhotoProblem problem={picking.problem} />
    </>
  );
}

function PhotoProblem({
  problem,
}: Pick<PhotoPicking, "problem">): ReactElement | null {
  if (problem === null) return null;
  return (
    <>
      <ErrorNotice language="ja">
        {problem === "denied" ? strings.cameraDenied : strings.photoFailed}
      </ErrorNotice>
      {/* 웹에는 앱 설정 화면이 없다. */}
      {problem === "denied" && Platform.OS !== "web" && (
        <Button
          label={strings.openSettings}
          language="ja"
          secondary
          onPress={() => void Linking.openSettings()}
        />
      )}
    </>
  );
}
