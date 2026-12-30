import { Stack } from 'expo-router';

import { stackOptions } from '~/components/navigation/stack-options';
import { useColors } from '~/theme';

export default function HabitsLayout() {
  const colors = useColors();
  return (
    <Stack screenOptions={stackOptions(colors)}>
      <Stack.Screen name="habits" options={{ title: 'Habits' }} />
    </Stack>
  );
}
