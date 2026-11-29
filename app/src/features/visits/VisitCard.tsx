import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Label } from "../../ui";
import { relativeTime } from "../notifications";
import { TranslatedText, type ViewerLang } from "../translation";
import { CommentForm } from "./CommentForm";
import { CommentList } from "./CommentList";
import { ReactionBar } from "./ReactionBar";
import { ReportButton, type ReportButtonProps } from "./ReportButton";
import type { VisitPartner, VisitRecord } from "./types";
import type { VisitActions } from "./useVisitActions";
import { VisitPhoto } from "./VisitPhoto";

const PHOTO_HEIGHT = 130;

export interface VisitCardProps {
  visit: VisitRecord;
  lang: ViewerLang;
  /** 리액션·댓글은 메이트만 남긴다. */
  canWrite: boolean;
  actions: VisitActions;
  /** MATCH-03의 상대. 아직 못 읽었으면 null */
  partner: VisitPartner | null;
  /** 메이트가 볼 때 내 댓글 옆에 두는 내 사진 */
  myPhotoUrl: string | null;
  onReport?: ReportButtonProps["onReport"];
}

export function VisitCard(props: VisitCardProps): ReactElement {
  const { visit, lang, canWrite, actions, partner, onReport } = props;
  return (
    // 안에 "원문 보기"와 버튼들이 있어 카드 자체는 누르는 요소가 아니어야 한다.
    <View style={styles.card}>
      {/* 신고는 상대가 쓴 것만: 방문 기록은 메이트가, 댓글은 여행자가 한다. */}
      <CardHeader
        visit={visit}
        lang={lang}
        onReport={canWrite ? onReport : undefined}
      />
      <VisitPhoto
        key={visit.photoUrl}
        visit={visit}
        lang={lang}
        height={PHOTO_HEIGHT}
        radius={theme.radius.buttonSmall}
      />
      <View style={styles.review}>
        <TranslatedText
          value={visit.review}
          viewerLang={lang}
          appearance="body"
        />
      </View>
      <ReactionBar
        reaction={visit.reaction}
        lang={lang}
        canReact={canWrite}
        onReact={(next) => actions.react(visit, next)}
        time={relativeTime(visit.verifiedAt, lang)}
        // 여행자에게 상대는 리액션을 남긴 메이트다.
        mateName={canWrite ? undefined : partner?.nickname}
      />
      <CardComments {...props} />
    </View>
  );
}

/** 메이트 댓글 목록과, 메이트에게는 댓글 입력 */
function CardComments({
  visit,
  lang,
  canWrite,
  actions,
  partner,
  myPhotoUrl,
  onReport,
}: VisitCardProps): ReactElement {
  // 여행자에게 상대는 댓글을 남긴 메이트다.
  const mate = canWrite ? null : partner;
  return (
    <>
      <CommentList
        comments={visit.comments}
        lang={lang}
        author={{
          mine: canWrite,
          photoUrl: canWrite ? myPhotoUrl : (mate?.profileImageUrl ?? null),
          nickname: mate?.nickname,
        }}
        onReport={canWrite ? undefined : onReport}
      />
      {canWrite && (
        <CommentForm
          lang={lang}
          onSubmit={(content) => actions.comment(visit.visitId, content)}
        />
      )}
    </>
  );
}

type CardHeaderProps = Pick<VisitCardProps, "visit" | "lang" | "onReport">;

function CardHeader({ visit, lang, onReport }: CardHeaderProps): ReactElement {
  return (
    <View style={styles.header}>
      <View style={styles.name}>
        <Label variant="label" weight="bold" language="ko">
          {visit.spot.name}
        </Label>
      </View>
      <ReportButton
        compact
        target={{ targetType: "VISIT", targetId: visit.visitId }}
        lang={lang}
        onReport={onReport}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: theme.space.screen,
    borderRadius: theme.radius.cardSub,
    backgroundColor: theme.color.fillG,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space.md,
    marginBottom: theme.space.sm,
  },
  name: { flex: 1 },
  review: { marginTop: theme.space.sm + 2 },
});
