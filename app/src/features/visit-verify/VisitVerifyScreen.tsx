// T-23 / F-UI-11 방문 인증 작성.
import { useState, type ReactElement, type ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { theme } from "../../theme";
import { AppBar, Button, ErrorNotice, Label, Notice, Screen } from "../../ui";
import { pickPhoto as pickFromDevice, type PickPhoto } from "../photo-upload";
import { visitVerifyApi, type VisitVerifyApi } from "./api";
import { errorText } from "./errors";
import { readPosition as readFromDevice } from "./location";
import { strings } from "./strings";
import { createSubmit } from "./submission";
import type { ReadPosition, VisitCreated } from "./types";
import { useMateName } from "./useMateName";
import { useSpot, type SpotLoad } from "./useSpot";
import { VerifyDone } from "./VerifyDone";
import { VerifyForm, type VerifyFormProps } from "./VerifyForm";

export interface VisitVerifyScreenProps {
  api?: VisitVerifyApi;
  pickPhoto?: PickPhoto;
  readPosition?: ReadPosition;
  matchId: number;
  spotId: number;
  /** 뒤로 가기, "地図で場所を見る", 인증 완료 뒤 "地図に戻る"에 쓴다. */
  onBack: () => void;
  /** 인증으로 채팅을 열 수 있게 됐을 때의 "チャットを開く" */
  onOpenChat?: () => void;
}

export function VisitVerifyScreen({
  api = visitVerifyApi,
  pickPhoto = pickFromDevice,
  readPosition = readFromDevice,
  matchId,
  spotId,
  onBack,
  onOpenChat,
}: VisitVerifyScreenProps): ReactElement {
  const load = useSpot(api, matchId, spotId);
  const mate = useMateName(api, matchId);
  const [result, setResult] = useState<VisitCreated | null>(null);
  // 올린 사진을 기억해야 해서 화면이 살아 있는 동안 하나만 만든다.
  // 매칭이나 스팟이 바뀌면 부르는 쪽이 key로 다시 만든다.
  const [submit] = useState(() => createSubmit(api, matchId, spotId));

  // 완료 화면에는 상단바가 없다.
  if (result)
    return (
      <Screen>
        <VerifyDone
          progress={result.progress}
          mate={mate}
          onBack={onBack}
          onOpenChat={onOpenChat}
        />
      </Screen>
    );
  return (
    <ComposeScreen onBack={onBack}>
      <SpotBody
        load={load}
        form={{
          pickPhoto,
          readPosition,
          submit,
          draftKey: `${matchId}-${spotId}`,
          onVerified: setResult,
          onViewMap: onBack,
        }}
      />
    </ComposeScreen>
  );
}

interface ComposeScreenProps {
  onBack: () => void;
  children: ReactNode;
}

function ComposeScreen({ onBack, children }: ComposeScreenProps): ReactElement {
  return (
    <KeyboardAvoidingView
      // 후기 입력창이 키보드에 가리지 않게 한다.
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.flex}
    >
      <Screen contentStyle={styles.content}>
        <AppBar
          title={strings.title}
          language="ja"
          backLabel={strings.back}
          onBack={onBack}
        />
        {children}
      </Screen>
    </KeyboardAvoidingView>
  );
}

interface SpotBodyProps {
  load: SpotLoad;
  form: Omit<VerifyFormProps, "spot">;
}

function SpotBody({ load, form }: SpotBodyProps): ReactElement {
  const { state, retry } = load;
  if (state.status === "loading")
    return (
      <ActivityIndicator
        accessibilityLabel={strings.loading}
        color={theme.color.brandDeep}
      />
    );
  if (state.status === "error")
    return (
      <View style={styles.stack}>
        <ErrorNotice language="ja">
          {errorText(state.error, strings.errorLoad)}
        </ErrorNotice>
        <Button label={strings.retry} language="ja" secondary onPress={retry} />
      </View>
    );
  const { spot } = state;
  if (spot === null)
    return <Notice language="ja">{strings.spotMissing}</Notice>;
  return (
    <View style={styles.flex}>
      <View style={styles.heading}>
        {/* 스팟 이름은 서버가 한국어로 내려준다. */}
        <Label language="ko" weight="bold">
          {spot.name}
        </Label>
        <Label language="ja" variant="caption" tone="alt">
          {strings.subtitle}
        </Label>
      </View>
      {spot.visited ? (
        <Notice language="ja">{strings.alreadyVisited}</Notice>
      ) : (
        <VerifyForm {...form} spot={spot} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { paddingTop: theme.space.xs, gap: theme.space.sm },
  stack: { gap: theme.space.md },
  heading: { marginBottom: theme.space.md },
});
