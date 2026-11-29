// 스팟 이름·소개·추천 이유 입력.
import type { ReactElement } from "react";
import { Input } from "../../ui";
import { FieldLabel } from "../mate-home";
import { NAME_MAX } from "../spot-location";
import { strings } from "./strings";
import { TEXT_MAX, type SpotFields } from "./useSpotFields";

const REVIEW_HEIGHT = 111;
// 추천 이유는 한 줄 칸 모양이지만 길면 여러 줄로 쓸 수 있다.
const REASON_LINES = 1;

export interface SpotTextFieldsProps {
  name: string;
  fields: SpotFields;
  editable: boolean;
  onRename: (name: string) => void;
}

export function SpotTextFields({
  name,
  fields,
  editable,
  onRename,
}: SpotTextFieldsProps): ReactElement {
  return (
    <>
      <Field
        label={strings.nameField}
        value={name}
        maxLength={NAME_MAX}
        editable={editable}
        onChangeText={onRename}
      />
      <Field
        label={strings.reviewField}
        placeholder={strings.reviewPlaceholder}
        value={fields.review}
        maxLength={TEXT_MAX}
        editable={editable}
        onChangeText={fields.setReview}
        multiline
        style={{ minHeight: REVIEW_HEIGHT }}
      />
      <Field
        label={strings.reasonField}
        placeholder={strings.reasonPlaceholder}
        value={fields.reason}
        maxLength={TEXT_MAX}
        editable={editable}
        onChangeText={fields.setReason}
        multiline
        numberOfLines={REASON_LINES}
      />
    </>
  );
}

interface FieldProps {
  label: string;
  value: string;
  maxLength: number;
  editable: boolean;
  placeholder?: string;
  multiline?: boolean;
  numberOfLines?: number;
  style?: { minHeight: number };
  onChangeText: (value: string) => void;
}

function Field({ label, ...props }: FieldProps): ReactElement {
  return (
    <>
      <FieldLabel>{label}</FieldLabel>
      <Input
        {...props}
        language="ko"
        accessibilityLabel={label}
        textAlignVertical={props.multiline ? "top" : "center"}
      />
    </>
  );
}
