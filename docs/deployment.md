# Deployment

The app ships as a signed Android release APK. Supabase is the whole backend. A small landing page
links to the APK. There is no web version of the app.

## Where each part runs

| Part | Where | Notes |
| --- | --- | --- |
| Database, Auth, Storage, Realtime, Edge Function | Supabase project **habit-tracker-app**, ref `azxltepamzorujgeqooq`, region ap-southeast-1 (Singapore), Postgres 17.12 | API URL `https://azxltepamzorujgeqooq.supabase.co` |
| Android app | Release APK built by GitHub Actions, stored on Vercel Blob | package `com.zonaetmunna.habittracker`, version `2.0.0`, versionCode `1` (both in `app.json`) |
| Landing page | <https://habit-tracker-app-zonaetmunna.vercel.app> | marketing page with the APK download link |
| Push delivery | Expo push service | called by the `send-reminders` Edge Function; **not working on Android yet**, see [Push reminders on Android](#push-reminders-on-android) |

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

**Why an APK and not the Play Store or a web demo:** this is a portfolio app. A signed APK on a
public download link lets anyone install the real native build in a minute, with no store review
or developer account fee. The app is built for phones (native tabs, time picker, photo picker), so
there is no web version to host.

### How a release is built

`.github/workflows/android-apk.yml` runs on GitHub Actions:

1. Install with pnpm, run the Jest tests.
2. `expo prebuild --platform android --clean` generates the native project. The config plugin
   `plugins/withAndroidReleaseSigning.js` adds a `release` signing config that reads
   `ANDROID_KEYSTORE_FILE`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and
   `ANDROID_KEY_PASSWORD` from the environment (without them, release builds fall back to the
   debug key, which is fine on a laptop).
3. The upload key is decoded from the `ANDROID_KEYSTORE_BASE64` secret into the runner's temp
   folder, never into the repo.
4. `./gradlew assembleRelease` for `armeabi-v7a`, `arm64-v8a` (phones) and `x86_64` (emulators).
   The `EXPO_PUBLIC_*` values are set on this step only, because the JS bundle is built here.
5. `apksigner verify` checks the signature and fails the job if the debug key signed it.
6. The APK is kept as a build artifact for 14 days.
7. **On a `mobile-v*` tag only:** the APK goes to the Vercel Blob store `habit-tracker-app`
   (`releases/habit-tracker-<version>.apk`), and `latest.json` at the store root is rewritten with
   the version, versionCode, URL, size in bytes, SHA-256, minimum Android version, publish time
   and commit. The landing page reads `latest.json`, so publishing needs no site deploy.

The upload uses `.github/scripts/publish-apk.mjs` with the `@vercel/blob` SDK, not the Vercel CLI:
the CLI also asks for an account login even when it has the store token, which CI doesn't have.
The same script works from a laptop:

```bash
mkdir -p /tmp/blob && cp .github/scripts/publish-apk.mjs /tmp/blob && cd /tmp/blob
npm init -y >/dev/null && npm install @vercel/blob@3.0.1
BLOB_READ_WRITE_TOKEN=... node publish-apk.mjs <apk> <file name> <version> <versionCode> <commit>
```

Release 2.0.0 was published this way from the maintainer's machine, from the APK that the
`mobile-v2.0.0` tag run built and signed, because that run still used the CLI.

Run the workflow by hand (Actions > Android APK > Run workflow) to get a test APK without
publishing it. A full build takes about 25-30 minutes, most of it Gradle.

### Releasing a new version

1. Bump `version` and `android.versionCode` in `app.json` (phones only install an update with the
   same signing key and a higher versionCode).
2. Commit, push, then tag:
   `git tag -a mobile-v2.1.0 -m "Habit Tracker 2.1.0" && git push origin mobile-v2.1.0`.
3. Check the run, then `curl https://8pepem9jiwztjuuj.public.blob.vercel-storage.com/latest.json`.

### The upload key

The keystore is `~/env-notes/keystores/habit-tracker-app-release.jks` on the maintainer's machine
(PKCS12, RSA 4096, alias `habittracker-release`); its password is in
`~/env-notes/habit-tracker-app.env`. **Back it up.** Losing it means existing installs can't be
updated: a new key forces users to uninstall first.

### GitHub secrets

| Secret | What it is |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | the keystore file, base64 encoded |
| `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_PASSWORD` | keystore and key password |
| `ANDROID_KEY_ALIAS` | `habittracker-release` |
| `BLOB_READ_WRITE_TOKEN` | read-write token of the `habit-tracker-app` Blob store |

### App settings that matter for the release

- `app.json` sets the name ("Habit Tracker"), `android.package`, `version`, `android.versionCode`,
  the adaptive icon (with a monochrome layer for themed icons) and the splash screen
  (`expo-splash-screen` plugin, light and dark).
- `allowBackup` is off, so a restored phone never carries over a signed-in session. The camera,
  microphone, storage and overlay permissions are removed, because the photo picker needs none
  of them.

## Landing page

`site/` is a static page (HTML, CSS, two small scripts, self-hosted fonts) on the Vercel project
`habit-tracker-app`, root directory `site`, no build step. It shows emulator screenshots of the
release build, the download button, a QR code for desktop visitors, install steps, the demo
account and known limits. `app.js` fetches `latest.json` from the Blob store (no-store) to fill in
the link, version, size and SHA-256; if that fails it links to 2.0.0. Supabase's Site URL is this
page, so email confirmation links land here and the page shows a short "email confirmed, open
the app" note. Pushing to `main` deploys it.

## Push reminders on Android

The `send-reminders` function sends through the Expo push service, which delivers to Android via
Firebase Cloud Messaging (FCM). FCM is not set up for this app, so an Android phone can't get a
push token. `lib/push-support.ts` keeps push off on Android until `app.json` sets
`android.googleServicesFile`: the app doesn't ask for notification permission, and the reminder
field says reminders are not switched on in this build. The reminder time is still saved.

To turn push on:

1. Create a Firebase project, add an Android app with package `com.zonaetmunna.habittracker`,
   and download `google-services.json` into the repo root.
2. Set `"googleServicesFile": "./google-services.json"` under `expo.android` in `app.json`.
3. In Firebase, create an FCM V1 service account key and upload it to the Expo project (id in
   `app.json` > `extra.eas.projectId`) under Credentials > Android > FCM V1 service account key.
4. Release a new APK (bump the versionCode), sign in on a phone and check `profiles.expo_push_token`
   is filled in.

## Environment variables and who sets them

| Name | Set where | By whom | Value |
| --- | --- | --- | --- |
| `EXPO_PUBLIC_SUPABASE_URL` | `android-apk.yml`, Gradle step | maintainer | `https://azxltepamzorujgeqooq.supabase.co` |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | `android-apk.yml`, Gradle step | maintainer | the project's publishable key (Supabase > Project Settings > API keys). Public by design: it ships inside the APK and row level security protects the data |
| `EXPO_PUBLIC_DEMO_LOGIN` | `android-apk.yml`, Gradle step | maintainer | `true` for the portfolio build, so the login screen offers the demo account |
| `ANDROID_KEYSTORE_*`, `ANDROID_KEY_*`, `BLOB_READ_WRITE_TOKEN` | GitHub secrets | maintainer | see [GitHub secrets](#github-secrets) |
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

Use the **legacy `service_role` JWT** (API keys > Legacy API keys), not the new `sb_secret_` key.
The function is deployed with `verify_jwt = true`, so the gateway needs a JWT, and the function
compares the bearer token with the `SUPABASE_SERVICE_ROLE_KEY` Supabase injects, which is that JWT.

Auth settings (Dashboard > Authentication > URL Configuration):

- **Site URL**: `https://habit-tracker-app-zonaetmunna.vercel.app`. Confirmation emails land here.
- **Redirect URLs**: `habit-tracker://**` and `https://habit-tracker-app-zonaetmunna.vercel.app/**`.
  The password reset email opens the app on its reset screen. Password minimum length is 8.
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
Use the project's secret key (or the legacy service_role key) as `SUPABASE_SERVICE_ROLE_KEY`.

Check-ins go in batches of 40: each one fires a trigger that recomputes the user's streaks, and
bigger batches hit the hosted statement timeout.

## Updating

- **Schema**: add a migration in `supabase/migrations`, run `pnpm test:db` locally, then
  `pnpm exec supabase db push`.
- **Edge Function**: `pnpm exec supabase functions deploy send-reminders`.
- **App**: see [Releasing a new version](#releasing-a-new-version).
- **Landing page**: push to `main`; Vercel deploys `site/`.

## Rollback

- **App**: old APKs stay in the Blob store under `releases/`. Re-run the workflow on the previous
  `mobile-v*` tag, or upload a `latest.json` that points at the older file. Phones that already
  installed the newer versionCode must uninstall to go back.
- **Landing page**: Vercel > Deployments > promote the previous deployment.
- **Database**: migrations only go forward. Write a new migration that reverses the change and push
  it. For data loss, use the dashboard backups (the free plan keeps daily backups for a short time;
  check Database > Backups).
- **Edge Function**: check out the previous commit and deploy the function again.

## Logs

- Postgres, Auth, Storage and API logs: Dashboard > Logs.
- Reminder runs: `select * from cron.job_run_details order by start_time desc limit 20;`
- Edge Function: Dashboard > Edge Functions > send-reminders > Logs.
- App crashes on a phone: `adb logcat | grep -i ReactNativeJS` with the phone plugged in.
- APK builds: GitHub > Actions > Android APK (the signer check prints the certificate).
- Landing page: Vercel project `habit-tracker-app` > Deployments.

## Free plan limits

- A project **pauses after 7 days without activity**. Open the dashboard and restore it. The first
  request after that is slow. The app shows a network error until the project is back.
- **500 MB database** and 1 GB file storage. Avatars are capped at 2 MB each by the bucket.
- **2 free projects** per organization.
- Edge Function calls and realtime connections have monthly quotas. The 15-minute reminder cron job
  uses about 3,000 calls a month.
- **Vercel Blob (Hobby)**: storage and data transfer are capped per month; each download is the
  full APK (about 75 MB), so heavy traffic would use the transfer quota first.
