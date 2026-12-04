-- Reminders: a SQL function that lists what is due, and a pg_cron job that calls the
-- send-reminders edge function every 15 minutes.

create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- Habits whose reminder_time fell in the last window_minutes of the owner's local time,
-- are scheduled today, are not checked off yet, and whose owner has a push token.
create function public.due_habit_reminders(window_minutes integer default 15)
returns table (habit_id uuid, title text, user_id uuid, expo_push_token text)
language sql
stable
as $$
  with local_now as (
    select p.id, p.expo_push_token,
      date_trunc('minute', now() at time zone p.timezone) as at
    from public.profiles p
    where p.expo_push_token is not null
  )
  select h.id, h.title, h.user_id, n.expo_push_token
  from public.habits h
  join local_now n on n.id = h.user_id
  where h.is_active
    and h.reminder_time is not null
    and to_char(n.at, 'Dy') = any (h.frequency)
    and n.at::date + h.reminder_time > n.at - make_interval(mins => window_minutes)
    and n.at::date + h.reminder_time <= n.at
    and not exists (
      select 1 from public.habit_logs l
      where l.habit_id = h.id and l.date = n.at::date and l.completed
    );
$$;

revoke execute on function public.due_habit_reminders(integer) from public, anon, authenticated;
grant execute on function public.due_habit_reminders(integer) to service_role;

-- The URL and key come from Vault so they are not stored in the migration. Create them once:
--   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
--   select vault.create_secret('<service role key>', 'service_role_key');
select cron.schedule(
  'send-habit-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url')
      || '/functions/v1/send-reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'service_role_key')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
  $$
);
