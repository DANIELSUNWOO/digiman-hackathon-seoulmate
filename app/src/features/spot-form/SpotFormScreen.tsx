// M-13 스팟 정보 입력. 등록과 수정이 함께 쓰며 입력값과 저장 상태는 부른 쪽이 갖고 있다.
import type { ReactElement, ReactNode } from "react";
import { StyleSheet } from "react-native";
import { AppBar, Button, ErrorNotice, Label, Screen } from "../../ui";
import { PageFooter } from "../mate-home";
import type { PickPhoto } from "../photo-upload";
import type { SpotLocation } from "../spot-location";
import { errorMessage } from "./errors";
import { SpotPhotos } from "./SpotPhotos";
import { SpotTextFields } from "./SpotTextFields";
import { strings } from "./strings";
import type { SpotFields } from "./useSpotFields";
import type { SpotSave } from "./useSpotSave";

export interface SpotFormScreenProps {
  /** 저장 버튼 아래에 붙는 내용 */
  footer?: ReactNode;
  location: SpotLocation;
  fields: SpotFields;
  saving: SpotSave;
  pickPhoto: PickPhoto;
  onRename: (name: string) => void;
  onBack: () => void;
}

export function SpotFormScreen({
  footer,
  location,
  fields,
  saving,
  pickPhoto,
  onRename,
  onBack,
}: SpotFormScreenProps): ReactElement {
  const { photos, reason, review } = fields;
  const busy = saving.progress !== null;
  // 서버(SPOT-01)와 같이 이름과 사진만 필수다.
  const ready = !!location.name.trim() && photos.length > 0;
  return (
    <Screen contentStyle={styles.content}>
      <AppBar
        title={strings.title}
        language="ko"
        onBack={onBack}
        backDisabled={busy}
      />
      <SpotPhotos fields={fields} pickPhoto={pickPhoto} disabled={busy} />
      <SpotTextFields
        name={location.name}
        fields={fields}
        editable={!busy}
        onRename={onRename}
      />
      <PageFooter>
        <SaveStatus saving={saving} />
        <Button
          label={busy ? strings.saving : strings.save}
          language="ko"
          disabled={busy || !ready}
          onPress={() => void saving.save({ location, photos, reason, review })}
        />
        {footer}
      </PageFooter>
    </Screen>
  );
}

function SaveStatus({ saving }: { saving: SpotSave }): ReactElement | null {
  const { progress, error } = saving;
  if (progress)
    return (
      <Label center language="ko">
        {progress.stage === "uploading"
          ? strings.uploading(progress.index, progress.total)
          : strings.savingSpot}
      </Label>
    );
  if (error === null) return null;
  return <ErrorNotice language="ko">{errorMessage(error)}</ErrorNotice>;
}

const styles = StyleSheet.create({
  content: { gap: 0, paddingTop: 0 },
});
