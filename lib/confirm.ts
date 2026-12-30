import { Alert } from 'react-native';

// A yes/no question before something consequential. React Native Web has no multi-button
// Alert, so the browser's own confirm dialog is used there.
export function confirmAction(
  title: string,
  message: string,
  confirmLabel: string
): Promise<boolean> {
  if (process.env.EXPO_OS === 'web') {
    return Promise.resolve(
      typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)
    );
  }
  return new Promise((resolve) => {
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(false) },
      { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
    ]);
  });
}
