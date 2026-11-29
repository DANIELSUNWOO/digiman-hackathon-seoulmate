// M-12a의 머리: 뒤로 버튼과 한 줄 검색창. 공용 Input에는 아이콘 자리와 이 높이가 없다.
import { CaretLeft, MagnifyingGlass } from "phosphor-react-native";
import { useState, type ReactElement } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
} from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { strings } from "./strings";

// 브라우저의 기본 포커스 테두리 대신 상자 테두리를 쓴다.
const webInputReset =
  Platform.OS === "web"
    ? ({ outlineStyle: "none" } as unknown as TextStyle)
    : null;

export interface SearchBarProps extends Pick<
  TextInputProps,
  "value" | "onChangeText" | "onSubmitEditing" | "maxLength"
> {
  onBack?: () => void;
}

export function SearchBar({ onBack, ...input }: SearchBarProps): ReactElement {
  const fontFamily = useFontFamily("medium", "ko");
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.header}>
      {onBack && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={strings.back}
          onPress={onBack}
          style={styles.back}
        >
          <CaretLeft size={theme.size.icon} color={theme.color.labelNormal} />
        </Pressable>
      )}
      <View style={[styles.box, focused && styles.focused]}>
        <MagnifyingGlass size={18} color={theme.color.labelNormal} />
        <TextInput
          {...input}
          accessibilityLabel={strings.inputLabel}
          placeholder={strings.placeholder}
          placeholderTextColor={theme.color.labelDesc}
          underlineColorAndroid="transparent"
          returnKeyType="search"
          autoCorrect={false}
          autoFocus
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[styles.input, webInputReset, { fontFamily }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.xs,
    minHeight: theme.size.appbar,
  },
  back: {
    width: theme.size.touchMin,
    height: theme.size.touchMin,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -theme.space.md,
  },
  box: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.sm,
    height: theme.size.touchMin,
    paddingHorizontal: theme.space.md,
    borderWidth: 1.5,
    borderColor: theme.color.inputBorder,
    borderRadius: theme.radius.input,
    backgroundColor: theme.color.fillG,
  },
  focused: {
    borderColor: theme.color.brand,
    backgroundColor: theme.color.surface,
  },
  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    padding: 0,
    fontSize: theme.typography.list.fontSize,
    color: theme.color.labelNormal,
    includeFontPadding: false,
  },
});
