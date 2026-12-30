import { Stack } from 'expo-router';

import { stackOptions } from '~/components/navigation/stack-options';
import { useColors } from '~/theme';

export default function TodayLayout() {
  const colors = useColors();
  return (
    <Stack screenOptions={stackOptions(colors)}>
      <Stack.Screen name="index" options={{ title: 'Today' }} />
    </Stack>
  );
}
