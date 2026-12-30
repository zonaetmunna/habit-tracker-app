import * as Haptics from 'expo-haptics';

// Light feedback on check-in. Browsers have no haptics, so web skips it.
export function tapFeedback(success = false) {
  if (process.env.EXPO_OS === 'web') return;
  const run = success
    ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
    : Haptics.selectionAsync();
  run.catch(() => {});
}
