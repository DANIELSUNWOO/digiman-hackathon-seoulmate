import type { ReactElement } from "react";
import { Pressable, StyleSheet } from "react-native";
import { theme } from "../../theme";
import { Label } from "../../ui";
import type { ViewerLang } from "../translation";
import { strings } from "./strings";
import type { ReportTarget } from "./types";

export interface ReportButtonProps {
  target: ReportTarget;
  lang: ViewerLang;
  /** 없으면 버튼을 그리지 않는다. 실제 화면에서는 report-entry가 넘긴다. */
  onReport?: (target: ReportTarget) => void;
  /** 카드 줄 끝에 작게 둔다. 누르는 영역은 hitSlop으로 넓힌다. */
  compact?: boolean;
}

export function ReportButton({
  target,
  lang,
  onReport,
  compact = false,
}: ReportButtonProps): ReactElement | null {
  if (!onReport) return null;
  return (
    <Pressable
      accessibilityRole="button"
      hitSlop={compact ? theme.space.md : undefined}
      onPress={() => onReport(target)}
      style={compact ? null : styles.button}
    >
      <Label
        language={lang}
        variant={compact ? "caption" : undefined}
        tone={compact ? "desc" : undefined}
      >
        {strings[lang].report}
      </Label>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: theme.size.touchMin,
    alignSelf: "flex-end",
    justifyContent: "center",
  },
});
