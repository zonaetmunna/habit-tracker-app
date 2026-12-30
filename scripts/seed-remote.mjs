// Seeds a hosted Supabase project with the demo users from scripts/seed/data.mjs.
// Usage: SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... pnpm seed:remote
//
// Safe to run again: existing demo users keep their id, get their habits and stats reset, and
// receive a fresh history ending today, so streaks and the leaderboard look current again.
// Other users are never touched. Inserts are batched so a far-away database needs few round trips.
import { createClient } from '@supabase/supabase-js';

import { SEED_PASSWORD, follows, users } from './seed/data.mjs';
import { addDays, checkInDates, todayIn } from './seed/pattern.mjs';

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (Project Settings > API keys).');
  process.exit(1);
}

const db = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const BATCH = 500;
// Each check-in fires a trigger that recomputes the user's streaks, so logs go in small batches
// to stay under the hosted statement timeout.
const LOG_BATCH = 40;

function must({ data, error }, what) {
  if (error) throw new Error(`${what}: ${error.message}`);
  return data;
}

async function existingUsersByEmail() {
  const wanted = new Set(users.map((u) => u.email));
  const found = new Map();
  for (let page = 1; ; page++) {
    const data = must(await db.auth.admin.listUsers({ page, perPage: 1000 }), 'list users');
    for (const user of data.users) if (wanted.has(user.email)) found.set(user.email, user.id);
    if (data.users.length < 1000) return found;
  }
}

async function ensureUser(seed, existingId) {
  const attributes = {
    password: SEED_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: seed.fullName, username: seed.username },
  };
  if (existingId) {
    must(await db.auth.admin.updateUserById(existingId, attributes), `update ${seed.email}`);
    return { id: existingId, created: false };
  }
  const data = must(
    await db.auth.admin.createUser({ email: seed.email, ...attributes }),
    `create ${seed.email}`
  );
  return { id: data.user.id, created: true };
}

async function insertInBatches(table, rows, select, size = BATCH) {
  const out = [];
  for (let i = 0; i < rows.length; i += size) {
    const query = db.from(table).insert(rows.slice(i, i + size));
    const data = must(await (select ? query.select(select) : query), `insert ${table}`);
    if (data) out.push(...data);
  }
  return out;
}

async function main() {
  const existing = await existingUsersByEmail();
  const idByEmail = new Map();

  for (const seed of users) {
    const { id, created } = await ensureUser(seed, existing.get(seed.email));
    idByEmail.set(seed.email, id);
    console.log(`${created ? 'created' : 'refreshed'} ${seed.email}`);
  }
  const ids = [...idByEmail.values()];

  // Reset the demo users only: habits (logs cascade), follows, and trigger-owned stats.
  must(await db.from('habits').delete().in('user_id', ids), 'clear habits');
  must(await db.from('followers').delete().in('follower_id', ids), 'clear follows');
  for (const seed of users) {
    must(
      await db
        .from('profiles')
        .update({
          username: seed.username,
          full_name: seed.fullName,
          timezone: seed.timezone,
          xp: 0,
          level: 1,
          current_streak: 0,
          longest_streak: 0,
        })
        .eq('id', idByEmail.get(seed.email)),
      `profile ${seed.email}`
    );
  }

  const habitRows = users.flatMap((seed) => {
    const today = todayIn(seed.timezone);
    return seed.habits.map((h) => ({
      user_id: idByEmail.get(seed.email),
      title: h.title,
      description: h.description,
      icon: h.icon,
      color: h.color,
      frequency: h.frequency,
      reminder_time: h.reminder,
      created_at: `${addDays(today, -h.start)}T08:00:00Z`,
    }));
  });
  const habits = await insertInBatches('habits', habitRows, 'id, user_id, title');
  const habitId = new Map(habits.map((h) => [`${h.user_id}|${h.title}`, h.id]));

  // Logs only ever insert completed rows, so the xp trigger adds exactly 10 xp each.
  const logRows = users.flatMap((seed) => {
    const userId = idByEmail.get(seed.email);
    const today = todayIn(seed.timezone);
    return seed.habits.flatMap((h) =>
      checkInDates(h, today).map((date) => ({
        habit_id: habitId.get(`${userId}|${h.title}`),
        user_id: userId,
        date,
        completed: true,
        created_at: `${date}T14:00:00Z`,
      }))
    );
  });
  logRows.sort((a, b) => a.date.localeCompare(b.date));
  await insertInBatches('habit_logs', logRows, undefined, LOG_BATCH);

  // The trigger only tracks the current streak; back-filled history needs the best one set once.
  const streaks = must(
    await db.from('habit_streaks').select('user_id, longest_streak').in('user_id', ids),
    'streaks'
  );
  const best = new Map();
  for (const s of streaks)
    best.set(s.user_id, Math.max(best.get(s.user_id) ?? 0, s.longest_streak));
  const profiles = must(
    await db.from('profiles').select('id, longest_streak').in('id', ids),
    'profiles'
  );
  for (const p of profiles) {
    const longest = Math.max(p.longest_streak, best.get(p.id) ?? 0);
    if (longest !== p.longest_streak) {
      must(
        await db.from('profiles').update({ longest_streak: longest }).eq('id', p.id),
        'longest streak'
      );
    }
  }

  await insertInBatches(
    'followers',
    follows.map(([a, b]) => ({ follower_id: idByEmail.get(a), following_id: idByEmail.get(b) }))
  );

  const board = must(
    await db.from('leaderboard').select('username, xp, level, current_streak').in('id', ids),
    'leaderboard'
  );
  console.log(
    `seeded ${habits.length} habits and ${logRows.length} check-ins for ${users.length} users`
  );
  console.table(board);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
