import { NativeTabs } from 'expo-router/unstable-native-tabs';

import { icons, useColors } from '~/theme';

// Native tab bar: UITabBar (liquid glass on iOS 26) and Material 3 navigation on Android.
export function AppTabs() {
  const colors = useColors();
  return (
    <NativeTabs
      tintColor={colors.accent}
      minimizeBehavior="onScrollDown"
      // Android: label every tab, not only the selected one.
      labelVisibilityMode="labeled">
      <NativeTabs.Trigger name="(today)">
        <NativeTabs.Trigger.Icon sf={icons.today.sf} md={icons.today.md} />
        <NativeTabs.Trigger.Label>Today</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(habits)">
        <NativeTabs.Trigger.Icon sf={icons.habits.sf} md={icons.habits.md} />
        <NativeTabs.Trigger.Label>Habits</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(leaderboard)">
        <NativeTabs.Trigger.Icon sf={icons.leaderboard.sf} md={icons.leaderboard.md} />
        <NativeTabs.Trigger.Label>Leaderboard</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="(profile)">
        <NativeTabs.Trigger.Icon sf={icons.profile.sf} md={icons.profile.md} />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
