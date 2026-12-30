import {
  resetPassword,
  signIn,
  signOut,
  signUp,
  updatePassword,
  uploadAvatar,
} from '../auth-utils';
import { supabase } from '../supabase';

jest.mock('expo-linking', () => ({
  createURL: (path: string) => `habit-tracker://${path.replace(/^\//, '')}`,
}));

const bucket = { upload: jest.fn(), getPublicUrl: jest.fn() };
jest.mock('../supabase', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      resetPasswordForEmail: jest.fn(),
      updateUser: jest.fn(),
    },
    storage: { from: jest.fn(() => bucket) },
  },
}));

const auth = supabase.auth as unknown as Record<string, jest.Mock>;

beforeEach(() => jest.clearAllMocks());

describe('auth-utils', () => {
  it('signs up with the name and time zone in the metadata', async () => {
    auth.signUp.mockResolvedValue({ data: { user: { id: '1' }, session: null }, error: null });
    await expect(
      signUp('a@b.co', 'password123', { name: 'Nusrat Jahan', timezone: 'Asia/Dhaka' })
    ).resolves.toEqual({
      user: { id: '1' },
      session: null,
    });
    expect(auth.signUp).toHaveBeenCalledWith({
      email: 'a@b.co',
      password: 'password123',
      options: { data: { full_name: 'Nusrat Jahan', timezone: 'Asia/Dhaka' } },
    });
  });

  it('signs up without metadata when no name is given', async () => {
    auth.signUp.mockResolvedValue({ data: {}, error: null });
    await signUp('a@b.co', 'password123');
    expect(auth.signUp.mock.calls[0][0].options).toEqual({ data: undefined });
  });

  it('throws Supabase errors', async () => {
    auth.signInWithPassword.mockResolvedValue({
      data: null,
      error: new Error('Invalid login credentials'),
    });
    await expect(signIn('a@b.co', 'nope')).rejects.toThrow('Invalid login credentials');
    auth.signOut.mockResolvedValue({ error: new Error('offline') });
    await expect(signOut()).rejects.toThrow('offline');
    auth.updateUser.mockResolvedValue({ data: null, error: new Error('weak password') });
    await expect(updatePassword('x')).rejects.toThrow('weak password');
  });

  it('sends the reset link to the app deep link outside the browser', async () => {
    auth.resetPasswordForEmail.mockResolvedValue({ error: null });
    await resetPassword('demo@habits.test');
    expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('demo@habits.test', {
      redirectTo: 'habit-tracker://reset-password',
    });
  });

  it('uploads avatars into the user folder and returns the public URL', async () => {
    jest.spyOn(Date, 'now').mockReturnValue(1767100000000);
    bucket.upload.mockResolvedValue({ error: null });
    bucket.getPublicUrl.mockReturnValue({ data: { publicUrl: 'https://cdn/u1/avatar.jpg' } });
    const data = new ArrayBuffer(4);

    await expect(
      uploadAvatar('u1', { data, contentType: 'image/jpeg', extension: 'jpg' })
    ).resolves.toBe('https://cdn/u1/avatar.jpg');
    expect(supabase.storage.from).toHaveBeenCalledWith('user-avatars');
    expect(bucket.upload).toHaveBeenCalledWith('u1/avatar-1767100000000.jpg', data, {
      contentType: 'image/jpeg',
      cacheControl: '31536000',
    });
  });

  it('surfaces a refused upload', async () => {
    bucket.upload.mockResolvedValue({
      error: new Error('new row violates row-level security policy'),
    });
    await expect(
      uploadAvatar('u1', { data: new ArrayBuffer(1), contentType: 'image/png', extension: 'png' })
    ).rejects.toThrow('row-level security');
  });
});
