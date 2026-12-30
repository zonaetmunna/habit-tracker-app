# Deployment

The app ships as a signed Android release APK. Supabase is the whole backend. A small landing page
links to the APK. There is no web version of the app.

## Where each part runs

| Part | Where | Notes |
| --- | --- | --- |
| Database, Auth, Storage, Realtime, Edge Function | Supabase project **habit-tracker-app**, ref `azxltepamzorujgeqooq`, region ap-southeast-1 (Singapore), Postgres 17.12 | API URL `https://azxltepamzorujgeqooq.supabase.co` |
| Android app | Release APK built by GitHub Actions, stored on Vercel Blob | package `com.zonaetmunna.habittracker`, version `2.0.0`, versionCode `1` (both in `app.json`) |
| Landing page | <https://habit-tracker-app-zonaetmunna.vercel.app> | marketing page with the APK download link |
| Push delivery | Expo push service | called by the `send-reminders` Edge Function |

```mermaid
flowchart LR
  Phone[Android phone<br/>release APK] -->|HTTPS, anon key + user JWT| API[Supabase API<br/>azxltepamzorujgeqooq.supabase.co]
  API --> PG[(Postgres 17<br/>RLS, views, triggers)]
  API --> ST[Storage<br/>user-avatars bucket]
  PG -.->|realtime: habit_logs| Phone
  Cron[pg_cron every 15 min] -->|pg_net + service key from Vault| Fn[Edge Function<br/>send-reminders]
  Fn --> PG
  Fn --> Expo[Expo push API] --> Phone
  Land[Landing page on Vercel] -->|download| Blob[APK on Vercel Blob]
  GHA[GitHub Actions] -->|build + sign APK| Blob
```

## Android APK

GitHub Actions builds and signs the APK and uploads it to Vercel Blob. The landing page links to
it. The pipeline is maintained outside this doc; the app side is ready for it:

- `app.json` sets the name ("Habit Tracker"), `android.package`, `version`, `android.versionCode`,
  the adaptive icon (with a monochrome layer for themed icons) and the splash screen
  (`expo-splash-screen` plugin, light and dark).
- `eas.json` uses `appVersionSource: local`, so `app.json` holds the version. Bump `version` and
  `versionCode` in `app.json` for each release.
- `allowBackup` is off, so a restored phone never carries over a signed-in session. The camera,
  microphone, storage and overlay permissions are removed, because the photo picker needs none
  of them.
- `EXPO_PUBLIC_*` values are inlined when the JS bundle is built, so the build job must set them
  (see below). `pnpm build` (`expo export --platform android`) checks that the release bundle
  compiles without Gradle.

## Environment variables and who sets them

| Name | Set where | By whom | Value |
| --- | --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | APK build job (GitHub Actions variable) | maintainer | `https://azxltepamzorujgeqooq.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | APK build job (GitHub Actions secret) | maintainer | anon key from Supabase > Project Settings > API (public by design, protected by RLS) |
| `EXPO_PUBLIC_DEMO_LOGIN` | APK build job | maintainer | `true` for the portfolio build, so the login screen offers the demo account |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | your shell only, when running `pnpm seed:remote` | maintainer | never commit these, never put them in the app |
| `EXPO_ACCESS_TOKEN` | Supabase function secret | maintainer | only if Expo push security is on |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` inside the Edge Function | injected by Supabase | Supabase | automatic |

Real values live in `~/env-notes/habit-tracker-app.env` on the maintainer's machine, outside git.

## First deploy of the backend

Run these from the repo root with the Supabase CLI logged in (`pnpm exec supabase login`):

```bash
pnpm exec supabase link --project-ref azxltepamzorujgeqooq
pnpm exec supabase db push                       # applies supabase/migrations (6 files)
pnpm exec supabase functions deploy send-reminders
pnpm exec supabase secrets set EXPO_ACCESS_TOKEN=...   # only if Expo push security is on
```

Then, in the dashboard SQL editor, create the two Vault secrets that the reminder cron job reads:

```sql
select vault.create_secret('https://azxltepamzorujgeqooq.supabase.co', 'project_url');
select vault.create_secret('<service_role key>', 'service_role_key');
```

Auth settings (Dashboard > Authentication > URL Configuration):

- **Site URL**: `https://habit-tracker-app-zonaetmunna.vercel.app`. Confirmation emails land here.
- **Redirect URLs**: `habit-tracker://reset-password`. The password reset email opens the app on
  this screen.
- Email confirmation is on by default for hosted projects. New users get "check your email" after
  signing up and can sign in once they confirm. The seeded users are already confirmed.

## Seeding the hosted project

```bash
SUPABASE_URL=https://azxltepamzorujgeqooq.supabase.co \
SUPABASE_SERVICE_ROLE_KEY=<service role key> \
pnpm seed:remote
```

The script is safe to re-run. It creates or updates the 8 seed users (password `habitdemo123`) and
replaces their habits, check-ins and follows with fresh dates ending today. XP comes from the check-in
trigger. Re-run it every few weeks so the demo streaks stay current. It never touches real users.

## Updating

- **Schema**: add a migration in `supabase/migrations`, run `pnpm test:db` locally, then
  `pnpm exec supabase db push`.
- **Edge Function**: `pnpm exec supabase functions deploy send-reminders`.
- **App**: bump `version` and `versionCode` in `app.json`, then run the APK pipeline. Phones
  install the new APK over the old one only if it has the same signing key and a higher versionCode.

## Rollback

- **App**: point the landing page back at the previous APK on Vercel Blob. Keep old APKs and the
  signing keystore.
- **Database**: migrations only go forward. Write a new migration that reverses the change and push
  it. For data loss, use the dashboard backups (the free plan keeps daily backups for a short time;
  check Database > Backups).
- **Edge Function**: check out the previous commit and deploy the function again.

## Logs

- Postgres, Auth, Storage and API logs: Dashboard > Logs.
- Reminder runs: `select * from cron.job_run_details order by start_time desc limit 20;`
- Edge Function: Dashboard > Edge Functions > send-reminders > Logs.
- App crashes on a phone: `adb logcat | grep -i ReactNativeJS` with the phone plugged in.

## Free plan limits

- A project **pauses after 7 days without activity**. Open the dashboard and restore it. The first
  request after that is slow. The app shows a network error until the project is back.
- **500 MB database** and 1 GB file storage. Avatars are capped at 2 MB each by the bucket.
- **2 free projects** per organization.
- Edge Function calls and realtime connections have monthly quotas. The 15-minute reminder cron job
  uses about 3,000 calls a month.
