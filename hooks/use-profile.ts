import { useState } from 'react';

import { pickAvatar } from '~/lib/avatar-picker';
import { isDemoUser } from '~/lib/demo';
import { displayName } from '~/lib/leaderboard';
import { deviceTimeZone } from '~/lib/timezones';
import { hasErrors, validateFullName, validateUsername } from '~/lib/validation';
import { useUserStore } from '~/store/userStore';

type Notice = { ok: boolean; text: string } | null;

const errorText = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

// Profile edits. The shared demo account is read-only so it looks the same for every visitor.
export function useProfile() {
  const user = useUserStore((s) => s.user);
  const store = useUserStore.getState();
  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [errors, setErrors] = useState<{ fullName?: string; username?: string }>({});
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const readOnly = isDemoUser(user?.email);

  const dirty =
    !!user && (fullName.trim() !== (user.full_name ?? '') || username !== user.username);

  const saveNames = async () => {
    const found = { fullName: validateFullName(fullName), username: validateUsername(username) };
    setErrors(found);
    setNotice(null);
    if (hasErrors(found)) return;
    setSaving(true);
    try {
      await store.updateProfile({ full_name: fullName.trim(), username });
      setNotice({ ok: true, text: 'Profile saved.' });
    } catch (error) {
      setNotice({ ok: false, text: errorText(error, 'Could not save your profile.') });
    } finally {
      setSaving(false);
    }
  };

  const changePhoto = async () => {
    setNotice(null);
    try {
      const file = await pickAvatar();
      if (!file) return;
      setUploading(true);
      await store.changeAvatar(file);
      setNotice({ ok: true, text: 'Photo updated.' });
    } catch (error) {
      setNotice({ ok: false, text: errorText(error, 'Could not upload the photo.') });
    } finally {
      setUploading(false);
    }
  };

  const changeTimeZone = async (timezone: string) => {
    setNotice(null);
    try {
      await store.updateProfile({ timezone });
    } catch (error) {
      setNotice({ ok: false, text: errorText(error, 'Could not change the time zone.') });
    }
  };

  const device = deviceTimeZone();

  return {
    user,
    name: user ? displayName(user) : '',
    readOnly,
    fullName,
    setFullName,
    username,
    setUsername: (value: string) => setUsername(value.toLowerCase().replace(/\s/g, '')),
    errors,
    dirty,
    saving,
    saveNames,
    uploading,
    changePhoto,
    notice,
    deviceZone: device,
    changeTimeZone,
    changePassword: store.changePassword,
    signOut: () => store.logout().catch(() => {}),
  };
}
