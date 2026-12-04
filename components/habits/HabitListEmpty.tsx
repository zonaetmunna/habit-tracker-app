import { View } from 'react-native';

import { Text } from '~/components/nativewindui/Text';

export function HabitListEmpty({ error }: { error: string | null }) {
  return (
    <View className="items-center gap-2 py-16">
      <Text variant="title3">{error ? 'Could not load habits' : 'Nothing scheduled today'}</Text>
      <Text color="tertiary" className="text-center">
        {error ?? 'Habits scheduled for today will show up here.'}
      </Text>
    </View>
  );
}
