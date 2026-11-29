// T-23 사진 상자의 세 가지 모양: 빈 상자, 고른 사진, 가져올 곳 고르기.
import { Camera } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Image, Pressable, StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Button, Label } from "../../ui";
import type { PhotoSource } from "../photo-upload";
import { strings } from "./strings";

const BOX_HEIGHT = 150;
const CAMERA_SIZE = 28;

export interface PhotoEmptyProps {
  preparing: boolean;
  onPress: () => void;
}

export function PhotoEmpty({
  preparing,
  onPress,
}: PhotoEmptyProps): ReactElement {
  const label = preparing ? strings.photoPreparing : strings.addPhoto;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={preparing}
      onPress={onPress}
      style={[styles.box, styles.center]}
    >
      <Camera size={CAMERA_SIZE} color={theme.color.labelDesc} />
      <Label language="ja" variant="caption" tone="desc">
        {label}
      </Label>
    </Pressable>
  );
}

export interface PhotoPreviewProps {
  uri: string;
  onPress: () => void;
}

export function PhotoPreview({
  uri,
  onPress,
}: PhotoPreviewProps): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={strings.changePhoto}
      onPress={onPress}
      style={styles.box}
    >
      <Image
        source={{ uri }}
        accessibilityLabel={strings.photoSelected}
        style={styles.image}
      />
      <View style={styles.caption}>
        <Camera
          size={theme.typography.label.fontSize}
          color={theme.color.labelNormal}
        />
        <Label language="ja" variant="status">
          {strings.changePhoto}
        </Label>
      </View>
    </Pressable>
  );
}

export interface PhotoChoicesProps {
  onPick: (source: PhotoSource) => void;
  onClose: () => void;
}

export function PhotoChoices({
  onPick,
  onClose,
}: PhotoChoicesProps): ReactElement {
  return (
    <View style={[styles.box, styles.center, styles.choices]}>
      {/* 버튼 밖을 누르면 그대로 닫는다. */}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={strings.closeChoices}
        onPress={onClose}
        style={StyleSheet.absoluteFill}
      />
      <Button
        label={strings.takePhoto}
        language="ja"
        size="pair"
        secondary
        tone="weak"
        onPress={() => onPick("camera")}
      />
      <Button
        label={strings.choosePhoto}
        language="ja"
        size="pair"
        secondary
        tone="weak"
        onPress={() => onPick("library")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: BOX_HEIGHT,
    overflow: "hidden",
    borderRadius: theme.radius.cardSub,
    backgroundColor: theme.color.surface2,
  },
  center: {
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space.sm,
  },
  choices: { alignItems: "stretch", paddingHorizontal: theme.space.xxl },
  image: { width: "100%", height: "100%" },
  caption: {
    position: "absolute",
    left: theme.space.sm,
    bottom: theme.space.sm,
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.xs,
    paddingHorizontal: theme.space.sm,
    paddingVertical: theme.space.xs,
    borderRadius: theme.radius.xs,
    backgroundColor: theme.color.surface,
  },
});
