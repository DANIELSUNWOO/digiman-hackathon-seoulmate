import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Label } from "../../ui";
import { relativeTime } from "../notifications";
import { TranslatedText, type ViewerLang } from "../translation";
import { ReportButton, type ReportButtonProps } from "./ReportButton";
import { SpeechRow } from "./SpeechRow";
import type { VisitComment } from "./types";

/** 댓글은 메이트가 쓴다. */
export interface CommentAuthor {
  /** 보는 사람이 글쓴이(메이트)면 true */
  mine: boolean;
  photoUrl: string | null;
  nickname?: string;
}

export interface CommentListProps {
  comments: VisitComment[];
  lang: ViewerLang;
  author: CommentAuthor;
  /** 댓글은 메이트가 쓰므로 여행자에게만 넘긴다. */
  onReport?: ReportButtonProps["onReport"];
}

export function CommentList({
  comments,
  lang,
  author,
  onReport,
}: CommentListProps): ReactElement | null {
  if (comments.length === 0) return null;
  return (
    <>
      {comments.map((comment) => (
        <View key={comment.commentId} style={styles.comment}>
          <TranslatedText
            value={comment.content}
            viewerLang={lang}
            appearance="body"
            wrapText={(text) => (
              <SpeechRow
                mine={author.mine}
                avatarUrl={author.photoUrl}
                avatarLabel={author.nickname}
                color={theme.color.surface2}
              >
                {text}
              </SpeechRow>
            )}
          />
          <View style={styles.meta}>
            <Label language={lang} variant="caption" tone="desc">
              {relativeTime(comment.createdAt, lang)}
            </Label>
            <ReportButton
              compact
              target={{ targetType: "COMMENT", targetId: comment.commentId }}
              lang={lang}
              onReport={onReport}
            />
          </View>
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  comment: { marginTop: theme.space.md },
  meta: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: theme.space.md,
    marginTop: theme.space.xs,
  },
});
