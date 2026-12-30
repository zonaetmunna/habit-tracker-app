import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { icons, useColors, type IconName } from '~/theme';

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: '(today)', title: 'Today', icon: 'today' },
  { name: '(habits)', title: 'Habits', icon: 'habits' },
  { name: '(leaderboard)', title: 'Leaderboard', icon: 'leaderboard' },
  { name: '(profile)', title: 'Profile', icon: 'profile' },
];

// Web: a JS tab bar with icons (the native tab bar renders text-only tabs in the browser).
export function AppTabs() {
  const colors = useColors();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.separator },
      }}>
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }) => (
              <Ionicons name={icons[tab.icon].ion} color={color as string} size={size} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
