import { Pressable, View } from 'react-native';

import { AppText } from '~/components/ui/app-text';
import { Avatar } from '~/components/ui/avatar';
import { Icon } from '~/components/ui/icon';
import { ProgressBar } from '~/components/ui/progress-bar';
import { Stat } from '~/components/ui/stat';
import { compactNumber, levelProgress } from '~/lib/levels';
import type { Profile } from '~/lib/types';
import { radius, shadows, spacing, useColors } from '~/theme';

type LevelCardProps = {
  profile: Profile;
  name: string;
  uploading: boolean;
  /** Leave out to show the avatar without the change-photo control. */
  onChangePhoto?: () => void;
};

export function LevelCard({ profile, name, uploading, onChangePhoto }: LevelCardProps) {
  const colors = useColors();
  const level = levelProgress(profile.xp);
  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        borderCurve: 'continuous',
        boxShadow: shadows.card,
        padding: spacing.md,
        gap: spacing.md,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
        {onChangePhoto ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            aria-busy={uploading}
            disabled={uploading}
            onPress={onChangePhoto}
            style={({ pressed }) => ({ opacity: pressed || uploading ? 0.6 : 1 })}>
            <Avatar name={name} url={profile.avatar_url} size={64} />
            <CameraBadge />
          </Pressable>
        ) : (
          <Avatar name={name} url={profile.avatar_url} size={64} />
        )}
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <AppText variant="title" numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="subhead" tone="tertiary" selectable numberOfLines={1}>
            @{profile.username}
          </AppText>
        </View>
      </View>
      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <AppText variant="headline">Level {level.level}</AppText>
          <AppText variant="subhead" tone="secondary" style={{ fontVariant: ['tabular-nums'] }}>
            {level.into} / {level.span} XP
          </AppText>
        </View>
        <ProgressBar value={level.ratio} height={10} />
        <AppText variant="subhead" tone="tertiary">
          {level.checkInsToNext} more check-in{level.checkInsToNext === 1 ? '' : 's'} to level{' '}
          {level.level + 1}
        </AppText>
      </View>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Stat label="Total XP" value={compactNumber(profile.xp)} icon="star" />
        <Stat
          label="Current streak"
          value={String(profile.current_streak)}
          icon="flame"
          iconColor={colors.streak}
        />
        <Stat label="Best streak" value={String(profile.longest_streak)} />
      </View>
    </View>
  );
}

function CameraBadge() {
  const colors = useColors();
  return (
    <View
      style={{
        position: 'absolute',
        right: -2,
        bottom: -2,
        width: 26,
        height: 26,
        borderRadius: radius.full,
        backgroundColor: colors.accent,
        borderWidth: 2,
        borderColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Icon name="camera" size={12} color={colors.onAccent} />
    </View>
  );
}
