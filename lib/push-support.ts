/**
 * Push reminders need the phone app on a real device. Android push goes through
 * Firebase Cloud Messaging, so an Android build only gets push once app.json points
 * android.googleServicesFile at a google-services.json.
 */
export function isPushSupported(options: {
  os: string | undefined;
  isDevice: boolean;
  googleServicesFile?: string;
}): boolean {
  if (options.os === 'web' || !options.isDevice) return false;
  return options.os !== 'android' || Boolean(options.googleServicesFile);
}
