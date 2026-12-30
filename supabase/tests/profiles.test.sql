-- Sign-up metadata fills the profile, and the leaderboard shows names and live streaks.
begin;
create extension if not exists pgtap with schema extensions;
select plan(10);

insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'nusrat@example.com',
    '{"full_name": "Nusrat Jahan", "username": "Nusrat_J"}'),
  ('22222222-2222-2222-2222-222222222222', 'copy@example.com',
    '{"full_name": "  ", "username": "nusrat_j", "timezone": "Asia/Dhaka"}'),
  ('33333333-3333-3333-3333-333333333333', 'bad@example.com',
    '{"username": "no spaces allowed", "timezone": "Mars/Olympus_Mons"}');

select results_eq(
  $$select array[username, full_name] from public.profiles where id = '11111111-1111-1111-1111-111111111111'$$,
  $$values (array['nusrat_j', 'Nusrat Jahan'])$$,
  'full_name and a lower-cased username come from the sign-up metadata'
);
select results_eq(
  $$select array[username, coalesce(full_name, '-')] from public.profiles where id = '22222222-2222-2222-2222-222222222222'$$,
  $$values (array['user_22222222', '-'])$$,
  'a taken username falls back to user_<id> and a blank name is stored as null'
);
select results_eq(
  $$select username from public.profiles where id = '33333333-3333-3333-3333-333333333333'$$,
  array['user_33333333'], 'an invalid username falls back to user_<id>'
);
select results_eq(
  $$select timezone from public.profiles where id = '22222222-2222-2222-2222-222222222222'$$,
  array['Asia/Dhaka'], 'the device time zone from sign-up is saved on the profile'
);
select results_eq(
  $$select timezone from public.profiles where id = '33333333-3333-3333-3333-333333333333'$$,
  array['UTC'], 'an unknown time zone falls back to UTC'
);

-- Alice checked in yesterday and today on a daily habit, so her live streak is 2,
-- while profiles.current_streak is forced stale to show the view does not read it.
insert into public.habits (id, user_id, title, description, frequency) values
  ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
    'Read 10 pages', 'Before bed, phone in the other room', '{Mon,Tue,Wed,Thu,Fri,Sat,Sun}');
insert into public.habit_logs (habit_id, user_id, date, completed)
select 'aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111',
  (now() at time zone 'UTC')::date - n, true
from generate_series(0, 1) n;
update public.profiles set current_streak = 9 where id = '11111111-1111-1111-1111-111111111111';

set local role authenticated;
set local request.jwt.claims = '{"sub": "22222222-2222-2222-2222-222222222222", "role": "authenticated"}';

select results_eq(
  $$select full_name from public.leaderboard where id = '11111111-1111-1111-1111-111111111111'$$,
  array['Nusrat Jahan'], 'the leaderboard shows display names'
);
select results_eq(
  $$select current_streak from public.leaderboard where id = '11111111-1111-1111-1111-111111111111'$$,
  array[2], 'the leaderboard streak is the live best habit streak'
);
select results_eq(
  $$select current_streak from public.leaderboard where id = '33333333-3333-3333-3333-333333333333'$$,
  array[0], 'a user without check-ins has a streak of 0'
);
select lives_ok(
  $$update public.profiles set full_name = 'Rafiq Islam' where id = '22222222-2222-2222-2222-222222222222'$$,
  'users can change their display name'
);
select results_eq(
  $$select description from public.habits$$,
  array[]::text[], 'habit descriptions stay private to the owner'
);

select * from finish();
rollback;
