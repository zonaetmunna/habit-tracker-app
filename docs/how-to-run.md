# How to run

Checked on Linux with Node 26, pnpm 12.26 and Docker 29, against the local Supabase stack (Postgres
17). The app was run in a browser from the web export to click through every screen. It was not run
on a phone or emulator. Release builds for Android are in [deployment.md](./deployment.md).

## Requirements

- Node 22+ and pnpm 12 (`packageManager` is `pnpm@12.26.0`; `corepack enable` picks it up)
- Docker, for the local Supabase stack
- A phone with a development build (`eas build --profile development`) or the release APK. Push
  reminders need a real phone, because simulators get no Expo push token.

The Supabase CLI is a dev dependency, so `pnpm exec supabase` needs no global install.

## Install

```bash
pnpm install --frozen-lockfile
cp .env.example .env
```

## Local backend

```bash
pnpm exec supabase start      # Postgres 17, Auth, REST, Realtime, Storage, Studio in Docker
pnpm exec supabase db reset   # applies supabase/migrations, then supabase/seed.sql
pnpm exec supabase status     # prints the API URL, anon key and service role key
```

The local stack uses ports 15430-15439 (`supabase/config.toml`): API on <http://127.0.0.1:15431>,
Postgres on 15432, Studio on <http://127.0.0.1:15434>. `[db] major_version = 17` matches the hosted
project.

A lighter stack is enough for the app and the tests. Keep `storage-api` running, because the avatar
migration needs the storage schema:

```bash
pnpm exec supabase start -x studio,imgproxy,mailpit,logflare,vector,supavisor,edge-runtime,postgres-meta
```

Copy the URL and anon key into `.env`:

```bash
pnpm exec supabase status -o env \
  | sed -n 's/^API_URL=/EXPO_PUBLIC_SUPABASE_URL=/p; s/^ANON_KEY=/EXPO_PUBLIC_SUPABASE_ANON_KEY=/p' > .env
echo EXPO_PUBLIC_DEMO_LOGIN=true >> .env
```

On a phone, replace `127.0.0.1` with your computer's LAN IP.

## Demo data

`supabase db reset` loads `supabase/seed.sql`. It holds 8 users (mostly in Dhaka, plus one in
Toronto and one in London) with 3-6 habits each and about 75 days of check-ins with realistic
gaps. Sign in as **demo@habits.test / habitdemo123**. With `EXPO_PUBLIC_DEMO_LOGIN=true` the login
screen shows a "Use demo account" button. Every seed user has the same password.

| Command | What it does |
| --- | --- |
| `pnpm seed:sql` | rebuilds `supabase/seed.sql` from `scripts/seed/data.mjs` (do not edit the SQL by hand) |
| `pnpm seed:remote` | seeds any project through the Auth admin API and REST. It needs `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in the shell. It can be re-run: users are updated, and their habits and check-ins are replaced with fresh dates ending today |

Check-in dates are relative to the day you seed, so re-run the seed when the demo streaks look stale.

```bash
eval "$(pnpm exec supabase status -o env | grep -E '^(API_URL|SERVICE_ROLE_KEY)=')"
SUPABASE_URL=$API_URL SUPABASE_SERVICE_ROLE_KEY=$SERVICE_ROLE_KEY pnpm seed:remote
```

## App

```bash
pnpm dev            # Metro; open in a development build (press a for Android)
pnpm dev --clear    # after changing .env
```

Expo Go may work for most screens. The app uses a development build (`expo-dev-client`) and @expo/ui
native views, so a dev build is the supported way to run it.

## Checks

```bash
pnpm lint          # eslint (zero warnings) + prettier
pnpm typecheck     # tsc --noEmit
pnpm test          # Jest: date, heatmap, levels, validation, leaderboard, auth helpers, stores
pnpm test:db       # pgTAP: RLS, streaks + xp, reminders, avatars bucket, profiles (needs the stack)
pnpm smoke         # two users through the API: sign up, check in, streaks, isolation (reads .env)
npx expo-doctor
pnpm build         # expo export --platform android: bundles the release JS with Hermes, no Gradle
cd supabase/functions && npx deno@2 check --no-lock --node-modules-dir=none send-reminders/index.ts
```

`pnpm build:web` still exports a web build into `dist/`, but web is not a supported target. The app
ships as an Android APK.

## Reminders locally

The reminder cron job reads two Vault secrets. Create them once (Studio SQL editor):

```sql
select vault.create_secret('http://host.docker.internal:15431', 'project_url');
select vault.create_secret('<service_role key from supabase status>', 'service_role_key');
```

```bash
pnpm exec supabase functions serve send-reminders   # needs the edge-runtime container
```

## Brand assets

`python3 scripts/brand/make-icons.py` redraws the app icon, the adaptive icon (with its monochrome
layer) and the splash marks in `assets/`. It needs Pillow.

## Stop

```bash
pnpm exec supabase stop
```

## If something doesn't work

- **`supabase start` fails on the avatar migration (`schema "storage" does not exist`)**: `storage-api` was excluded with `-x`. Start it without excluding `storage-api`.
- **`inbucket in supabase/config.toml is no longer supported`**: Supabase CLI 3 renamed the section to `[local_smtp]`. Use the CLI through `pnpm exec`, which matches the config.
- **Metro: `TreeFS: Could not add directory ... already exists in the file map`**: stale Metro cache after the node_modules layout changed. Run `pnpm dev --clear`.
- **expo-doctor: `Multiple lock files detected`**: delete the stray `package-lock.json`. pnpm is the package manager.
- **`ERR_PNPM_IGNORED_BUILDS`**: `allowBuilds` in `pnpm-workspace.yaml` lists the packages that may run install scripts. Add the package there if you trust it.
- **`pnpm test:db` fails on counts**: an older test run or `pnpm smoke` left rows behind. Run `pnpm exec supabase db reset`.
- **`supabase start` fails with a Docker error**: Docker isn't running, or ports 15430-15439 are taken. Run `pnpm exec supabase stop` in the other project and try again.
- **App throws "Missing Supabase URL or anon key"**: `.env` is missing, or Metro started before it existed. Restart with `pnpm dev --clear`.
- **`Network request failed` on a phone**: the phone can't reach `127.0.0.1`. Use your LAN IP.
- **Demo login says the password is wrong**: the seed did not run. Run `pnpm exec supabase db reset` (local) or `pnpm seed:remote`.
- **Queries return empty arrays**: RLS is working and there is no session. Sign in first.
- **Streaks don't update live**: check that `habit_logs` is in the `supabase_realtime` publication and that the app subscribed after sign-in.
- **Avatar upload fails with 403**: the file path must start with the user's id (`<uid>/avatar-...`). Check that the `user-avatars` bucket exists (`select * from storage.buckets`).
- **No reminders**: check `select * from cron.job_run_details order by start_time desc limit 5;`, both Vault secrets, `expo_push_token` and `timezone` on the profile, and the send-reminders function logs.
- **Password reset link opens the wrong place**: the redirect URL must be listed under Auth > URL Configuration (`habit-tracker://reset-password`).
