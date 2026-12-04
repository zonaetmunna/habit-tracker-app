import { View } from 'react-native';

import { ProgressIndicator } from '~/components/nativewindui/ProgressIndicator';
import { Text } from '~/components/nativewindui/Text';

export function TodayProgress({ done, total }: { done: number; total: number }) {
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <View className="mb-4 gap-2">
      <Text variant="title1">Today</Text>
      <Text color="tertiary">
        {done} of {total} habits done
      </Text>
      <ProgressIndicator value={percent} />
    </View>
  );
}
