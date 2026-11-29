// 메이트 댓글 말풍선. 메이트가 볼 때는 내 글이라 사진을 오른쪽에 둔다.
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { TranslatedText, type ViewerLang } from "../translation";
import {
  ReportButton,
  SpeechRow,
  type ReportTarget,
  type VisitComment,
} from "../visits";
import type { AlbumMember } from "./types";

export interface CommentBubbleProps {
  comment: VisitComment;
  lang: ViewerLang;
  isMine: boolean;
  /** 알 수 없는 사용자면 null */
  author: AlbumMember | null;
  onReport?: (target: ReportTarget) => void;
}

export function CommentBubble({
  comment,
  lang,
  isMine,
  author,
  onReport,
}: CommentBubbleProps): ReactElement {
  return (
    <View style={styles.comment}>
      <TranslatedText
        value={comment.content}
        viewerLang={lang}
        appearance="body"
        wrapText={(text) => (
          <SpeechRow
            mine={isMine}
            avatarUrl={author?.profileImageUrl ?? null}
            avatarLabel={author?.nickname}
            color={isMine ? theme.color.brandTint : theme.color.grey50}
          >
            {text}
          </SpeechRow>
        )}
      />
      {/* 댓글은 메이트가 쓰므로 여행자만 신고한다. */}
      <View style={styles.report}>
        <ReportButton
          compact
          target={{ targetType: "COMMENT", targetId: comment.commentId }}
          lang={lang}
          onReport={isMine ? undefined : onReport}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  comment: { marginTop: theme.space.md },
  report: { alignItems: "flex-end" },
});
