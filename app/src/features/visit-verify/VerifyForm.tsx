import { MapPinArea } from "phosphor-react-native";
import { useEffect, useState, type ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import type { PickPhoto } from "../photo-upload";
import { Button, ScreenFooter } from "../../ui";
import type { Coordinates } from "./distance";
import { dropDraft, keepDraft, readDraft } from "./draftCache";
import { PhotoField } from "./PhotoField";
import { ReviewField } from "./ReviewField";
import { strings } from "./strings";
import type { ReadPosition, SubmitVisit, VisitCreated } from "./types";
import { usePhoto, type PhotoPicking } from "./usePhoto";
import { useVerification } from "./useVerification";
import { VerifySheet } from "./VerifySheet";
import { VisitNote } from "./VisitNote";

export interface VerifyFormProps {
  pickPhoto: PickPhoto;
  readPosition: ReadPosition;
  submit: SubmitVisit;
  spot: Coordinates;
  /** 쓰던 내용을 맡겨 둘 때의 이름표 (매칭·스팟) */
  draftKey: string;
  onVerified: (result: VisitCreated) => void;
  /** 지도 화면으로 돌아간다. */
  onViewMap: () => void;
}

interface Draft {
  picking: PhotoPicking;
  review: string;
  setReview: (value: string) => void;
  /** 화면을 벗어나기 전에 맡겨 둔다. */
  keep: () => void;
}

function useDraft(pickPhoto: PickPhoto, key: string): Draft {
  const [kept] = useState(() => readDraft(key));
  const picking = usePhoto(pickPhoto, kept?.photo);
  const [review, setReview] = useState(kept?.review ?? "");
  // 되살린 내용은 한 번만 쓴다.
  useEffect(() => dropDraft(key), [key]);
  const keep = (): void => keepDraft(key, { photo: picking.photo, review });
  return { picking, review, setReview, keep };
}

/** 사진과 후기가 모두 있어야 제출할 수 있다. */
export function VerifyForm(props: VerifyFormProps): ReactElement {
  const { pickPhoto, readPosition, submit, spot, draftKey } = props;
  const { picking, review, setReview, keep } = useDraft(pickPhoto, draftKey);
  const flow = useVerification(readPosition, submit, spot, props.onVerified);
  const { photo, preparing } = picking;
  const content = review.trim();
  const start = (): void => {
    if (photo) void flow.start({ photo, review: content });
  };
  const viewMap = (): void => {
    keep();
    props.onViewMap();
  };

  return (
    <>
      <PhotoField picking={picking} />
      <ReviewField value={review} onChange={setReview} />
      <View style={styles.notice}>
        <VisitNote
          icon={
            <MapPinArea
              size={theme.size.iconSmall}
              color={theme.color.labelNeutral}
            />
          }
        >
          {strings.locationNotice}
        </VisitNote>
      </View>
      <ScreenFooter>
        <Button
          label={strings.submit}
          language="ja"
          disabled={photo === null || preparing || content === ""}
          onPress={start}
        />
      </ScreenFooter>
      <VerifySheet
        state={flow.state}
        onRetry={start}
        onClose={flow.close}
        onViewMap={viewMap}
      />
    </>
  );
}

const styles = StyleSheet.create({
  notice: { marginTop: theme.space.screen },
});
