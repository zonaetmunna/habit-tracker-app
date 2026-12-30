import { Pressable, View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { Avatar } from '~/components/ui/avatar';
import { Icon } from '~/components/ui/icon';
import { displayName, type RankedEntry } from '~/lib/leaderboard';
import { compactNumber } from '~/lib/levels';
import { radius, spacing, useColors } from '~/theme';

type LeaderboardRowProps = { entry: RankedEntry; onToggleFollow: () => void };

export function LeaderboardRow({ entry, onToggleFollow }: LeaderboardRowProps) {
  const colors = useColors();
  const name = displayName(entry);
  const podium = entry.rank <= 3;
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.s12,
        paddingVertical: spacing.s12,
        paddingHorizontal: spacing.md,
        backgroundColor: entry.isMe ? colors.accentSoft : 'transparent',
      }}>
      <AppText
        variant="headline"
        tone={podium ? 'accent' : 'tertiary'}
        style={{ width: 28, textAlign: 'center', fontVariant: ['tabular-nums'] }}>
        {entry.rank}
      </AppText>
      <Avatar name={name} url={entry.avatar_url} size={40} highlighted={entry.isMe} />
      <View style={{ flex: 1, gap: spacing.xxs }}>
        <AppText variant="headline" numberOfLines={1}>
          {name}
          {entry.isMe ? (
            <AppText variant="callout" tone="accent">
              {'  You'}
            </AppText>
          ) : null}
        </AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.s12 }}>
          <AppText variant="subhead" tone="tertiary" numberOfLines={1}>
            Lv {entry.level} · {compactNumber(entry.xp)} XP
          </AppText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xxs }}>
            <Icon
              name="flame"
              size={12}
              color={entry.current_streak > 0 ? colors.streak : colors.textTertiary}
            />
            <AppText variant="subhead" tone="tertiary" style={{ fontVariant: ['tabular-nums'] }}>
              {entry.current_streak}
            </AppText>
          </View>
        </View>
      </View>
      {entry.isMe ? null : (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={entry.isFollowing ? `Unfollow ${name}` : `Follow ${name}`}
          aria-selected={entry.isFollowing}
          hitSlop={6}
          onPress={onToggleFollow}
          style={({ pressed }) => ({
            width: 40,
            height: 40,
            borderRadius: radius.full,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: entry.isFollowing ? colors.accentSoft : colors.surfaceMuted,
            opacity: pressed ? 0.7 : 1,
          })}>
          <Icon
            name={entry.isFollowing ? 'following' : 'follow'}
            size={18}
            color={entry.isFollowing ? colors.accent : colors.textSecondary}
          />
        </Pressable>
      )}
    </View>
  );
}
