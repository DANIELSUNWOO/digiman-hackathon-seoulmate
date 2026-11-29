// C-01 알림 목록. 홈에서는 NotificationBell로 들어온다.
import { Checks } from "phosphor-react-native";
import type { ReactElement } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { LoadingSkeleton } from "../../loading";
import { theme } from "../../theme";
import { AppBar, Button, Label, Screen } from "../../ui";
import { notificationsApi, type NotificationsApi } from "./api";
import { errorText } from "./errors";
import { mayHaveUnread } from "./model";
import { NotificationRow } from "./NotificationRow";
import { strings } from "./strings";
import type {
  NotificationItem,
  NotificationLang,
  NotificationPage,
} from "./types";
import {
  useNotificationFeed,
  type NotificationFeed,
} from "./useNotificationFeed";

export interface NotificationsScreenProps {
  api?: NotificationsApi;
  lang: NotificationLang;
  onOpen: (item: NotificationItem) => void;
  onBack: () => void;
}

interface FeedListProps {
  feed: NotificationFeed;
  page: NotificationPage;
  lang: NotificationLang;
  onOpen: (item: NotificationItem) => void;
}

export function NotificationsScreen({
  api = notificationsApi,
  lang,
  onOpen,
  onBack,
}: NotificationsScreenProps): ReactElement {
  const feed = useNotificationFeed(api);
  const { state } = feed;
  const text = strings[lang];
  const canReadAll = state.status === "ready" && mayHaveUnread(state.page);

  return (
    <Screen contentStyle={styles.content}>
      <AppBar
        title={text.title}
        language={lang}
        backLabel={text.back}
        onBack={onBack}
        right={
          canReadAll ? (
            <ReadAllButton
              label={text.readAll}
              disabled={feed.markingAll}
              onPress={feed.markAllRead}
            />
          ) : undefined
        }
      />
      {state.status === "loading" && (
        <LoadingSkeleton shape="rows" label={text.loading} />
      )}
      {state.status === "error" && (
        <View style={styles.status}>
          <Label center language={lang}>
            {errorText(state.error, text, text.errorLoad)}
          </Label>
          <Button
            label={text.retry}
            language={lang}
            secondary
            onPress={feed.retry}
          />
        </View>
      )}
      {state.status === "ready" && (
        <FeedList feed={feed} page={state.page} lang={lang} onOpen={onOpen} />
      )}
    </Screen>
  );
}

interface ReadAllButtonProps {
  label: string;
  disabled: boolean;
  onPress: () => void;
}

/** 디자인에는 없는 "모두 읽음". 목록 모양을 바꾸지 않게 상단바 오른쪽에 둔다. */
function ReadAllButton({
  label,
  disabled,
  onPress,
}: ReadAllButtonProps): ReactElement {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={styles.readAll}
    >
      <Checks
        size={theme.size.icon}
        color={disabled ? theme.color.labelDisable : theme.color.labelNormal}
      />
    </Pressable>
  );
}

function FeedList({ feed, page, lang, onOpen }: FeedListProps): ReactElement {
  const text = strings[lang];
  const open = (item: NotificationItem): void => {
    feed.markRead(item);
    onOpen(item);
  };
  return (
    <View>
      {feed.actionError !== null && (
        <Label center language={lang}>
          {errorText(feed.actionError, text, text.errorAction)}
        </Label>
      )}
      {page.items.length === 0 && (
        <Label center language={lang}>
          {text.empty}
        </Label>
      )}
      {page.items.map((item) => (
        <NotificationRow
          key={item.notificationId}
          item={item}
          lang={lang}
          onPress={open}
        />
      ))}
      {page.nextCursor !== null && (
        <View style={styles.more}>
          <Button
            label={feed.loadingMore ? text.loading : text.more}
            language={lang}
            secondary
            disabled={feed.loadingMore}
            onPress={feed.loadMore}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingTop: theme.space.xs, gap: theme.space.sm },
  status: { gap: theme.space.lg },
  readAll: {
    width: theme.size.touchMin,
    height: theme.size.touchMin,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  more: { marginTop: theme.space.lg },
});
