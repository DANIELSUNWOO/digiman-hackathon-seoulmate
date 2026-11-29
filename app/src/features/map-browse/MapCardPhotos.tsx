import React, { useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { ImageBroken, Images } from "phosphor-react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";

export type MapCardPhotosProps = {
  photos: readonly string[];
  areaName?: string | null;
  areaActive?: boolean;
  commonTasteCount?: number | null;
  selected?: boolean;
};

type PhotoTileProps = {
  uri: string;
  flex: number;
};

function PhotoTile({ uri, flex }: PhotoTileProps) {
  const cleanUri = uri.trim();
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const isFailed = !cleanUri || failedUri === cleanUri;

  return (
    <View style={[s.tile, { flex }]}>
      {isFailed ? (
        <View
          accessible
          accessibilityLabel="写真を読み込めませんでした"
          style={s.failedTile}
        >
          <ImageBroken size={22} color={theme.color.labelAssist} />
        </View>
      ) : (
        <Image
          source={{ uri: cleanUri }}
          style={s.image}
          resizeMode="cover"
          onError={() => setFailedUri(cleanUri)}
        />
      )}
    </View>
  );
}

export function MapCardPhotos({
  photos,
  areaName,
  areaActive = false,
  commonTasteCount,
  selected = false,
}: MapCardPhotosProps) {
  const semiboldFont = useFontFamily("semibold", "ja");
  const boldFont = useFontFamily("bold", "ja");
  const slots = photos.slice(0, 2);

  const showTaste = commonTasteCount != null && commonTasteCount > 0;
  return (
    <View style={s.container}>
      {slots.length === 0 ? (
        <View
          accessible
          accessibilityLabel="写真なし"
          style={s.emptyPlaceholder}
        >
          <Images size={24} color={theme.color.brandDis} />
        </View>
      ) : slots.length === 1 ? (
        <View style={s.grid}>
          <PhotoTile key={`0:${slots[0].trim()}`} uri={slots[0]} flex={1} />
        </View>
      ) : (
        <View style={s.grid}>
          <PhotoTile key={`0:${slots[0].trim()}`} uri={slots[0]} flex={2} />
          <PhotoTile key={`1:${slots[1].trim()}`} uri={slots[1]} flex={1} />
        </View>
      )}

      {(areaName || selected || showTaste) && (
        <View pointerEvents="none" style={s.overlayRow}>
          <View style={s.leftOverlay}>
            {areaName ? (
              <View
                style={[
                  s.areaBadge,
                  areaActive ? s.areaBadgeActive : s.areaBadgeDefault,
                ]}
              >
                <Text
                  numberOfLines={1}
                  style={[
                    s.areaBadgeText,
                    { fontFamily: semiboldFont },
                    areaActive ? s.areaBadgeTextActive : s.areaBadgeTextDefault,
                  ]}
                >
                  {areaName}
                </Text>
              </View>
            ) : null}
            {showTaste && (
              <View style={[s.areaBadge, s.areaBadgeDefault]}>
                <Text
                  numberOfLines={1}
                  style={[
                    s.areaBadgeText,
                    { fontFamily: semiboldFont, color: theme.color.brandDeep },
                  ]}
                >{`好み${commonTasteCount}つ一致`}</Text>
              </View>
            )}
          </View>
          {selected ? (
            <View style={s.selectedBadge}>
              <Text style={[s.selectedBadgeText, { fontFamily: boldFont }]}>
                選択済み
              </Text>
            </View>
          ) : null}
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: {
    height: 112,
    width: "100%",
    position: "relative",
    overflow: "hidden",
    backgroundColor: theme.color.brandTint,
  },
  grid: {
    flex: 1,
    flexDirection: "row",
    gap: 2,
  },
  tile: {
    height: "100%",
    overflow: "hidden",
    backgroundColor: theme.color.grey100,
  },
  image: {
    width: "100%",
    height: "100%",
  },
  emptyPlaceholder: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.color.brandTint,
  },
  failedTile: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: theme.color.grey100,
  },
  overlayRow: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  leftOverlay: {
    gap: 4,
    flexWrap: "wrap",
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  areaBadge: {
    borderRadius: theme.radius.xs,
    paddingHorizontal: 8,
    paddingVertical: 2,
    maxWidth: "100%",
  },
  areaBadgeDefault: {
    backgroundColor: "rgba(255,255,255,0.92)",
  },
  areaBadgeActive: {
    backgroundColor: theme.color.brandDeep,
  },
  areaBadgeText: {
    fontSize: 12,
    lineHeight: 18,
    includeFontPadding: false,
  },
  areaBadgeTextDefault: {
    color: theme.color.labelNormal,
  },
  areaBadgeTextActive: {
    color: theme.color.surface,
  },
  selectedBadge: {
    flexShrink: 0,
    borderRadius: theme.radius.xs,
    backgroundColor: "rgba(232,247,238,0.94)",
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  selectedBadgeText: {
    fontSize: 12,
    lineHeight: 18,
    color: theme.color.positive,
    includeFontPadding: false,
  },
});
