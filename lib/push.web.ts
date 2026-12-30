// Browsers have no Expo push token, so the web build skips push entirely and
// never loads expo-notifications. Reminder times are still saved on habits.
export const pushSupported = false;

export async function registerPushToken(_userId: string): Promise<void> {}
