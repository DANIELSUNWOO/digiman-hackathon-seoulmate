// T-19 실패 시트: 반경 밖, 위치 권한 꺼짐, 그 밖의 실패.
import { CheckCircle, Warning } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Linking, Platform, StyleSheet, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { theme } from "../../theme";
import { Button, Label, TextLink } from "../../ui";
import { PIN_ART } from "./art";
import type { FailureCopy } from "./failure";
import { strings } from "./strings";
import { VisitNote } from "./VisitNote";

const PIN_SIZE = 96;
const BADGE_SIZE = 72;

export interface VerifyFailureProps {
  copy: FailureCopy;
  onRetry: () => void;
  onClose: () => void;
  onViewMap: () => void;
}

export function VerifyFailure(props: VerifyFailureProps): ReactElement {
  const { copy } = props;
  return (
    <>
      <View style={styles.art}>
        {copy.far ? (
          <SvgXml xml={PIN_ART} width={PIN_SIZE} height={PIN_SIZE} />
        ) : (
          <View style={styles.badge}>
            <Warning size={theme.space.xxl} color={theme.color.dangerInk} />
          </View>
        )}
      </View>
      <View style={styles.text}>
        <Label language="ja" variant="sheetTitle" center>
          {copy.title}
        </Label>
        <Label
          language="ja"
          variant="body2"
          weight="regular"
          tone="desc"
          center
        >
          {copy.body}
        </Label>
      </View>
      {copy.retry && (
        <View style={styles.note}>
          <VisitNote
            icon={
              <CheckCircle
                size={theme.size.iconSmall}
                color={theme.color.brandDeep}
              />
            }
          >
            {strings.draftKept}
          </VisitNote>
        </View>
      )}
      <FailureActions {...props} />
    </>
  );
}

function FailureActions({
  copy,
  onRetry,
  onClose,
  onViewMap,
}: VerifyFailureProps): ReactElement {
  // 웹에는 앱 설정 화면이 없다.
  const openSettings = copy.settings && Platform.OS !== "web";
  return (
    <View style={styles.actions}>
      {openSettings ? (
        <Button
          label={strings.openSettings}
          language="ja"
          onPress={() => void Linking.openSettings()}
        />
      ) : (
        copy.retry && (
          <Button label={strings.tryAgain} language="ja" onPress={onRetry} />
        )
      )}
      <Button
        label={copy.far ? strings.viewOnMap : strings.later}
        language="ja"
        secondary
        onPress={copy.far ? onViewMap : onClose}
      />
      {/* 설정을 바꾸고 돌아와 바로 다시 시도할 수 있게 남긴다. */}
      {openSettings && copy.retry && (
        <TextLink
          label={strings.tryAgain}
          language="ja"
          variant="quiet"
          onPress={onRetry}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  art: { alignItems: "center", marginBottom: theme.space.md },
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.dangerSoft,
  },
  text: { gap: theme.space.sm, marginBottom: theme.space.md },
  note: { marginBottom: theme.space.md },
  actions: { gap: theme.space.sm, alignItems: "stretch" },
});
