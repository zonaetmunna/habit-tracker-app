import * as ImagePicker from 'expo-image-picker';

import type { AvatarFile } from './auth-utils';

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

/** Lets the user pick and crop a square photo. Resolves null when they cancel. */
export async function pickAvatar(): Promise<AvatarFile | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });
  if (result.canceled || !result.assets[0]) return null;

  const asset = result.assets[0];
  const contentType = asset.mimeType && EXTENSIONS[asset.mimeType] ? asset.mimeType : 'image/jpeg';
  const data = await (await fetch(asset.uri)).arrayBuffer();
  if (data.byteLength > MAX_AVATAR_BYTES) {
    throw new Error('That photo is larger than 2 MB. Pick a smaller one.');
  }
  return { data, contentType, extension: EXTENSIONS[contentType] };
}
