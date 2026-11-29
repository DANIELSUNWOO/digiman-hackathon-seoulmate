// M-12b 확인 시트. 이름은 검색 결과를 쓰고 다음 화면(M-13)에서 고칠 수 있다.
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { BottomSheet, Button, Label } from "../../ui";
import { placeDetail } from "../place-search";
import { strings } from "./strings";
import type { SpotDraft } from "./useSpotDraft";

export interface SpotConfirmSheetProps {
  spot: SpotDraft;
}

export function SpotConfirmSheet({
  spot,
}: SpotConfirmSheetProps): ReactElement {
  const { draft, visible, confirm, cancel, dismissed } = spot;
  const detail = draft ? placeDetail(draft) : "";
  return (
    <BottomSheet visible={visible} onClose={cancel} onDismissed={dismissed}>
      {draft && (
        // 공용 시트는 항목 사이 간격이 없다. 지도 미리보기는 MapView(Q-02)가 생기면 넣는다.
        <View style={styles.content}>
          <View style={styles.heading}>
            <Label center variant="sheetTitle" language="ko">
              {draft.name}
            </Label>
            {!!detail && (
              <Label center language="ko" tone="desc">
                {detail}
              </Label>
            )}
          </View>
          <Button label={strings.confirm} language="ko" onPress={confirm} />
          <Button
            label={strings.cancel}
            language="ko"
            secondary
            onPress={cancel}
          />
        </View>
      )}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: { gap: theme.space.sm },
  heading: { gap: theme.space.xs, marginBottom: theme.space.md },
});
