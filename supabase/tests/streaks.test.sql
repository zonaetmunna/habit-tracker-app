-- Streaks count scheduled days in a row (habit_streaks view) and check-ins drive xp.
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

-- The profile time zone is UTC, so "today" for the view is the UTC date.
create temporary table t as select (now() at time zone 'UTC')::date as today;
grant select on t to authenticated;

insert into auth.users (id, email) values ('11111111-1111-1111-1111-111111111111', 'alice@example.com');

-- slot numbering: consecutive scheduled days get consecutive numbers
select is(
  public.habit_slot('2026-01-07', '{Mon,Wed,Fri}') - public.habit_slot('2026-01-05', '{Mon,Wed,Fri}'),
  1, 'Wednesday follows Monday for a Mon/Wed/Fri habit'
);
select is(
  public.habit_slot('2026-01-12', '{Mon,Wed,Fri}') - public.habit_slot('2026-01-09', '{Mon,Wed,Fri}'),
  1, 'next Monday follows Friday'
);

insert into public.habits (id, user_id, title, frequency) values
  ('00000000-0000-0000-0000-00000000000a', '11111111-1111-1111-1111-111111111111', 'daily, done through today', '{Mon,Tue,Wed,Thu,Fri,Sat,Sun}'),
  ('00000000-0000-0000-0000-00000000000b', '11111111-1111-1111-1111-111111111111', 'daily, today still open', '{Mon,Tue,Wed,Thu,Fri,Sat,Sun}'),
  ('00000000-0000-0000-0000-00000000000c', '11111111-1111-1111-1111-111111111111', 'daily, broken', '{Mon,Tue,Wed,Thu,Fri,Sat,Sun}'),
  ('00000000-0000-0000-0000-00000000000d', '11111111-1111-1111-1111-111111111111', 'Mon/Wed/Fri in January', '{Mon,Wed,Fri}'),
  ('00000000-0000-0000-0000-00000000000e', '11111111-1111-1111-1111-111111111111', 'off-schedule check-in', '{Mon,Wed,Fri}'),
  ('00000000-0000-0000-0000-00000000000f', '11111111-1111-1111-1111-111111111111', 'unticked', '{Mon,Tue,Wed,Thu,Fri,Sat,Sun}');

-- weekly, on the weekday three days ago
insert into public.habits (id, user_id, title, frequency)
select '00000000-0000-0000-0000-000000000010', '11111111-1111-1111-1111-111111111111', 'weekly', array[to_char(today - 3, 'Dy')]
from t;

insert into public.habit_logs (habit_id, user_id, date, completed)
select '00000000-0000-0000-0000-00000000000a'::uuid, '11111111-1111-1111-1111-111111111111'::uuid, today - n, true
from t, generate_series(0, 2) n
union all
select '00000000-0000-0000-0000-00000000000b', '11111111-1111-1111-1111-111111111111', today - n, true
from t, generate_series(1, 4) n
union all
-- five days a week ago, then a gap, then yesterday and today
select '00000000-0000-0000-0000-00000000000c', '11111111-1111-1111-1111-111111111111', today - n, true
from t, unnest(array[0, 1, 4, 5, 6, 7, 8]) n
union all
-- Mon 5, Wed 7, Fri 9, Mon 12 Jan 2026 with nothing on the days in between
select '00000000-0000-0000-0000-00000000000d', '11111111-1111-1111-1111-111111111111', d, true
from unnest(array['2026-01-05', '2026-01-07', '2026-01-09', '2026-01-12']::date[]) d
union all
-- Monday, then Tuesday instead of Wednesday, then Friday
select '00000000-0000-0000-0000-00000000000e', '11111111-1111-1111-1111-111111111111', d, true
from unnest(array['2026-01-05', '2026-01-06', '2026-01-09']::date[]) d
union all
select '00000000-0000-0000-0000-00000000000f', '11111111-1111-1111-1111-111111111111', today - n, false
from t, generate_series(0, 2) n
union all
-- the last two scheduled days of the weekly habit
select '00000000-0000-0000-0000-000000000010', '11111111-1111-1111-1111-111111111111', today - 3 - 7 * n, true
from t, generate_series(0, 1) n;

set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}';

select results_eq(
  $$select array[current_streak, longest_streak] from public.habit_streaks where habit_id = '00000000-0000-0000-0000-00000000000a'$$,
  $$values (array[3, 3])$$,
  'three days up to today'
);
select results_eq(
  $$select array[current_streak, longest_streak] from public.habit_streaks where habit_id = '00000000-0000-0000-0000-00000000000b'$$,
  $$values (array[4, 4])$$,
  'an open today does not break the streak'
);
select results_eq(
  $$select array[current_streak, longest_streak] from public.habit_streaks where habit_id = '00000000-0000-0000-0000-00000000000c'$$,
  $$values (array[2, 5])$$,
  'a missed day restarts the current streak, longest stays'
);
select results_eq(
  $$select array[current_streak, longest_streak] from public.habit_streaks where habit_id = '00000000-0000-0000-0000-00000000000d'$$,
  $$values (array[0, 4])$$,
  'days off the schedule do not break a Mon/Wed/Fri streak'
);
select results_eq(
  $$select array[current_streak, longest_streak] from public.habit_streaks where habit_id = '00000000-0000-0000-0000-00000000000e'$$,
  $$values (array[0, 1])$$,
  'an off-schedule check-in does not stand in for a missed day'
);
select results_eq(
  $$select array[current_streak, longest_streak] from public.habit_streaks where habit_id = '00000000-0000-0000-0000-000000000010'$$,
  $$values (array[2, 2])$$,
  'a weekly habit done on its last two scheduled days is current'
);
select is_empty(
  $$select 1 from public.habit_streaks where habit_id = '00000000-0000-0000-0000-00000000000f'$$,
  'unticked logs give no streak'
);

-- Check-ins drive xp and the profile streak through the trigger
reset role;
select is((select xp from public.profiles where id = '11111111-1111-1111-1111-111111111111'), 230, 'each completed check-in is worth 10 xp');
select is((select current_streak from public.profiles where id = '11111111-1111-1111-1111-111111111111'), 4, 'profile streak is the best current habit streak');

update public.habit_logs set completed = false
where habit_id = '00000000-0000-0000-0000-00000000000a' and date = (select today from t);
select is((select xp from public.profiles where id = '11111111-1111-1111-1111-111111111111'), 220, 'unticking takes the 10 xp back');

update public.habit_logs set completed = true
where habit_id = '00000000-0000-0000-0000-00000000000f' and date = (select today from t);
select is((select xp from public.profiles where id = '11111111-1111-1111-1111-111111111111'), 230, 'ticking an open day adds xp');
select is((select level from public.profiles where id = '11111111-1111-1111-1111-111111111111'), 2, 'level follows xp');

select * from finish();
rollback;
