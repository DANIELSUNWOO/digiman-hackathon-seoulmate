import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { CaretRight, MapTrifold, WarningCircle } from "phosphor-react-native";
import { CourseRoute } from "../../src/features/course-map/CourseRoute";
import { courseMapSlot } from "../../src/features/course-map/CourseMap";
import { useTravelerCourseSelection } from "../../src/features/course-map/useTravelerCourseSelection";
import { MyMapsScreen } from "../../src/features/mate-home";
import { LoadingSkeleton } from "../../src/loading";
import { useSession } from "../../src/session";
import { useRole } from "../../src/state";
import { theme } from "../../src/theme";
import {
  Button,
  Card,
  ErrorNotice,
  Label,
  Screen,
  useFontFamily,
} from "../../src/ui";

export default function Map() {
  const { role } = useRole();
  const { session } = useSession();
  const router = useRouter();
  const account = session?.user.id ?? null;
  const token = session?.access_token ?? null;
  const boldFont = useFontFamily("bold", "ja");
  const semiboldFont = useFontFamily("semibold", "ja");
  const regularFont = useFontFamily("regular", "ja");

  // Hooks stay unconditional before mate/traveler branching.
  const course = useTravelerCourseSelection({
    account,
    token,
    enabled: role === "traveler",
  });

  if (role === "mate")
    return (
      <MyMapsScreen
        onCreate={() => router.push("/maps/new")}
        onOpenMap={(mapId) => router.push(`/maps/${mapId}`)}
        onAddSpot={(mapId) => router.push(`/maps/${mapId}/spots/new`)}
        onPickPreviews={(mapId) => router.push(`/maps/${mapId}/previews`)}
        onOpenChats={(mapId) => router.push(`/chats?mapId=${mapId}`)}
      />
    );

  if (course.status === "loading") {
    return (
      <Screen backgroundColor={theme.color.pageG} contentStyle={s.tabContent}>
        <Text style={[s.tabTitle, { fontFamily: boldFont }]}>秘密の地図</Text>
        <LoadingSkeleton shape="preview" label="秘密の地図を読み込み中" />
      </Screen>
    );
  }

  if (course.status === "error") {
    return (
      <Screen backgroundColor={theme.color.pageG} contentStyle={s.tabContent}>
        <Text style={[s.tabTitle, { fontFamily: boldFont }]}>秘密の地図</Text>
        <Card style={s.centerCard}>
          <View style={s.errorCircle}>
            <WarningCircle size={26} color={theme.color.dangerInk} />
          </View>
          <ErrorNotice language="ja">
            秘密の地図を読み込めませんでした
          </ErrorNotice>
          <Button
            secondary
            size="small"
            language="ja"
            label="再試行"
            onPress={course.retry}
          />
        </Card>
      </Screen>
    );
  }

  if (course.status === "empty") {
    return (
      <Screen backgroundColor={theme.color.pageG} contentStyle={s.tabContent}>
        <Text style={[s.tabTitle, { fontFamily: boldFont }]}>秘密の地図</Text>
        <Card style={s.centerCard}>
          <View style={s.emptyCircle}>
            <MapTrifold size={28} color={theme.color.brandDeep} />
          </View>
          <Label variant="titleBig" center language="ja">
            選んだ秘密の地図がありません
          </Label>
          <Label variant="desc" tone="desc" center language="ja">
            公開スポットを見て、旅したい秘密の地図を選べます。
          </Label>
          <View style={s.fullBtn}>
            <Button
              language="ja"
              label="秘密の地図を選ぶ"
              onPress={() => router.push("/explore")}
            />
          </View>
        </Card>
      </Screen>
    );
  }

  if (course.needsSelection || course.selectedMatchId === null) {
    return (
      <Screen backgroundColor={theme.color.pageG} contentStyle={s.tabContent}>
        <Text style={[s.tabTitle, { fontFamily: boldFont }]}>
          選んだ秘密の地図
        </Text>
        <Text style={[s.pickDesc, { fontFamily: regularFont }]}>
          表示する秘密の地図を1つ選んでください。
        </Text>
        <View style={s.pickList}>
          {course.items.map((item) => (
            <Card
              key={item.matchId}
              style={s.pickCard}
              onPress={() => course.selectMatch(item.matchId)}
            >
              <View style={s.pickInfo}>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={[s.pickTitle, { fontFamily: boldFont }]}
                >
                  {item.title || "選択中の秘密の地図"}
                </Text>
                <Text
                  numberOfLines={1}
                  style={[s.pickMeta, { fontFamily: regularFont }]}
                >
                  {item.partner ? `${item.partner}さんの秘密の地図` : "進行中"}
                  {item.visited !== null && item.total !== null
                    ? ` (${item.visited} / ${item.total})`
                    : ""}
                </Text>
              </View>
              <CaretRight size={18} color={theme.color.labelAssist} />
            </Card>
          ))}
        </View>
      </Screen>
    );
  }

  if (course.items.length > 1) {
    return (
      <SafeAreaView style={s.multiRoot} edges={["top", "left", "right"]}>
        <View style={s.switcherBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={s.switcherRow}
          >
            {course.items.map((item) => {
              const selected = item.matchId === course.selectedMatchId;
              return (
                <Pressable
                  key={item.matchId}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                  onPress={() => course.selectMatch(item.matchId)}
                  style={[s.switchChip, selected && s.switchChipSelected]}
                >
                  <Text
                    numberOfLines={1}
                    style={[
                      s.switchChipText,
                      { fontFamily: selected ? semiboldFont : regularFont },
                      selected && s.switchChipTextSelected,
                    ]}
                  >
                    {item.title || `秘密の地図 #${item.matchId}`}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
        <View style={s.courseFlex}>
          <CourseRoute
            selectedMatchId={course.selectedMatchId}
            mapSlot={courseMapSlot}
            embedded
            safeAreaEdges={["bottom"]}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <CourseRoute
      selectedMatchId={course.selectedMatchId}
      mapSlot={courseMapSlot}
      embedded
    />
  );
}

const s = StyleSheet.create({
  tabContent: {
    backgroundColor: theme.color.pageG,
    gap: 12,
  },
  tabTitle: {
    fontSize: theme.typography.tabTitle.fontSize,
    lineHeight: theme.typography.tabTitle.lineHeight,
    letterSpacing: theme.typography.tabTitle.letterSpacing,
    color: theme.color.labelNormal,
    marginLeft: 4,
    marginBottom: 2,
  },
  centerCard: {
    padding: 24,
    borderRadius: theme.radius.card,
    alignItems: "center",
    gap: theme.space.md,
  },
  errorCircle: {
    width: 52,
    height: 52,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.dangerWeak,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCircle: {
    width: 56,
    height: 56,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.brandTint,
    alignItems: "center",
    justifyContent: "center",
  },
  fullBtn: {
    width: "100%",
    marginTop: theme.space.xs,
  },
  pickDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: theme.color.labelDesc,
    marginLeft: 4,
  },
  pickList: {
    gap: 10,
  },
  pickCard: {
    padding: 18,
    borderRadius: theme.radius.card,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  pickInfo: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  pickTitle: {
    fontSize: 16,
    lineHeight: 22,
    color: theme.color.labelNormal,
  },
  pickMeta: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelDesc,
  },
  multiRoot: {
    flex: 1,
    backgroundColor: theme.color.surface,
  },
  switcherBar: {
    paddingTop: 8,
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: theme.color.lineAlt,
  },
  switcherRow: {
    paddingHorizontal: theme.space.screen,
    gap: 8,
  },
  switchChip: {
    maxWidth: 200,
    height: 32,
    borderRadius: theme.radius.pill,
    backgroundColor: theme.color.grey100,
    paddingHorizontal: 12,
    justifyContent: "center",
  },
  switchChipSelected: {
    backgroundColor: theme.color.brandDeep,
  },
  switchChipText: {
    fontSize: 13,
    lineHeight: 18,
    color: theme.color.labelAlt,
  },
  switchChipTextSelected: {
    color: theme.color.surface,
  },
  courseFlex: {
    flex: 1,
  },
});
