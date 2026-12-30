// End-to-end check against a running Supabase stack: sign up two users, add a habit,
// check in through the same upsert the app uses, read streaks, and confirm the
// second user sees none of it. Usage: pnpm smoke (reads .env).
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !anonKey) {
  throw new Error(
    'Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY (see .env.example).'
  );
}

const today = new Date().toISOString().slice(0, 10);

function check(condition, message) {
  if (!condition) throw new Error(`smoke failed: ${message}`);
  console.log(`ok - ${message}`);
}

async function signUp() {
  const client = createClient(url, anonKey, { auth: { persistSession: false } });
  const email = `smoke-${crypto.randomUUID()}@example.com`;
  const { data, error } = await client.auth.signUp({ email, password: 'smoke-password-1' });
  if (error) throw error;
  check(data.session, `signed up ${email}`);
  return { client, userId: data.user.id };
}

const alice = await signUp();
const bob = await signUp();

const { data: profile } = await alice.client.from('profiles').select('*').single();
check(profile?.id === alice.userId, 'profile row created on sign up');

// Profiles default to UTC, so "today" is the UTC date.
const { data: habit, error: habitError } = await alice.client
  .from('habits')
  .insert({ title: 'Smoke test', frequency: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] })
  .select()
  .single();
check(!habitError && habit.user_id === alice.userId, 'habit created for the signed-in user');

for (const completed of [false, true]) {
  const { error } = await alice.client
    .from('habit_logs')
    .upsert({ habit_id: habit.id, date: today, completed }, { onConflict: 'habit_id,date' });
  check(!error, `check-in upserted with completed=${completed}`);
}

const { data: logs } = await alice.client.from('habit_logs').select('*');
check(logs.length === 1 && logs[0].completed, 'one log row per habit and day');

const { data: streak } = await alice.client
  .from('habit_streaks')
  .select('*')
  .eq('habit_id', habit.id)
  .single();
check(streak?.current_streak === 1, 'streak view shows a current streak of 1');

const { data: xp } = await alice.client.from('profiles').select('xp').single();
check(xp?.xp === 10, 'check-in added 10 xp');

const { data: bobHabits } = await bob.client.from('habits').select('*');
const { data: bobStreaks } = await bob.client.from('habit_streaks').select('*');
check(
  bobHabits.length === 0 && bobStreaks.length === 0,
  "the other user sees none of Alice's rows"
);

const { error: bobLogError } = await bob.client
  .from('habit_logs')
  .insert({ habit_id: habit.id, date: today, completed: true });
check(bobLogError?.code === '42501', "the other user cannot check in on Alice's habit");

const { data: board } = await bob.client.from('leaderboard').select('id');
check(
  board.some((row) => row.id === alice.userId),
  'leaderboard lists other users'
);
