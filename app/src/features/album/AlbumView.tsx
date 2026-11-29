// T-31 / M-40 앨범 본문.
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { AppBar, Button, Label, Screen, ScreenFooter } from "../../ui";
import type { ViewerLang } from "../translation";
import type { ReportTarget } from "../visits";
import { AlbumCarousel } from "./AlbumCarousel";
import {
  albumHeading,
  albumPages,
  tripDays,
  tripPeriod,
  type AlbumPage,
} from "./albumModel";
import { strings } from "./strings";
import { SummaryCard } from "./SummaryCard";
import { TripStats } from "./TripStats";
import type { Album, TripRange } from "./types";
import { VisitAlbumCard } from "./VisitAlbumCard";

export interface AlbumViewProps {
  album: Album;
  trip: TripRange | null;
  japaneseTitle?: string | null;
  lang: ViewerLang;
  isMate: boolean;
  onBack: () => void;
  onHome: () => void;
  onOpenVisits: () => void;
  onReport?: (target: ReportTarget) => void;
}

export function AlbumView({
  album,
  trip,
  japaneseTitle,
  lang,
  isMate,
  onBack,
  onHome,
  onOpenVisits,
  onReport,
}: AlbumViewProps): ReactElement {
  const text = strings[lang];
  return (
    <Screen contentStyle={styles.content}>
      <AlbumHeader
        album={album}
        japaneseTitle={japaneseTitle}
        trip={trip}
        lang={lang}
        isMate={isMate}
        onBack={onBack}
      />
      <AlbumCarousel
        pages={albumPages(album.items)}
        lang={lang}
        renderPage={(page, width) => (
          <PageCard
            page={page}
            width={width}
            lang={lang}
            isMate={isMate}
            album={album}
            trip={trip}
            onReport={onReport}
            onOpenVisits={onOpenVisits}
          />
        )}
      />
      <ScreenFooter>
        <Button label={text.home} language={lang} onPress={onHome} />
      </ScreenFooter>
    </Screen>
  );
}

type AlbumHeaderProps = Pick<
  AlbumViewProps,
  "album" | "trip" | "japaneseTitle" | "lang" | "isMate" | "onBack"
>;

/** 상단바, 여행 기간, 여행 숫자 */
function AlbumHeader({
  album,
  trip,
  japaneseTitle,
  lang,
  isMate,
  onBack,
}: AlbumHeaderProps): ReactElement {
  const period = trip && tripPeriod(trip);
  const days = trip && tripDays(trip);
  const heading = albumHeading(
    album,
    days,
    lang,
    isMate ? null : japaneseTitle,
  );
  return (
    <>
      <AppBar
        title={heading.title}
        language={heading.lang}
        backLabel={strings[lang].back}
        onBack={onBack}
      />
      {period && (
        <View style={styles.period}>
          <Label language={lang} variant="caption" tone="desc">
            {period}
          </Label>
        </View>
      )}
      <View style={styles.stats}>
        <TripStats
          lang={lang}
          days={days}
          spotCount={album.items.length}
          partner={isMate ? album.traveler : album.mate}
        />
      </View>
    </>
  );
}

interface PageCardProps extends Pick<
  AlbumViewProps,
  "album" | "trip" | "lang" | "isMate" | "onReport" | "onOpenVisits"
> {
  page: AlbumPage;
  width: number;
}

function PageCard({
  page,
  width,
  album,
  trip,
  lang,
  isMate,
  onReport,
  onOpenVisits,
}: PageCardProps): ReactElement {
  if (page.kind === "visit")
    return (
      <VisitAlbumCard
        visit={page.visit}
        lang={lang}
        isMate={isMate}
        mate={album.mate}
        onReport={onReport}
        style={{ width }}
      />
    );
  const partner = isMate ? album.traveler : album.mate;
  return (
    <SummaryCard
      lang={lang}
      period={trip && tripPeriod(trip)}
      partnerName={partner?.nickname ?? null}
      days={trip && tripDays(trip)}
      spotCount={album.items.length}
      onOpenVisits={onOpenVisits}
      style={{ width }}
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: theme.space.xs, gap: 0 },
  period: { marginTop: theme.space.sm },
  stats: { marginTop: theme.space.sm + 2, marginBottom: theme.space.screen },
});
