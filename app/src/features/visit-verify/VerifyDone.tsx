// T-25 인증 완료.
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { theme } from "../../theme";
import { Button, Label, useFontFamily } from "../../ui";
import { DONE_ART } from "./art";
import { GoalBar } from "./GoalBar";
import { progressView } from "./progress";
import { strings } from "./strings";
import type { Progress } from "./types";

const ART = { width: 200, height: 166 };

export interface VerifyDoneProps {
  progress: Progress;
  /** 메이트 닉네임. 모르면 null */
  mate: string | null;
  onBack: () => void;
  /** 채팅을 열 수 있을 때 보이는 버튼 */
  onOpenChat?: () => void;
}

export function VerifyDone({
  progress,
  mate,
  onBack,
  onOpenChat,
}: VerifyDoneProps): ReactElement {
  const openChat =
    progressView(progress).remaining === 0 ? onOpenChat : undefined;
  return (
    <View style={styles.root}>
      <View style={styles.topGap} />
      <View style={styles.art}>
        <SvgXml xml={DONE_ART} {...ART} />
      </View>
      <View style={styles.text}>
        <Label language="ja" title center>
          {strings.doneTitle}
        </Label>
        <Label language="ja" variant="body1" tone="desc" center>
          {strings.doneBody(mate)}
        </Label>
      </View>
      <DoneProgress progress={progress} />
      <View style={styles.bottomGap} />
      <View style={styles.actions}>
        {openChat && (
          <Button label={strings.openChat} language="ja" onPress={openChat} />
        )}
        <Button
          label={strings.doneBack}
          language="ja"
          secondary={openChat !== undefined}
          onPress={onBack}
        />
      </View>
    </View>
  );
}

function DoneProgress({ progress }: { progress: Progress }): ReactElement {
  const bold = useFontFamily("bold", "ja");
  const { visited, total } = progress;
  const { chatAt, remaining } = progressView(progress);
  const title = strings.progress(visited, total);
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Label language="ja" variant="body1" weight="bold">
          {title}
        </Label>
        {remaining === 0 ? (
          <Text style={[styles.chatOk, { fontFamily: bold }]}>
            {strings.chatOk}
          </Text>
        ) : (
          remaining !== null && (
            <Label language="ja" variant="caption" tone="alt">
              {strings.doneRemaining(remaining)}
            </Label>
          )
        )}
      </View>
      <GoalBar
        size="large"
        label={title}
        value={visited}
        max={total}
        goalAt={chatAt}
        reached={remaining === 0}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topGap: { flex: 1.2, minHeight: theme.space.lg },
  bottomGap: { flex: 1, minHeight: theme.space.lg },
  art: { alignItems: "center", marginBottom: theme.space.sm },
  text: { gap: theme.space.sm, marginTop: theme.space.sm },
  card: {
    gap: theme.space.xs,
    marginTop: theme.space.screen,
    padding: theme.space.screen,
    borderRadius: theme.radius.cardSub,
    backgroundColor: theme.color.fillG,
  },
  header: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.space.sm,
  },
  chatOk: {
    fontSize: theme.typography.body1.fontSize,
    lineHeight: theme.typography.body1.lineHeight,
    color: theme.color.brandDeep,
  },
  actions: { gap: theme.space.sm },
});
