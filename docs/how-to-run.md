# How to run

## Requirements

- Node 18+ and pnpm
- Docker (for the local Supabase stack)
- Supabase CLI
- A real phone for push notifications (simulators can't get an Expo push token)

## Local backend

```bash
supabase start              # starts Postgres, Auth, Realtime, Studio in Docker
supabase db reset           # drops the local db and applies supabase/migrations
```

`supabase start` prints the API URL and anon key. Studio is at http://localhost:54323.

The reminder cron job reads two Vault secrets. Create them once (Studio SQL editor):

```sql
select vault.create_secret('http://host.docker.internal:54321', 'project_url');
select vault.create_secret('<service_role key from supabase start>', 'service_role_key');
```

Run the function locally:

```bash
supabase functions serve send-reminders
```

## Hosted project

```bash
supabase link --project-ref <ref>
supabase db push
supabase functions deploy send-reminders
supabase secrets set EXPO_ACCESS_TOKEN=...   # only if Expo push security is on
```

Then create the same two Vault secrets with the hosted URL and service role key.

## App

```bash
cp .env.example .env
pnpm install
pnpm start
```

| Env var | What |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | API URL (`http://<LAN IP>:54321` locally when testing on a phone) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | anon key |
| `EXPO_ACCESS_TOKEN` (function secret) | optional, Expo push security |

## If something doesn't work

- **`supabase start` fails with a Docker error**: Docker isn't running, or ports 54321-54323 are taken by an old stack. Run `supabase stop --all` and try again.
- **`relation "public.profiles" does not exist`**: migrations were not applied. Run `supabase db reset` (local) or `supabase db push` (hosted).
- **App throws "Missing Supabase URL or anon key"**: `.env` is missing or Metro was started before it existed. Restart with `pnpm start --clear`.
- **`Network request failed` on a phone**: the phone can't reach `localhost`. Use your machine's LAN IP in `EXPO_PUBLIC_SUPABASE_URL`.
- **Queries return empty arrays**: RLS is doing its job and there is no session. Sign in first; check `supabase.auth.getSession()`.
- **Streaks don't update live**: check `habit_logs` is in the `supabase_realtime` publication (Studio, Database, Publications) and that the app subscribed after sign in.
- **No reminders**: check `select * from cron.job_run_details order by start_time desc limit 5;`, that both Vault secrets exist, that the profile has `expo_push_token` and `timezone`, and the function logs in the dashboard (Edge Functions, send-reminders, Logs).
- **send-reminders returns 403**: the caller didn't send the service role key; the Vault secret `service_role_key` is wrong.
