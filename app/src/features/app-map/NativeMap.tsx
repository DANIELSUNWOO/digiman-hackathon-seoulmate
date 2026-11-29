// 네이버 지도. 지도 라이브러리는 이 폴더에서만 불러온다.
import {
  NaverMapMarkerOverlay,
  NaverMapView,
} from "@mj-studio/react-native-naver-map";
import { useState, type ReactElement } from "react";
import { theme } from "../../theme";
import { StyleSheet, Text, View } from "react-native";
import { useAuthFailed } from "./authStatus";
import { MapMessage } from "./MapMessage";
import { PIN_ANCHOR, PIN_HEIGHT, PIN_WIDTH, pinImage } from "./pins";
import type { MapMarker, NativeMapProps } from "./types";
import { useCameraMoves } from "./useCameraMoves";
import { viewportFor } from "./viewport";

export function NativeMap({
  markers,
  center,
  language,
  myPosition,
  onMarkerPress,
  onMapPress,
}: NativeMapProps): ReactElement {
  const viewport = viewportFor(markers, center);
  // 처음 범위는 한 번만 넘기고, 바뀌면 카메라를 움직인다.
  const [first] = useState(viewport);
  const ref = useCameraMoves(viewport, myPosition);
  const failed = useAuthFailed();
  return (
    <>
      <NaverMapView
        ref={ref}
        style={StyleSheet.absoluteFill}
        initialCamera={first.camera}
        initialRegion={first.region}
        locale={language}
        // 끌어서 이동과 두 손가락 확대만 쓴다.
        isTiltGesturesEnabled={false}
        isRotateGesturesEnabled={false}
        isShowZoomControls={false}
        isShowCompass={false}
        isShowLocationButton={false}
        // 스크롤 화면과 시트 안에서 겹쳐 그려지지 않게 한다.
        isUseTextureViewAndroid
        locationOverlay={
          myPosition
            ? {
                isVisible: true,
                position: {
                  latitude: myPosition.lat,
                  longitude: myPosition.lng,
                },
              }
            : undefined
        }
        onTapMap={
          onMapPress &&
          (({ latitude, longitude }) =>
            onMapPress({ lat: latitude, lng: longitude }))
        }
      >
        {markers.map((marker) => (
          <Pin key={marker.id} marker={marker} onPress={onMarkerPress} />
        ))}
      </NaverMapView>
      {failed && <MapMessage language={language} text="failed" />}
    </>
  );
}

interface PinProps {
  marker: MapMarker;
  onPress?: (id: string) => void;
}

function Pin({ marker, onPress }: PinProps): ReactElement {
  if (marker.areaBadge) {
    const { count, selected } = marker.areaBadge;
    const width =
      24 +
      Array.from(marker.title).length * 13 +
      Math.max(16, String(count).length * 7 + 8);
    return (
      <NaverMapMarkerOverlay
        latitude={marker.lat}
        longitude={marker.lng}
        width={width}
        height={28}
        anchor={{ x: 0.5, y: 0.5 }}
        zIndex={selected ? 1 : 0}
        onTap={onPress && (() => onPress(marker.id))}
      >
        <View
          key={JSON.stringify([marker.title, count, selected])}
          collapsable={false}
          style={[
            badge.pill,
            {
              width,
              backgroundColor: selected
                ? theme.color.brandDeep
                : theme.color.surface,
            },
          ]}
        >
          <Text
            allowFontScaling={false}
            style={[
              badge.name,
              {
                color: selected ? theme.color.surface : theme.color.labelNormal,
              },
            ]}
          >
            {marker.title}
          </Text>
          <Text
            allowFontScaling={false}
            style={[
              badge.count,
              {
                backgroundColor: selected
                  ? theme.color.surface
                  : theme.color.brandTint,
              },
            ]}
          >
            {count}
          </Text>
        </View>
      </NaverMapMarkerOverlay>
    );
  }
  return (
    <NaverMapMarkerOverlay
      latitude={marker.lat}
      longitude={marker.lng}
      image={pinImage(marker)}
      width={PIN_WIDTH}
      height={PIN_HEIGHT}
      anchor={
        marker.horizontalAnchor == null
          ? PIN_ANCHOR
          : { ...PIN_ANCHOR, x: marker.horizontalAnchor }
      }
      onTap={onPress && (() => onPress(marker.id))}
    />
  );
}

const badge = StyleSheet.create({
  pill: {
    height: 28,
    borderRadius: 14,
    flexDirection: "row",
    gap: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  name: { fontSize: 12, fontWeight: "600", includeFontPadding: false },
  count: {
    minWidth: 16,
    height: 16,
    lineHeight: 16,
    textAlign: "center",
    borderRadius: 8,
    overflow: "hidden",
    paddingHorizontal: 4,
    color: theme.color.brandDeep,
    fontSize: 11,
    fontWeight: "700",
    includeFontPadding: false,
  },
});
