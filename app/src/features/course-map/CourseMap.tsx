import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import type { NaverMapViewRef } from "@mj-studio/react-native-naver-map";
import { theme } from "../../theme";
import { Button, Label } from "../../ui";
import type { CourseMapPoint } from "./model";
import type { CourseScreenProps } from "./CourseScreen";

type SDK = typeof import("@mj-studio/react-native-naver-map");
type Props = { points: CourseMapPoint[]; onPinPress: (id: number) => void };

class MapBoundary extends React.Component<
  React.PropsWithChildren<{ onError: () => void }>,
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function CourseMap({ points, onPinPress }: Props) {
  const [sdk, setSdk] = useState<SDK | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [initialized, setInitialized] = useState(false);
  const map = useRef<NaverMapViewRef>(null);
  const mounted = useRef(false);
  const viewGeneration = useRef(0);
  const failMap = () => {
    viewGeneration.current += 1;
    setInitialized(false);
    setError(true);
  };
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const latest = useRef({ points, onPinPress });
  latest.current = { points, onPinPress };
  const coordinates = JSON.stringify(
    points.map(({ spotId, lat, lng }) => [spotId, lat, lng]),
  );

  useEffect(() => {
    let active = true;
    let subscription: { remove: () => void } | undefined;
    let frame: number | undefined;
    setSdk(null);
    setInitialized(false);
    try {
      const module: SDK = require("@mj-studio/react-native-naver-map");
      subscription = module.addNaverMapAuthFailureListener(() => {
        if (active) failMap();
      });
      frame = requestAnimationFrame(() => {
        if (active) setSdk(module);
      });
    } catch {
      failMap();
    }
    return () => {
      active = false;
      if (frame !== undefined) cancelAnimationFrame(frame);
      subscription?.remove();
    };
  }, [attempt]);

  useEffect(() => {
    if (!initialized || !map.current || !points.length) return;
    const latitudes = points.map((point) => point.lat);
    const longitudes = points.map((point) => point.lng);
    const minLat = Math.min(...latitudes),
      maxLat = Math.max(...latitudes);
    const minLng = Math.min(...longitudes),
      maxLng = Math.max(...longitudes);
    if (minLat === maxLat && minLng === maxLng) {
      map.current.animateCameraTo({
        latitude: minLat,
        longitude: minLng,
        zoom: 15,
        duration: 0,
      });
    } else {
      const latPadding = Math.max((maxLat - minLat) * 0.2, 0.001);
      const lngPadding = Math.max((maxLng - minLng) * 0.2, 0.001);
      map.current.animateCameraWithTwoCoords({
        coord1: {
          latitude: Math.max(-90, minLat - latPadding),
          longitude: Math.max(-180, minLng - lngPadding),
        },
        coord2: {
          latitude: Math.min(90, maxLat + latPadding),
          longitude: Math.min(180, maxLng + lngPadding),
        },
        duration: 0,
      });
    }
    // visited updates should not reset the user's camera.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coordinates, initialized]);

  if (!points.length)
    return (
      <View style={styles.center}>
        <Label language="ja" center>
          スポットがありません
        </Label>
      </View>
    );
  if (error)
    return (
      <View style={styles.center}>
        <Label language="ja" center>
          秘密の地図を表示できませんでした。下の一覧からスポットを確認できます。
        </Label>
        <Button
          language="ja"
          secondary
          size="small"
          label="再試行"
          onPress={() => {
            viewGeneration.current += 1;
            setError(false);
            setAttempt((n) => n + 1);
          }}
        />
      </View>
    );
  if (!sdk)
    return (
      <View style={styles.center}>
        <Label language="ja" center>
          秘密の地図を準備中です
        </Label>
      </View>
    );
  const { NaverMapView, NaverMapMarkerOverlay } = sdk;
  const generation = viewGeneration.current;
  return (
    <MapBoundary key={attempt} onError={failMap}>
      <NaverMapView
        ref={map}
        style={styles.map}
        locale="ja"
        initialCamera={{
          latitude: points[0].lat,
          longitude: points[0].lng,
          zoom: 15,
        }}
        onInitialized={() => {
          if (mounted.current && viewGeneration.current === generation)
            setInitialized(true);
        }}
      >
        {points.map((point, index) => (
          <NaverMapMarkerOverlay
            key={point.spotId}
            latitude={point.lat}
            longitude={point.lng}
            tintColor={
              point.visited ? theme.color.grey500 : theme.color.brandDeep
            }
            caption={{ text: `${index + 1}${point.visited ? " ✓" : ""}` }}
            onTap={() => {
              const current = latest.current;
              if (
                mounted.current &&
                current.points.some(
                  (p) =>
                    p.spotId === point.spotId &&
                    p.lat === point.lat &&
                    p.lng === point.lng,
                )
              )
                current.onPinPress(point.spotId);
            }}
          />
        ))}
      </NaverMapView>
    </MapBoundary>
  );
}

export const courseMapSlot: NonNullable<CourseScreenProps["mapSlot"]> = (
  points,
  onPinPress,
) => <CourseMap points={points} onPinPress={onPinPress} />;
const styles = StyleSheet.create({
  map: { height: 184 },
  center: {
    minHeight: 184,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    gap: 8,
  },
});
