-- Profiles, habits and daily check-ins (habit_logs), each locked to its owner with RLS.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null unique,
  username text not null unique check (username ~ '^[a-zA-Z0-9_]{3,25}$'),
  avatar_url text,
  xp integer not null default 0,
  level integer not null default 1,
  current_streak integer not null default 0,
  longest_streak integer not null default 0,
  timezone text not null default 'UTC',
  expo_push_token text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  title text not null check (char_length(title) between 1 and 100),
  icon text,
  color text,
  frequency text[] not null
    check (cardinality(frequency) > 0
      and frequency <@ array['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']),
  reminder_time time,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index habits_user_id_idx on public.habits (user_id);
create index habits_reminder_idx on public.habits (reminder_time) where is_active and reminder_time is not null;

-- user_id is copied onto each log so RLS and realtime filters don't need a join.
create table public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid not null references public.habits on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles on delete cascade,
  date date not null,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (habit_id, date)
);

create index habit_logs_user_date_idx on public.habit_logs (user_id, date);

create table public.followers (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid not null references public.profiles on delete cascade,
  following_id uuid not null references public.profiles on delete cascade,
  created_at timestamptz not null default now(),
  unique (follower_id, following_id),
  check (follower_id <> following_id)
);

create function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger habits_updated_at before update on public.habits
  for each row execute function public.set_updated_at();
create trigger habit_logs_updated_at before update on public.habit_logs
  for each row execute function public.set_updated_at();

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, username)
  values (new.id, new.email, 'user_' || substr(replace(new.id::text, '-', ''), 1, 8));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.habits enable row level security;
alter table public.habit_logs enable row level security;
alter table public.followers enable row level security;

create policy "read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid()));

-- xp, level and streaks are written by triggers only.
revoke update on public.profiles from authenticated;
grant update (username, avatar_url, timezone, expo_push_token) on public.profiles to authenticated;

create policy "own habits" on public.habits
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "read own logs" on public.habit_logs
  for select to authenticated using (user_id = (select auth.uid()));
create policy "delete own logs" on public.habit_logs
  for delete to authenticated using (user_id = (select auth.uid()));
create policy "write logs for own habits" on public.habit_logs
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid()))
  );
create policy "update own logs" on public.habit_logs
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "read own follows" on public.followers
  for select to authenticated
  using ((select auth.uid()) in (follower_id, following_id));
create policy "follow" on public.followers
  for insert to authenticated with check (follower_id = (select auth.uid()));
create policy "unfollow" on public.followers
  for delete to authenticated using (follower_id = (select auth.uid()));

-- Leaderboard needs other users' public stats. The view runs with the owner's rights
-- (no security_invoker), so it can read every profile but only exposes safe columns.
create view public.leaderboard as
select id, username, avatar_url, xp, level, current_streak, longest_streak
from public.profiles
order by xp desc, longest_streak desc;

revoke all on public.leaderboard from anon;
grant select on public.leaderboard to authenticated;

alter publication supabase_realtime add table public.habit_logs;
