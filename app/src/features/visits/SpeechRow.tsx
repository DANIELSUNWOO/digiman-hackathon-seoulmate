// 프로필 사진이 붙은 말풍선 한 줄. 방문 기록과 앨범이 함께 쓴다.
import type { ReactElement, ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { theme } from "../../theme";
import { Avatar } from "../avatar";

const AVATAR_SIZE = 28;

export interface SpeechRowProps {
  /** 내 글은 말풍선이 왼쪽, 사진이 오른쪽이다. */
  mine: boolean;
  avatarUrl: string | null;
  /** 글쓴이 이름. 사진 대신 읽어 준다. */
  avatarLabel?: string;
  color: string;
  children: ReactNode;
}

export function SpeechRow({
  mine,
  avatarUrl,
  avatarLabel,
  color,
  children,
}: SpeechRowProps): ReactElement {
  const avatar = (
    <Avatar url={avatarUrl} size={AVATAR_SIZE} label={avatarLabel} />
  );
  return (
    <View style={styles.row}>
      {!mine && avatar}
      <View
        style={[
          styles.bubble,
          mine ? styles.mine : styles.theirs,
          { backgroundColor: color },
        ]}
      >
        {children}
      </View>
      {mine && avatar}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", gap: theme.space.sm },
  bubble: {
    flex: 1,
    paddingHorizontal: theme.space.md,
    paddingTop: 9,
    paddingBottom: 10,
    borderRadius: theme.radius.cardSub,
  },
  mine: { borderTopRightRadius: theme.space.xs },
  theirs: { borderTopLeftRadius: theme.space.xs },
});
