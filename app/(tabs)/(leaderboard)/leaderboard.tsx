import { FlatList, RefreshControl, View } from 'react-native';

import { LeaderboardRow } from '~/components/leaderboard/leaderboard-row';
import { AppText } from '~/components/ui/app-text';
import { ErrorState, LoadingState, MessageState } from '~/components/ui/screen-states';
import { Segmented } from '~/components/ui/segmented';
import { useLeaderboard } from '~/hooks/use-leaderboard';
import type { LeaderboardFilter } from '~/lib/leaderboard';
import { radius, spacing, useColors } from '~/theme';

const FILTERS: { value: LeaderboardFilter; label: string }[] = [
  { value: 'everyone', label: 'Everyone' },
  { value: 'following', label: 'Following' },
];

export default function LeaderboardScreen() {
  const colors = useColors();
  const board = useLeaderboard();

  const header = (
    <View style={{ gap: spacing.s12, paddingBottom: spacing.s12 }}>
      <Segmented options={FILTERS} value={board.filter} onChange={board.setFilter} />
      <AppText variant="subhead" tone="tertiary">
        {board.me
          ? `You are #${board.me.rank} with ${board.me.xp} XP. Every check-in is worth 10 XP.`
          : 'Ranked by XP. Every check-in is worth 10 XP.'}
      </AppText>
    </View>
  );

  const empty =
    board.status === 'idle' || board.status === 'loading' ? (
      <LoadingState />
    ) : board.status === 'error' ? (
      <ErrorState
        message={board.error ?? 'Could not load the leaderboard.'}
        onRetry={board.refresh}
      />
    ) : board.filter === 'following' ? (
      <MessageState
        icon="follow"
        title="Not following anyone yet"
        body="Follow people from the Everyone list to compare streaks with friends here."
        action={{ title: 'Show everyone', onPress: () => board.setFilter('everyone') }}
      />
    ) : (
      <MessageState icon="leaderboard" title="No one here yet" />
    );

  const rows =
    board.status === 'ready' && !(board.filter === 'following' && board.followingCount === 0);

  return (
    <FlatList
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xxl }}
      data={rows ? board.ranked : []}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      refreshControl={
        <RefreshControl
          refreshing={board.refreshing}
          onRefresh={board.refresh}
          tintColor={colors.accent}
        />
      }
      renderItem={({ item, index }) => (
        <View
          style={{
            backgroundColor: colors.surface,
            borderTopLeftRadius: index === 0 ? radius.lg : 0,
            borderTopRightRadius: index === 0 ? radius.lg : 0,
            borderBottomLeftRadius: index === board.ranked.length - 1 ? radius.lg : 0,
            borderBottomRightRadius: index === board.ranked.length - 1 ? radius.lg : 0,
            overflow: 'hidden',
          }}>
          <LeaderboardRow entry={item} onToggleFollow={() => board.toggleFollow(item.id)} />
        </View>
      )}
      ItemSeparatorComponent={() => (
        <View style={{ backgroundColor: colors.surface }}>
          <View
            style={{ height: 1, backgroundColor: colors.separator, marginLeft: 56 + spacing.md }}
          />
        </View>
      )}
    />
  );
}
