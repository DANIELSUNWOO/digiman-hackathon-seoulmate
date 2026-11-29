// M-13 사진 칸의 조각: 고른 사진과 사진 추가 칸.
import { Image as ImageIcon, X } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { strings } from "./strings";
import { PHOTO_MAX } from "./useSpotFields";

const WIDE_HEIGHT = 140;

export interface AddPhotoTileProps {
  /** 사진이 없으면 화면 너비를 다 쓴다. */
  wide: boolean;
  disabled: boolean;
  onPress: () => void;
}

export function AddPhotoTile({
  wide,
  disabled,
  onPress,
}: AddPhotoTileProps): ReactElement {
  const fontFamily = useFontFamily("regular", "ko");
  const label = strings.addPhoto(PHOTO_MAX);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.add, wide ? styles.wide : styles.item]}
    >
      <ImageIcon size={28} color={theme.color.labelDesc} />
      {wide && <Text style={[styles.addText, { fontFamily }]}>{label}</Text>}
    </Pressable>
  );
}

export interface PhotoThumbnailProps {
  uri: string;
  order: number;
  disabled: boolean;
  onRemove: () => void;
}

export function PhotoThumbnail({
  uri,
  order,
  disabled,
  onRemove,
}: PhotoThumbnailProps): ReactElement {
  return (
    <View style={styles.item}>
      <Image
        source={{ uri }}
        accessibilityLabel={strings.photoLabel(order)}
        style={styles.image}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={strings.removePhoto(order)}
        disabled={disabled}
        onPress={onRemove}
        style={styles.remove}
      >
        <View style={styles.removeMark}>
          <X size={theme.size.iconInline} color={theme.color.surface} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  add: {
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space.md,
    borderRadius: theme.radius.cardSub,
    backgroundColor: theme.color.surface2,
  },
  wide: { height: WIDE_HEIGHT },
  addText: {
    fontSize: theme.typography.caption.fontSize,
    lineHeight: theme.typography.caption.lineHeight,
    color: theme.color.labelDesc,
  },
  // 세 칸을 나눠 쓴다. 한 장일 때도 같은 크기다.
  item: { width: "31%", aspectRatio: 1 },
  image: {
    width: "100%",
    height: "100%",
    borderRadius: theme.radius.sm,
    backgroundColor: theme.color.surface2,
  },
  remove: {
    position: "absolute",
    top: 0,
    right: 0,
    width: theme.size.touchMin,
    height: theme.size.touchMin,
    alignItems: "flex-end",
    padding: theme.space.xs,
  },
  removeMark: {
    padding: theme.space.xs,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.dim,
  },
});
