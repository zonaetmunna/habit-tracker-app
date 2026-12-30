-- Display names, habit descriptions, and a leaderboard that reads live streaks.

alter table public.profiles
  add column full_name text check (char_length(full_name) <= 60);

alter table public.habits
  add column description text check (char_length(description) <= 280);

grant update (full_name) on public.profiles to authenticated;

-- Sign up can pass full_name, a wanted username and the device time zone in the user
-- metadata. A username that is invalid or taken falls back to user_<id>, and an unknown time
-- zone falls back to UTC, so sign up never fails on them.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  wanted text := lower(new.raw_user_meta_data ->> 'username');
  fallback text := 'user_' || substr(replace(new.id::text, '-', ''), 1, 8);
  zone text := coalesce(
    (select z.name from pg_catalog.pg_timezone_names z
      where z.name = new.raw_user_meta_data ->> 'timezone'),
    'UTC');
begin
  if wanted is null
    or wanted !~ '^[a-z0-9_]{3,25}$'
    or exists (select 1 from public.profiles p where p.username = wanted) then
    wanted := fallback;
  end if;

  insert into public.profiles (id, email, username, full_name, timezone)
  values (
    new.id,
    new.email,
    wanted,
    nullif(left(trim(new.raw_user_meta_data ->> 'full_name'), 60), ''),
    zone
  );
  return new;
end;
$$;

-- profiles.current_streak is only refreshed on a check-in, so it goes stale when someone
-- stops checking in. The leaderboard reads the live value from habit_streaks instead.
-- habit_streaks is security_invoker (RLS applies), so a caller would only see their own rows;
-- this definer function reads one user's best current streak, which the leaderboard shows anyway.
create function public.live_current_streak(target uuid)
returns integer
language sql
stable
security definer set search_path = ''
as $$
  select coalesce(max(s.current_streak), 0)::integer
  from public.habit_streaks s
  where s.user_id = target;
$$;

revoke execute on function public.live_current_streak(uuid) from public, anon;
grant execute on function public.live_current_streak(uuid) to authenticated, service_role;

create or replace view public.leaderboard as
select
  p.id,
  p.username,
  p.avatar_url,
  p.xp,
  p.level,
  public.live_current_streak(p.id) as current_streak,
  p.longest_streak,
  p.full_name
from public.profiles p
order by p.xp desc, p.longest_streak desc;
