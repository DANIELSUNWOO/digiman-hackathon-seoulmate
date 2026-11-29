// M-13 사진 칸. 누르면 아래에 카메라·앨범 선택이 열린다.
import { useState, type ReactElement } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Button, ErrorNotice, Label } from "../../ui";
import {
  usePhotoPicker,
  type PhotoSource,
  type PickPhoto,
} from "../photo-upload";
import { AddPhotoTile, PhotoThumbnail } from "./PhotoTiles";
import { strings } from "./strings";
import { PHOTO_MAX, type SpotFields } from "./useSpotFields";

export interface SpotPhotosProps {
  fields: SpotFields;
  pickPhoto: PickPhoto;
  disabled: boolean;
}

export function SpotPhotos({
  fields,
  pickPhoto,
  disabled,
}: SpotPhotosProps): ReactElement {
  const { photos, addPhoto, removePhoto } = fields;
  const { preparing, problem, choose } = usePhotoPicker(pickPhoto, addPhoto);
  const [choosing, setChoosing] = useState(false);
  const full = photos.length >= PHOTO_MAX;
  const locked = disabled || preparing || full;
  // 누른 자리에서 바로 불러야 웹의 파일 선택창이 열린다.
  const pick = (source: PhotoSource): void => {
    setChoosing(false);
    void choose(source);
  };
  const tile = (
    <AddPhotoTile
      wide={photos.length === 0}
      disabled={locked}
      onPress={() => setChoosing((open) => !open)}
    />
  );
  return (
    <View style={styles.photos}>
      {photos.length === 0 ? (
        tile
      ) : (
        <View style={styles.row}>
          {photos.map((photo, index) => (
            <PhotoThumbnail
              key={photo.uri}
              uri={photo.uri}
              order={index + 1}
              disabled={disabled}
              onRemove={() => removePhoto(photo.uri)}
            />
          ))}
          {!full && tile}
        </View>
      )}
      {preparing && <Label language="ko">{strings.preparing}</Label>}
      {choosing && !locked && <SourceButtons onPick={pick} />}
      {problem && <PhotoProblem problem={problem} />}
    </View>
  );
}

function SourceButtons({
  onPick,
}: {
  onPick: (source: PhotoSource) => void;
}): ReactElement {
  return (
    <>
      <Button
        label={strings.takePhoto}
        language="ko"
        secondary
        size="pair"
        onPress={() => onPick("camera")}
      />
      <Button
        label={strings.choosePhoto}
        language="ko"
        secondary
        size="pair"
        onPress={() => onPick("library")}
      />
    </>
  );
}

function PhotoProblem({
  problem,
}: {
  problem: "denied" | "failed";
}): ReactElement {
  return (
    <>
      <ErrorNotice language="ko">
        {problem === "denied" ? strings.cameraDenied : strings.photoFailed}
      </ErrorNotice>
      {/* 웹에는 앱 설정 화면이 없다. */}
      {problem === "denied" && Platform.OS !== "web" && (
        <Button
          label={strings.openSettings}
          language="ko"
          secondary
          onPress={() => void Linking.openSettings()}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  photos: { gap: theme.space.sm, marginTop: theme.space.sm },
  row: { flexDirection: "row", gap: theme.space.sm },
});
