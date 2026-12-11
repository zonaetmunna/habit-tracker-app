-- due_habit_reminders() picks habits whose reminder time is now in the owner's time zone.
begin;
create extension if not exists pgtap with schema extensions;
select plan(5);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com');

update public.profiles set timezone = 'Asia/Dhaka', expo_push_token = 'ExponentPushToken[alice]'
where id = '11111111-1111-1111-1111-111111111111';

-- The current minute in Dhaka, so the reminder is due right now.
create temporary table local_now as
select date_trunc('minute', now() at time zone 'Asia/Dhaka') as at;

insert into public.habits (id, user_id, title, frequency, reminder_time)
select '00000000-0000-0000-0000-00000000000a'::uuid, '11111111-1111-1111-1111-111111111111'::uuid,
  'due', array[to_char(at, 'Dy')], at::time
from local_now
union all
select '00000000-0000-0000-0000-00000000000b', '11111111-1111-1111-1111-111111111111',
  'not today', array[to_char(at + interval '1 day', 'Dy')], at::time
from local_now
union all
select '00000000-0000-0000-0000-00000000000c', '11111111-1111-1111-1111-111111111111',
  'done already', array[to_char(at, 'Dy')], at::time
from local_now
union all
select '00000000-0000-0000-0000-00000000000d', '22222222-2222-2222-2222-222222222222',
  'no push token', array[to_char(at, 'Dy')], at::time
from local_now;

insert into public.habit_logs (habit_id, user_id, date, completed)
select '00000000-0000-0000-0000-00000000000c', '11111111-1111-1111-1111-111111111111', at::date, true
from local_now;

create temporary table due as select * from public.due_habit_reminders(15);

select results_eq(
  $$select title from due where habit_id = '00000000-0000-0000-0000-00000000000a'$$,
  array['due'], 'a habit scheduled today with its reminder time now is due'
);
select is(
  (select expo_push_token from due where habit_id = '00000000-0000-0000-0000-00000000000a'),
  'ExponentPushToken[alice]', 'the reminder carries the owner''s push token'
);
select is_empty(
  $$select 1 from due where habit_id = '00000000-0000-0000-0000-00000000000b'$$,
  'a habit not scheduled today is skipped'
);
select is_empty(
  $$select 1 from due where habit_id = '00000000-0000-0000-0000-00000000000c'$$,
  'a habit already checked off today is skipped'
);
select is_empty(
  $$select 1 from due where habit_id = '00000000-0000-0000-0000-00000000000d'$$,
  'a user without a push token is skipped'
);

select * from finish();
rollback;
