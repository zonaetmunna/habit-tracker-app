import * as Linking from 'expo-linking';

import { supabase } from './supabase';

export type SignUpProfile = { name?: string; timezone?: string };

// The handle_new_user trigger reads full_name and timezone from the user metadata.
export async function signUp(email: string, password: string, profile: SignUpProfile = {}) {
  const meta: Record<string, string> = {};
  if (profile.name) meta.full_name = profile.name;
  if (profile.timezone) meta.timezone = profile.timezone;
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: Object.keys(meta).length ? meta : undefined },
  });
  if (error) throw error;
  return data;
}

export async function signIn(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

/**
 * Where the reset email sends people: the same site on web, the app's deep link on a phone
 * (habit-tracker://reset-password in a build). Both must be in the Auth redirect URL allow list.
 */
export function resetRedirectUrl(): string {
  if (process.env.EXPO_OS === 'web' && typeof window !== 'undefined') {
    return `${window.location.origin}/reset-password`;
  }
  return Linking.createURL('/reset-password');
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: resetRedirectUrl(),
  });
  if (error) throw error;
}

export async function updatePassword(password: string) {
  const { data, error } = await supabase.auth.updateUser({ password });
  if (error) throw error;
  return data;
}

export type AvatarFile = { data: ArrayBuffer; contentType: string; extension: string };

/**
 * Uploads into the public user-avatars bucket. Storage policies only allow writes inside a
 * folder named after the user's id. Returns the public URL to save on the profile.
 */
export async function uploadAvatar(userId: string, file: AvatarFile): Promise<string> {
  const path = `${userId}/avatar-${Date.now()}.${file.extension}`;
  const bucket = supabase.storage.from('user-avatars');
  const { error } = await bucket.upload(path, file.data, {
    contentType: file.contentType,
    cacheControl: '31536000',
  });
  if (error) throw error;
  return bucket.getPublicUrl(path).data.publicUrl;
}
