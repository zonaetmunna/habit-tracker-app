-- Streaks count scheduled days in a row. A Mon/Wed/Fri habit done on Mon, Wed and Fri
-- has a streak of 3 even though Tue and Thu had no log.

-- Position of a day among all scheduled days of a habit, counted from a fixed Monday.
-- Two scheduled days in a row always get slots n and n + 1, which turns
-- "consecutive scheduled days" into "consecutive integers".
create function public.habit_slot(day date, frequency text[])
returns integer
language sql
immutable
as $$
  select ((day - date '2024-01-01') / 7) * cardinality(frequency)
    + (
      select count(*)::integer
      from unnest(frequency) as f
      where array_position(array['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], f)
        < extract(isodow from day)
    );
$$;

create view public.habit_streaks
with (security_invoker = true)
as
with completed as (
  select h.id as habit_id, h.user_id, h.frequency, public.habit_slot(l.date, h.frequency) as slot
  from public.habit_logs l
  join public.habits h on h.id = l.habit_id
  where l.completed and h.is_active
),
runs as (
  select habit_id, user_id, frequency, count(*)::integer as length, max(slot) as last_slot
  from (
    select *, slot - row_number() over (partition by habit_id order by slot) as run_id
    from completed
  ) numbered
  group by habit_id, user_id, frequency, run_id
)
select
  r.habit_id,
  r.user_id,
  -- A run is still alive if it reaches today or the last scheduled day before today.
  coalesce(max(r.length) filter (
    where r.last_slot >= public.habit_slot((now() at time zone p.timezone)::date, r.frequency) - 1
  ), 0) as current_streak,
  max(r.length) as longest_streak
from runs r
join public.profiles p on p.id = r.user_id
group by r.habit_id, r.user_id;

grant select on public.habit_streaks to authenticated;

-- Keeps xp, level and the profile-wide streak in sync with check-ins.
create function public.apply_habit_log_change()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  xp_change integer := 0;
  best_current integer;
begin
  if new.completed and (tg_op = 'INSERT' or not old.completed) then
    xp_change := 10;
  elsif not new.completed and tg_op = 'UPDATE' and old.completed then
    xp_change := -10;
  end if;

  select coalesce(max(s.current_streak), 0) into best_current
  from public.habit_streaks s
  where s.user_id = new.user_id;

  update public.profiles
  set xp = greatest(0, xp + xp_change),
      level = 1 + floor(sqrt(greatest(0, xp + xp_change)) / 10)::integer,
      current_streak = best_current,
      longest_streak = greatest(longest_streak, best_current)
  where id = new.user_id;

  return new;
end;
$$;

create trigger habit_logs_apply_change
  after insert or update of completed on public.habit_logs
  for each row execute function public.apply_habit_log_change();
