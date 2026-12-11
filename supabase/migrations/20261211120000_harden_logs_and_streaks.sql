-- Two fixes found by the SQL tests in supabase/tests.

-- 1. The update policy only checked user_id, so a user could move one of their own logs
-- onto someone else's habit by changing habit_id. That row then blocks the owner's
-- check-in for that day (unique habit_id, date) and hides the habit from reminders.
-- Updates now need the same ownership check as inserts.
drop policy "update own logs" on public.habit_logs;
create policy "update own logs" on public.habit_logs
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (
    user_id = (select auth.uid())
    and exists (select 1 from public.habits h where h.id = habit_id and h.user_id = (select auth.uid()))
  );

-- 2. A check-in on a day the habit is not scheduled for got the slot of the next
-- scheduled day, so it could stand in for a missed scheduled day. Only scheduled
-- days count now.
create or replace view public.habit_streaks
with (security_invoker = true)
as
with completed as (
  select h.id as habit_id, h.user_id, h.frequency, public.habit_slot(l.date, h.frequency) as slot
  from public.habit_logs l
  join public.habits h on h.id = l.habit_id
  where l.completed
    and h.is_active
    and (array['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'])[extract(isodow from l.date)] = any (h.frequency)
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
