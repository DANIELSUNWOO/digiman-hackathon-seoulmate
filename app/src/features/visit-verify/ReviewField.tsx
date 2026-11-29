import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Input, Label } from "../../ui";
import { strings } from "./strings";

// 서버 VisitService.VisitRequest의 제한
const REVIEW_MAX = 500;
// 글자 수는 한도에 가까워질 때만 보여 준다.
const REVIEW_COUNT_FROM = 400;
const REVIEW_HEIGHT = 112;
const REVIEW_LINE_HEIGHT = 27;

export interface ReviewFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export function ReviewField({
  value,
  onChange,
}: ReviewFieldProps): ReactElement {
  return (
    <View style={styles.field}>
      <Label language="ja" variant="label" tone="neutral">
        {strings.reviewLabel}
      </Label>
      <Input
        language="ja"
        value={value}
        onChangeText={onChange}
        multiline
        textAlignVertical="top"
        maxLength={REVIEW_MAX}
        placeholder={strings.reviewPlaceholder}
        accessibilityLabel={strings.reviewLabel}
        style={styles.input}
      />
      {value.length >= REVIEW_COUNT_FROM && (
        <Label language="ja" variant="caption" tone="desc">
          {`${value.length} / ${REVIEW_MAX}`}
        </Label>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: theme.space.sm, marginTop: theme.space.screen },
  input: {
    minHeight: REVIEW_HEIGHT - 3,
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.lg,
    lineHeight: REVIEW_LINE_HEIGHT,
  },
});
