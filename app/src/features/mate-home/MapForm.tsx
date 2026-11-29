import { useState, type ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Button, ErrorNotice, Input, Label } from "../../ui";
import { errorMessage } from "./errors";
import { FieldLabel } from "./FieldLabel";
import { MAP_CAPTION_MAX, MAP_TITLE_MAX } from "./model";
import { PageFooter } from "./PageFooter";
import { strings } from "./strings";
import type { MapInput } from "./types";

// 새 지도 화면에는 글자 수가 없다. 상한이 가까울 때만 알려 준다.
const CAPTION_COUNT_FROM = MAP_CAPTION_MAX - 30;
const CAPTION_HEIGHT = 111;

/** create: M-11 문구, edit: 디자인에 없는 수정 화면의 문구 */
export type MapFormVariant = "create" | "edit";

export interface MapFormProps {
  variant: MapFormVariant;
  initial: MapInput;
  onSubmit: (input: MapInput) => Promise<void>;
}

interface MapFormState extends MapInput {
  setTitle: (title: string) => void;
  setCaption: (caption: string) => void;
  saving: boolean;
  error: string | null;
  save: () => Promise<void>;
}

function useMapForm({ initial, onSubmit }: MapFormProps): MapFormState {
  const [title, setTitle] = useState(initial.title);
  const [caption, setCaption] = useState(initial.caption);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (): Promise<void> => {
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ title: title.trim(), caption: caption.trim() });
    } catch (cause: unknown) {
      setError(errorMessage(cause, strings.errorAction));
      setSaving(false);
    }
  };

  return { title, setTitle, caption, setCaption, saving, error, save };
}

const COPY = {
  create: {
    captionField: strings.captionFieldNew,
    titlePlaceholder: strings.titlePlaceholderNew,
    captionPlaceholder: strings.captionPlaceholderNew,
    submit: strings.createAndAddSpots,
  },
  edit: {
    captionField: strings.captionField,
    titlePlaceholder: strings.titlePlaceholder,
    captionPlaceholder: strings.captionPlaceholder,
    submit: strings.save,
  },
} as const;

/** 이름만 필수다. 한 줄 소개는 비워 둘 수 있다. */
export function MapForm(props: MapFormProps): ReactElement {
  const form = useMapForm(props);
  const { title, caption, saving, error } = form;
  const copy = COPY[props.variant];
  const showCount =
    props.variant === "edit" || caption.length >= CAPTION_COUNT_FROM;
  return (
    <View style={styles.form}>
      <FieldLabel>{strings.titleField}</FieldLabel>
      <Input
        language="ko"
        accessibilityLabel={strings.titleField}
        placeholder={copy.titlePlaceholder}
        value={title}
        onChangeText={form.setTitle}
        maxLength={MAP_TITLE_MAX}
        editable={!saving}
      />
      <FieldLabel>{copy.captionField}</FieldLabel>
      <Input
        language="ko"
        accessibilityLabel={copy.captionField}
        placeholder={copy.captionPlaceholder}
        value={caption}
        onChangeText={form.setCaption}
        maxLength={MAP_CAPTION_MAX}
        editable={!saving}
        multiline
        textAlignVertical="top"
        style={{ minHeight: CAPTION_HEIGHT }}
      />
      {showCount && (
        <View style={styles.count}>
          <Label language="ko" variant="caption" tone="desc">
            {`${caption.length} / ${MAP_CAPTION_MAX}`}
          </Label>
        </View>
      )}
      <PageFooter>
        {error && <ErrorNotice language="ko">{error}</ErrorNotice>}
        <Button
          label={saving ? strings.saving : copy.submit}
          language="ko"
          disabled={saving || !title.trim()}
          onPress={() => void form.save()}
        />
      </PageFooter>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { flexGrow: 1 },
  count: { marginTop: theme.space.sm },
});
