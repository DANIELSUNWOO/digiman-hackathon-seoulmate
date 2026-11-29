import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import type { ReactElement } from "react";
import { ReportEntry } from "../../../src/features/report-entry";
import { TravelerDetailScreen } from "../../../src/features/traveler-detail";
import { parseMatchId } from "../../../src/features/visits";
import { useSession } from "../../../src/session";
import { nextStep } from "../../../src/users";

// M-22. 탭 바깥 경로라 방문 기록과 같은 로그인·가입·온보딩 확인을 한다. 메이트만 쓴다.
export default function TravelerDetail(): ReactElement | null {
  const router = useRouter();
  const matchId = parseMatchId(useLocalSearchParams().matchId);
  const { session, ready, load, busy } = useSession();
  if (!ready) return null;
  if (!session) return <Redirect href="/auth" />;
  if (busy || load.kind === "loading") return null;
  if (load.kind !== "ready") return <Redirect href="/account" />;
  if (nextStep(load.me)) return <Redirect href="/account" />;
  if (matchId === null || load.me.role !== "MATE")
    return <Redirect href="/(tabs)" />;

  const home = (): void => router.dismissTo("/(tabs)");
  return (
    <ReportEntry
      key={`${session.user.id}:${matchId}`}
      matchId={matchId}
      accountId={session.user.id}
      token={session.access_token}
      lang={load.me.language}
      // 이 화면의 메뉴에는 차단이 없다.
      onBlocked={home}
      onMatchLeft={home}
    >
      {(_onReport, onMenu) => (
        <TravelerDetailScreen
          matchId={matchId}
          onBack={() => (router.canGoBack() ? router.back() : home())}
          onMenu={onMenu}
          onOpenVisits={() => router.push(`/matches/${matchId}/visits`)}
        />
      )}
    </ReportEntry>
  );
}
