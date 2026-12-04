import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { supabase } from '~/lib/supabase';

// Saves the Expo push token and the device time zone on the profile. The
// send-reminders edge function uses both to fire reminders at local time.
export async function registerPushToken(userId: string): Promise<void> {
  if (!Device.isDevice) return;

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  if (status !== 'granted') return;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });

  const { error } = await supabase
    .from('profiles')
    .update({
      expo_push_token: token,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
    .eq('id', userId);

  if (error) throw error;
}
