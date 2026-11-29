import React, { useCallback, useEffect, useRef, useState } from "react";
import { Animated, Easing, Platform, StyleSheet, View } from "react-native";
import { useFocusEffect } from "expo-router";
import Svg, {
  Defs,
  LinearGradient,
  Rect,
  Stop,
  SvgXml,
} from "react-native-svg";
import { t01Illustration } from "../../t01Illustration.generated";
import { theme } from "../../theme";
import { useReducedMotion } from "../../ui";

const VIEWBOX_W = 360;
const VIEWBOX_H = 300;
const TRAIN_SVG_W = 96;
const TRAIN_SVG_H = 16;
const TRAIN_BRIDGE_Y = 228;
const STATIC_TRAIN_X = 120;
const INITIAL_START_X = 90;
const LOOP_START_X = -140;
const LOOP_END_X = 420;
const LOOP_DURATION_MS = 9000;
const INITIAL_DURATION_MS = Math.round(
  ((LOOP_END_X - INITIAL_START_X) / (LOOP_END_X - LOOP_START_X)) *
    LOOP_DURATION_MS,
);

const STATIC_TRAIN_GROUP =
  '<g><g transform="translate(0 228)"><rect x="0" y="-16" width="96" height="16" rx="6" fill="#FFFFFF"/><rect x="0" y="-5" width="96" height="3" fill="#FFD84D"/><rect x="8" y="-13" width="10" height="6" rx="1.5" fill="#CFE0FF"/><rect x="26" y="-13" width="10" height="6" rx="1.5" fill="#CFE0FF"/><rect x="44" y="-13" width="10" height="6" rx="1.5" fill="#CFE0FF"/><rect x="62" y="-13" width="10" height="6" rx="1.5" fill="#CFE0FF"/><rect x="80" y="-13" width="10" height="6" rx="1.5" fill="#CFE0FF"/></g></g>';

const BACKGROUND_XML = t01Illustration.includes(STATIC_TRAIN_GROUP)
  ? t01Illustration.replace(STATIC_TRAIN_GROUP, "")
  : t01Illustration;
const HAS_STRIPPED_TRAIN = BACKGROUND_XML !== t01Illustration;

export function computeCountryHeroMetrics(width: number, height: number) {
  const safeW = width > 0 ? width : VIEWBOX_W;
  const safeH = height > 0 ? height : 264;
  // Matches preserveAspectRatio="xMidYMax slice" in t01Illustration.generated.ts
  const scale = Math.max(safeW / VIEWBOX_W, safeH / VIEWBOX_H);
  const offsetX = (safeW - VIEWBOX_W * scale) / 2;
  const offsetY = safeH - VIEWBOX_H * scale;
  const trainTop = offsetY + (TRAIN_BRIDGE_Y - TRAIN_SVG_H) * scale;
  const trainWidth = TRAIN_SVG_W * scale;
  const trainHeight = TRAIN_SVG_H * scale;
  return { scale, offsetX, offsetY, trainTop, trainWidth, trainHeight };
}

export type CountryHeroIllustrationProps = {
  width: number;
  height: number;
};

export function CountryHeroIllustration({
  width,
  height,
}: CountryHeroIllustrationProps) {
  const reducedMotion = useReducedMotion(false);
  const [focused, setFocused] = useState(true);
  const trainX = useRef(new Animated.Value(STATIC_TRAIN_X)).current;
  const activeAnimation = useRef<Animated.CompositeAnimation | null>(null);

  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => {
        setFocused(false);
      };
    }, []),
  );

  useEffect(() => {
    activeAnimation.current?.stop();
    activeAnimation.current = null;

    if (!HAS_STRIPPED_TRAIN || reducedMotion || !focused) {
      trainX.setValue(STATIC_TRAIN_X);
      return () => {
        activeAnimation.current?.stop();
        activeAnimation.current = null;
      };
    }

    trainX.setValue(INITIAL_START_X);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(trainX, {
          toValue: LOOP_START_X,
          duration: 0,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(trainX, {
          toValue: LOOP_END_X,
          duration: LOOP_DURATION_MS,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== "web",
        }),
      ]),
    );
    const sequence = Animated.sequence([
      Animated.timing(trainX, {
        toValue: LOOP_END_X,
        duration: INITIAL_DURATION_MS,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== "web",
      }),
      loop,
    ]);
    activeAnimation.current = sequence;
    sequence.start();

    return () => {
      sequence.stop();
      loop.stop();
      if (activeAnimation.current === sequence) {
        activeAnimation.current = null;
      }
    };
  }, [focused, reducedMotion, trainX]);

  const metrics = computeCountryHeroMetrics(width, height);
  const translateX = trainX.interpolate({
    inputRange: [LOOP_START_X, LOOP_END_X],
    outputRange: [
      metrics.offsetX + LOOP_START_X * metrics.scale,
      metrics.offsetX + LOOP_END_X * metrics.scale,
    ],
  });

  return (
    <View style={[s.heroWrap, { height }]}>
      <SvgXml xml={BACKGROUND_XML} width="100%" height={height} />
      {HAS_STRIPPED_TRAIN ? (
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          testID="country-hero-train"
          style={{
            position: "absolute",
            left: 0,
            top: metrics.trainTop,
            width: metrics.trainWidth,
            height: metrics.trainHeight,
            transform: [{ translateX }],
          }}
        >
          <Svg
            width={metrics.trainWidth}
            height={metrics.trainHeight}
            viewBox="0 0 96 16"
          >
            <Rect x={0} y={0} width={96} height={16} rx={6} fill="#FFFFFF" />
            <Rect x={0} y={11} width={96} height={3} fill="#FFD84D" />
            <Rect x={8} y={3} width={10} height={6} rx={1.5} fill="#CFE0FF" />
            <Rect x={26} y={3} width={10} height={6} rx={1.5} fill="#CFE0FF" />
            <Rect x={44} y={3} width={10} height={6} rx={1.5} fill="#CFE0FF" />
            <Rect x={62} y={3} width={10} height={6} rx={1.5} fill="#CFE0FF" />
            <Rect x={80} y={3} width={10} height={6} rx={1.5} fill="#CFE0FF" />
          </Svg>
        </Animated.View>
      ) : null}
      <Svg
        pointerEvents="none"
        style={s.heroFade}
        width="100%"
        height={36}
        viewBox="0 0 100 36"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient id="t01HeroFade" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#CFE0FF" stopOpacity="0" />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100" height="36" fill="url(#t01HeroFade)" />
      </Svg>
    </View>
  );
}

const s = StyleSheet.create({
  heroWrap: {
    width: "100%",
    backgroundColor: theme.color.brandTint,
    overflow: "hidden",
    position: "relative",
  },
  heroFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
});
