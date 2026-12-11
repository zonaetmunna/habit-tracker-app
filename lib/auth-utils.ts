import { supabase } from './supabase';

/**
 * Sign up a new user with email and password
 * @param email The user's email
 * @param password The user's password
 * @param name Optional user's full name to store as metadata
 */
export const signUp = async (email: string, password: string, name?: string) => {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: name ? { full_name: name } : undefined,
    },
  });

  if (error) throw error;
  return data;
};

/**
 * Sign in an existing user with email and password
 */
export const signIn = async (email: string, password: string) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  return data;
};

/**
 * Sign out the current user
 */
export const signOut = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

/**
 * Send a password reset email
 */
export const resetPassword = async (email: string) => {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'habit-tracker://reset-password',
  });

  if (error) throw error;
};

/**
 * Update a user's password
 */
export const updatePassword = async (password: string) => {
  const { data, error } = await supabase.auth.updateUser({
    password,
  });

  if (error) throw error;
  return data;
};

/**
 * Update user profile information
 */
export const updateUserProfile = async (updates: { username?: string; avatar_url?: string }) => {
  // Get the current user
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error('Not authenticated');

  // Update the user profile in the 'profiles' table
  const { data, error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('id', userData.user.id)
    .select('*')
    .single();

  if (error) throw error;
  return data;
};

/**
 * Get the current user session
 */
export const getSession = async () => {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
};

/**
 * Check if the user is authenticated
 */
export const isAuthenticated = async (): Promise<boolean> => {
  const session = await getSession();
  return !!session;
};

/**
 * Upload a user avatar image
 */
export const uploadAvatar = async (file: Blob) => {
  // Get the current user
  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) throw new Error('Not authenticated');

  // Generate a unique file name
  const fileExt = 'jpg'; // Assume jpg for simplicity, adjust as needed
  const fileName = `${userData.user.id}-${Math.random()}.${fileExt}`;
  const filePath = `avatars/${fileName}`;

  // Upload the file to Supabase storage
  const { error: uploadError } = await supabase.storage.from('user-avatars').upload(filePath, file);

  if (uploadError) throw uploadError;

  // Get the public URL for the uploaded avatar
  const { data } = supabase.storage.from('user-avatars').getPublicUrl(filePath);

  // Update user profile with avatar URL
  await updateUserProfile({ avatar_url: data.publicUrl });

  return data.publicUrl;
};
