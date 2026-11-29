import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { CheckCircle, ImageBroken, Images } from "phosphor-react-native";
import { theme } from "../../theme";
import { useFontFamily } from "../../ui";
import { type CompletionPhoto, visitDateLabel } from "./photoPreview";

export function CompletionPhotoStack({
  photos,
  loading = false,
  failed = false,
}: {
  photos: CompletionPhoto[];
  loading?: boolean;
  failed?: boolean;
}) {
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState<number | null>(null);
  const width = measured ?? Math.max(0, window.width - theme.space.screen * 2);
  const selected = photos.slice(-4);
  const scale = Math.min(1, width / 320);
  const cardWidth = width * 0.58;
  const regular = useFontFamily("regular", "ja");
  return (
    <View
      testID="completion-photo-stack"
      onLayout={(event) => setMeasured(event.nativeEvent.layout.width)}
      style={s.stack}
    >
      {loading ? (
        <View style={s.empty}>
          <ActivityIndicator color={theme.color.brand} />
          <Text style={[s.emptyText, { fontFamily: regular }]}>
            チェックインの写真を読み込み中
          </Text>
        </View>
      ) : selected.length === 0 ? (
        <View style={s.empty}>
          <Images size={44} color={theme.color.brandDis} />
          <Text style={[s.emptyText, { fontFamily: regular }]}>
            {failed
              ? "写真を読み込めませんでした"
              : "チェックインの写真はありません"}
          </Text>
        </View>
      ) : (
        selected.map((photo, index) => {
          const x =
            selected.length === 1 ? 0 : [-58, 52, -14, 30][index] * scale;
          const y = selected.length === 1 ? 18 : [14, 0, 40, 30][index] * scale;
          const rotation =
            selected.length === 1
              ? "-3deg"
              : ["-7deg", "5deg", "-3deg", "8deg"][index];
          return (
            <PhotoCard
              key={`${photo.visitId}:${photo.photoUrl}`}
              photo={photo}
              width={cardWidth}
              left={(width - cardWidth) / 2 + x}
              top={y}
              rotation={rotation}
              order={index + 1}
            />
          );
        })
      )}
    </View>
  );
}

function PhotoCard({
  photo,
  width,
  left,
  top,
  rotation,
  order,
}: {
  photo: CompletionPhoto;
  width: number;
  left: number;
  top: number;
  rotation: string;
  order: number;
}) {
  const [failed, setFailed] = useState(false);
  const medium = useFontFamily("medium", "ja");
  const bold = useFontFamily("bold", "ja");
  const date = visitDateLabel(photo.verifiedAt);
  return (
    <View
      testID={`completion-photo-${photo.visitId}`}
      style={[
        s.card,
        {
          width,
          left,
          top,
          zIndex: order,
          transform: [{ rotate: rotation as `${number}deg` }],
        },
      ]}
    >
      <View style={s.photoFrame}>
        {failed ? (
          <View
            accessible
            accessibilityLabel="写真を読み込めませんでした"
            style={s.empty}
          >
            <ImageBroken size={26} color={theme.color.labelAssist} />
          </View>
        ) : (
          <Image
            source={{ uri: photo.photoUrl }}
            style={s.photo}
            resizeMode="cover"
            onError={() => setFailed(true)}
          />
        )}
        {date ? (
          <View style={s.dateBadge}>
            <CheckCircle
              size={12}
              weight="fill"
              color={theme.color.brandDeep}
            />
            <Text style={[s.date, { fontFamily: bold }]}>{date}</Text>
          </View>
        ) : null}
      </View>
      <Text numberOfLines={1} style={[s.caption, { fontFamily: medium }]}>
        {photo.spotName}
      </Text>
    </View>
  );
}

const s = StyleSheet.create({
  stack: { height: 250, marginTop: 18, marginBottom: 8, position: "relative" },
  card: {
    position: "absolute",
    borderRadius: 16,
    padding: 8,
    paddingBottom: 12,
    backgroundColor: theme.color.surface,
    shadowColor: "#001B37",
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 20,
    elevation: 4,
  },
  photoFrame: {
    height: 120,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: theme.color.surface2,
  },
  photo: { width: "100%", height: "100%" },
  dateBadge: {
    position: "absolute",
    left: 6,
    top: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingLeft: 5,
    paddingRight: 7,
    paddingVertical: 1,
    borderRadius: 9,
    backgroundColor: theme.color.surface,
  },
  date: { fontSize: 12, lineHeight: 18, color: theme.color.brandDeep },
  caption: {
    marginTop: 6,
    marginHorizontal: 4,
    fontSize: 12,
    lineHeight: 18,
    color: theme.color.labelDesc,
  },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  emptyText: { fontSize: 13, lineHeight: 20, color: theme.color.labelDesc },
});
