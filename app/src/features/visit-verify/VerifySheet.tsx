// T-24 위치 확인 / T-19 실패.
import type { ReactElement } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { BottomSheet, Label } from "../../ui";
import { failureCopy } from "./failure";
import { strings } from "./strings";
import type { SubmitStage } from "./types";
import type { Verification } from "./useVerification";
import { VerifyFailure } from "./VerifyFailure";

export interface VerifySheetProps {
  state: Verification;
  onRetry: () => void;
  onClose: () => void;
  onViewMap: () => void;
}

export function VerifySheet({
  state,
  onRetry,
  onClose,
  onViewMap,
}: VerifySheetProps): ReactElement {
  return (
    <BottomSheet
      visible={state.status !== "idle" && state.status !== "done"}
      onClose={onClose}
    >
      {(state.status === "locating" ||
        state.status === "uploading" ||
        state.status === "verifying") && <Progress stage={state.status} />}
      {(state.status === "noLocation" || state.status === "failed") && (
        <VerifyFailure
          copy={failureCopy(state)}
          onRetry={onRetry}
          onClose={onClose}
          onViewMap={onViewMap}
        />
      )}
    </BottomSheet>
  );
}

interface ProgressProps {
  stage: "locating" | SubmitStage;
}

function Progress({ stage }: ProgressProps): ReactElement {
  return (
    <View style={styles.progress}>
      <View style={styles.row}>
        <ActivityIndicator size="small" color={theme.color.brand} />
        <Label language="ja" weight="bold">
          {stage === "locating" ? strings.checking : strings[stage]}
        </Label>
      </View>
      {stage === "locating" && (
        <Label
          language="ja"
          variant="body2"
          weight="regular"
          tone="desc"
          center
        >
          {strings.checkingBody}
        </Label>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  progress: {
    gap: theme.space.md,
    paddingTop: theme.space.md,
    paddingBottom: theme.space.sm,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space.sm,
  },
});
