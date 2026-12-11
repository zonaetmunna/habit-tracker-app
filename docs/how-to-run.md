# How to run

Commands were run on Linux with Node 26, pnpm 12.26 and Docker 29, except where a step says it was not verified. `pnpm dev` on a device and the full `supabase start` (with Studio and edge runtime) were not run; the trimmed `-x` start below was.

## Requirements

- Node 22+ and pnpm (the version is pinned in `package.json` `packageManager`; `corepack enable` picks it up)
- Docker, for the local Supabase stack
- A real phone for push notifications (simulators can't get an Expo push token)

The Supabase CLI is a dev dependency, so `pnpm exec supabase` needs no global install.

## Install

```bash
pnpm install --frozen-lockfile
```

## Local backend

```bash
pnpm exec supabase start      # Postgres, Auth, REST, Realtime, Storage, Studio in Docker
pnpm exec supabase db reset   # drops the local db and applies supabase/migrations
pnpm exec supabase status     # prints the API URL and anon key
```

The local stack uses ports 15430-15439 (set in `supabase/config.toml`): API on <http://127.0.0.1:15431>, Postgres on 15432, Studio on <http://127.0.0.1:15434>. For a lighter stack while testing, skip the services the tests don't need:

```bash
pnpm exec supabase start -x studio,imgproxy,mailpit,logflare,vector,supavisor,edge-runtime,postgres-meta,storage-api
```

Put the URL and anon key in `.env`:

```bash
pnpm exec supabase status -o env \
  | sed -n 's/^API_URL=/EXPO_PUBLIC_SUPABASE_URL=/p; s/^ANON_KEY=/EXPO_PUBLIC_SUPABASE_ANON_KEY=/p' > .env
```

The reminder cron job reads two Vault secrets. Create them once (Studio SQL editor):

```sql
select vault.create_secret('http://host.docker.internal:15431', 'project_url');
select vault.create_secret('<service_role key from supabase status>', 'service_role_key');
```

Run the function locally (not verified here: it needs the edge-runtime container and a real device token):

```bash
pnpm exec supabase functions serve send-reminders
```

## Checks

```bash
pnpm lint          # eslint (zero warnings) + prettier
pnpm typecheck     # tsc --noEmit
pnpm test          # Jest: streak count, date helpers, auth utils, user store
pnpm test:db       # pgTAP: row security, streaks view, xp trigger, due reminders (needs the stack)
pnpm smoke         # signs up two users through the API, checks in, reads streaks, checks isolation
npx expo-doctor
pnpm build         # expo export for android, ios and web into dist/
cd supabase/functions && npx deno@2 check --no-lock --node-modules-dir=none send-reminders/index.ts
```

## App

```bash
pnpm dev
```

| Env var | What |
| --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | API URL (`http://<LAN IP>:15431` locally when testing on a phone) |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | anon key |
| `EXPO_ACCESS_TOKEN` (function secret) | optional, Expo push security |

## Hosted project

```bash
pnpm exec supabase link --project-ref <ref>
pnpm exec supabase db push
pnpm exec supabase functions deploy send-reminders
pnpm exec supabase secrets set EXPO_ACCESS_TOKEN=...   # only if Expo push security is on
```

Then create the same two Vault secrets with the hosted URL and service role key.

## Stop

```bash
pnpm exec supabase stop
```

## If something doesn't work

- **`inbucket in supabase/config.toml is no longer supported`**: Supabase CLI 3 renamed the section to `[local_smtp]`. Use the CLI from `pnpm exec`, which matches the config.
- **Metro: `Unable to resolve module react-native-css-interop/jsx-runtime`**: node_modules was installed with pnpm's isolated layout. `pnpm-workspace.yaml` sets `nodeLinker: hoisted`; delete `node_modules` and run `pnpm install` again.
- **Metro: `TreeFS: Could not add directory ... already exists in the file map`**: stale Metro cache after the node_modules layout changed. Run `npx expo export --clear` (or `pnpm dev --clear`).
- **Metro: `Unable to resolve module /some/other/checkout/node_modules/...`**: Metro's cache in the system temp folder is shared between checkouts of the repo. Build once with `pnpm build --clear`.
- **expo-doctor: `Multiple lock files detected`**: a `package-lock.json` is lying around. pnpm is the package manager; delete it. `npx expo install` also falls back to npm while that file exists.
- **`pnpm test:db` fails on row counts**: tests only look at their own fixed user ids, but an old copy of the tests may count users made by `pnpm smoke`. Run `pnpm exec supabase db reset`.
- **`supabase start` fails with a Docker error**: Docker isn't running, or ports 15430-15439 are taken by another stack. Run `pnpm exec supabase stop --all` and try again.
- **`relation "public.profiles" does not exist`**: migrations were not applied. Run `pnpm exec supabase db reset` (local) or `pnpm exec supabase db push` (hosted).
- **App throws "Missing Supabase URL or anon key"**: `.env` is missing or Metro was started before it existed. Restart with `pnpm dev --clear`. `pnpm build` needs the same two variables.
- **`Network request failed` on a phone**: the phone can't reach `127.0.0.1`. Use your machine's LAN IP in `EXPO_PUBLIC_SUPABASE_URL`.
- **Queries return empty arrays**: RLS is doing its job and there is no session. Sign in first; check `supabase.auth.getSession()`.
- **Streaks don't update live**: check `habit_logs` is in the `supabase_realtime` publication (Studio, Database, Publications) and that the app subscribed after sign in.
- **No reminders**: check `select * from cron.job_run_details order by start_time desc limit 5;`, that both Vault secrets exist, that the profile has `expo_push_token` and `timezone`, and the function logs in the dashboard (Edge Functions, send-reminders, Logs).
- **send-reminders returns 403**: the caller didn't send the service role key; the Vault secret `service_role_key` is wrong.
