import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import type { ReactElement } from "react";
import { ReportEntry } from "../../../src/features/report-entry";
import { parseMatchId, VisitListScreen } from "../../../src/features/visits";
import { useSession } from "../../../src/session";
import { nextStep } from "../../../src/users";

// 탭 바깥 경로라 탭과 같은 로그인·가입·온보딩 확인을 여기서 한다. 여행자·메이트 모두 쓴다.
export default function Visits(): ReactElement | null {
  const router = useRouter();
  const matchId = parseMatchId(useLocalSearchParams().matchId);
  const { session, ready, load, busy } = useSession();
  if (!ready) return null;
  if (!session) return <Redirect href="/auth" />;
  if (busy || load.kind === "loading") return null;
  if (load.kind !== "ready") return <Redirect href="/account" />;
  // 여행 종료일이 지난 여행자는 "trip" 단계가 다시 남는다. 끝난 여행의 화면은 막지 않는다.
  const step = nextStep(load.me);
  if (step && step !== "trip") return <Redirect href="/account" />;
  if (matchId === null) return <Redirect href="/(tabs)" />;

  return (
    <ReportEntry
      // 다른 매칭으로 바뀌면 이전 목록과 신고 대상을 남기지 않는다.
      key={matchId}
      matchId={matchId}
      accountId={session.user.id}
      token={session.access_token}
      lang={load.me.language}
      onBlocked={() => router.replace("/(tabs)")}
      // 메이트의 여행자 상세(M-22)를 겸하는 화면이라 여기서도 매칭을 끊는다.
      onMatchLeft={
        load.me.role === "MATE" ? () => router.dismissTo("/(tabs)") : undefined
      }
    >
      {(onReport, onMenu) => (
        <VisitListScreen
          matchId={matchId}
          lang={load.me.language}
          canWrite={load.me.role === "MATE"}
          myPhotoUrl={load.me.profileImageUrl}
          onBack={() =>
            router.canGoBack() ? router.back() : router.replace("/(tabs)")
          }
          onReport={onReport}
          onMenu={onMenu}
        />
      )}
    </ReportEntry>
  );
}
