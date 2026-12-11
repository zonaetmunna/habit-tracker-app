-- Row Level Security: each user sees and changes only their own rows.
begin;
create extension if not exists pgtap with schema extensions;
select plan(18);

insert into auth.users (id, email) values
  ('11111111-1111-1111-1111-111111111111', 'alice@example.com'),
  ('22222222-2222-2222-2222-222222222222', 'bob@example.com');

insert into public.habits (id, user_id, title, frequency) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Read', '{Mon,Tue,Wed,Thu,Fri,Sat,Sun}'),
  ('bbbbbbbb-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', 'Run', '{Mon,Tue,Wed,Thu,Fri,Sat,Sun}');

insert into public.habit_logs (id, habit_id, user_id, date, completed) values
  ('aaaaaaaa-1111-0000-0000-000000000001', 'aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', '2026-01-02', true),
  ('bbbbbbbb-1111-0000-0000-000000000001', 'bbbbbbbb-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222', '2026-01-01', true);

select is((select count(*)::integer from public.profiles where id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222')), 2, 'sign up creates a profile per user');

-- Signed out
set local role anon;
select results_eq('select count(*)::integer from public.habits', array[0], 'anon sees no habits');
select throws_ok('select * from public.leaderboard', '42501', null, 'anon cannot read the leaderboard');

-- Signed in as Alice
set local role authenticated;
set local request.jwt.claims = '{"sub": "11111111-1111-1111-1111-111111111111", "role": "authenticated"}';

select results_eq('select title from public.habits', array['Read'], 'Alice sees only her habits');
select results_eq('select count(*)::integer from public.habit_logs', array[1], 'Alice sees only her logs');
select results_eq('select username from public.profiles', array['user_11111111'], 'Alice sees only her profile');
select results_eq(
  $$select count(*)::integer from public.leaderboard where id in ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222')$$,
  array[2], 'the leaderboard lists other users'
);

select lives_ok(
  $$insert into public.habits (title, frequency) values ('Stretch', '{Mon}')$$,
  'Alice can add a habit, user_id defaults to her'
);
select results_eq(
  $$select user_id from public.habits where title = 'Stretch'$$,
  array['11111111-1111-1111-1111-111111111111'::uuid],
  'the new habit belongs to Alice'
);

select throws_ok(
  $$insert into public.habits (user_id, title, frequency)
    values ('22222222-2222-2222-2222-222222222222', 'Spam', '{Mon}')$$,
  '42501', null, 'Alice cannot add a habit for Bob'
);
select throws_ok(
  $$insert into public.habit_logs (habit_id, date, completed)
    values ('bbbbbbbb-0000-0000-0000-000000000001', '2026-01-02', true)$$,
  '42501', null, 'Alice cannot check in on Bob''s habit'
);
select throws_ok(
  $$update public.habit_logs set habit_id = 'bbbbbbbb-0000-0000-0000-000000000001'
    where id = 'aaaaaaaa-1111-0000-0000-000000000001'$$,
  '42501', null, 'Alice cannot move her log onto Bob''s habit'
);

update public.habits set title = 'Hacked' where user_id = '22222222-2222-2222-2222-222222222222';
delete from public.habit_logs where user_id = '22222222-2222-2222-2222-222222222222';

select throws_ok(
  $$update public.profiles set xp = 9999 where id = '11111111-1111-1111-1111-111111111111'$$,
  '42501', null, 'Alice cannot write her own xp'
);
select lives_ok(
  $$update public.profiles set timezone = 'Asia/Dhaka' where id = '11111111-1111-1111-1111-111111111111'$$,
  'Alice can update her time zone'
);
select throws_ok(
  'select * from public.due_habit_reminders(15)', '42501', null,
  'users cannot list due reminders'
);
select lives_ok(
  $$insert into public.followers (follower_id, following_id)
    values ('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222')$$,
  'Alice can follow Bob'
);

-- Back to a superuser to look at what Bob's rows look like now.
reset role;
select results_eq(
  $$select title from public.habits where user_id = '22222222-2222-2222-2222-222222222222'$$,
  array['Run'], 'Alice''s update did not touch Bob''s habit'
);
select results_eq(
  $$select count(*)::integer from public.habit_logs where user_id = '22222222-2222-2222-2222-222222222222'$$,
  array[1], 'Alice''s delete did not touch Bob''s log'
);

select * from finish();
rollback;
