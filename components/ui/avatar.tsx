import { Image } from 'expo-image';
import { View } from 'react-native';

import { AppText } from './app-text';

import { initials } from '~/lib/leaderboard';
import { radius, useColors } from '~/theme';

type AvatarProps = { name: string; url?: string | null; size?: number; highlighted?: boolean };

export function Avatar({ name, url, size = 40, highlighted }: AvatarProps) {
  const colors = useColors();
  const ring = highlighted ? { borderWidth: 2, borderColor: colors.accent } : null;
  if (url) {
    return (
      <Image
        source={{ uri: url }}
        accessibilityLabel={`${name}'s photo`}
        contentFit="cover"
        transition={150}
        style={[{ width: size, height: size, borderRadius: radius.full }, ring]}
      />
    );
  }
  return (
    <View
      accessibilityLabel={name}
      style={[
        {
          width: size,
          height: size,
          borderRadius: radius.full,
          backgroundColor: colors.accentSoft,
          alignItems: 'center',
          justifyContent: 'center',
        },
        ring,
      ]}>
      <AppText style={{ color: colors.accent, fontSize: size * 0.38, fontWeight: '700' }}>
        {initials(name)}
      </AppText>
    </View>
  );
}
