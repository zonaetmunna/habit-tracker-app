import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';

import { isPushSupported } from './push-support';
import { supabase } from './supabase';

export const pushSupported = isPushSupported({
  os: process.env.EXPO_OS,
  isDevice: Device.isDevice,
  googleServicesFile: Constants.expoConfig?.android?.googleServicesFile,
});

// Saves the Expo push token and the device time zone on the profile. The
// send-reminders edge function uses both to fire reminders at local time.
export async function registerPushToken(userId: string): Promise<void> {
  if (!pushSupported) return;

  let { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') {
    ({ status } = await Notifications.requestPermissionsAsync());
  }
  if (status !== 'granted') return;

  if (process.env.EXPO_OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Habit reminders',
      importance: AndroidImportance.DEFAULT,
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
