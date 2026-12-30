import { ActivityIndicator, View } from 'react-native';

import { useColors } from '~/theme';

export function Splash() {
  const colors = useColors();
  return (
    <View
      accessibilityLabel="Loading"
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.background,
      }}>
      <ActivityIndicator color={colors.accent} />
    </View>
  );
}
