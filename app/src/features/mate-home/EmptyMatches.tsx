// M-20에서 매칭이 없을 때: 기다리면 되는지, 지도를 마저 만들어야 하는지 알려 준다.
import type { ReactElement } from "react";
import { StyleSheet, Text, View } from "react-native";
import { SvgXml } from "react-native-svg";
import { theme } from "../../theme";
import { Button, Card, Label, useFontFamily } from "../../ui";
import { PIN_ART } from "../visit-verify/art";
import { WORLD_MAP_ART } from "./HomeArt";
import { HomeDraftCard } from "./HomeDraftCard";
import { keepWords } from "./HomeText";
import { strings } from "./strings";
import type { MyMap } from "./types";

const ART_SIZE = 72;

/** 노출 중인 지도가 있고 매칭만 없을 때 */
export function WaitingForMatch({
  onOpenMyMaps,
}: {
  onOpenMyMaps: () => void;
}): ReactElement {
  return (
    <EmptyCard
      art={PIN_ART}
      title={strings.waitingTitle}
      // 문장이 끝나는 곳에서 줄을 바꾼다.
      body={strings.waitingBody.replace(". ", ".\n")}
      action={strings.openMyMaps}
      onPress={onOpenMyMaps}
    />
  );
}

export interface UnpublishedMapProps {
  /** 노출에 가장 가까운 지도. 만든 지도가 없으면 null */
  map: MyMap | null;
  onOpenMap: (mapId: number) => void;
  onPickPreviews: (mapId: number) => void;
  onCreateMap: () => void;
}

/** 여행자에게 보이는 지도가 없을 때 */
export function UnpublishedMap({
  map,
  onOpenMap,
  onPickPreviews,
  onCreateMap,
}: UnpublishedMapProps): ReactElement {
  return (
    <>
      {map && (
        <HomeDraftCard
          map={map}
          onOpenSpots={() => onOpenMap(map.mapId)}
          onPickPreviews={() => onPickPreviews(map.mapId)}
        />
      )}
      <EmptyCard
        art={WORLD_MAP_ART}
        title={strings.unpublishedTitle}
        body={strings.unpublishedBody}
        action={map ? strings.continueMap : strings.createMap}
        onPress={map ? () => onOpenMap(map.mapId) : onCreateMap}
      />
    </>
  );
}

interface EmptyCardProps {
  art: string;
  title: string;
  body: string;
  action: string;
  onPress: () => void;
}

function EmptyCard({
  art,
  title,
  body,
  action,
  onPress,
}: EmptyCardProps): ReactElement {
  const fontFamily = useFontFamily("regular", "ko");
  return (
    <Card>
      <View style={styles.art}>
        <SvgXml xml={art} width={ART_SIZE} height={ART_SIZE} />
      </View>
      <Label center variant="body1" weight="bold" language="ko">
        {title}
      </Label>
      <Text
        lineBreakStrategyIOS="hangul-word"
        style={[styles.body, keepWords, { fontFamily }]}
      >
        {body}
      </Text>
      <Button label={action} language="ko" secondary onPress={onPress} />
    </Card>
  );
}

const styles = StyleSheet.create({
  art: {
    alignItems: "center",
    marginTop: theme.space.xs,
    marginBottom: theme.space.md,
  },
  body: {
    marginTop: theme.space.sm,
    marginBottom: theme.space.lg,
    textAlign: "center",
    fontSize: theme.typography.label.fontSize,
    lineHeight: theme.typography.label.lineHeight,
    color: theme.color.labelDesc,
  },
});
