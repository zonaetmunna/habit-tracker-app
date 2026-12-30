// Uploads a release APK to Vercel Blob and points latest.json at it.
//
// Usage: node publish-apk.mjs <apk path> <file name> <version> <versionCode> <commit>
// Needs BLOB_READ_WRITE_TOKEN (the store's read-write token). Uses the @vercel/blob SDK
// because the Vercel CLI also wants an account login, which CI doesn't have.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

import { put } from '@vercel/blob';

const [apkPath, fileName, version, versionCode, commit] = process.argv.slice(2);
if (!apkPath || !fileName || !version || !versionCode || !commit) {
  console.error('usage: publish-apk.mjs <apk path> <file name> <version> <versionCode> <commit>');
  process.exit(1);
}

const apk = await readFile(apkPath);
const common = { access: 'public', addRandomSuffix: false, allowOverwrite: true };

const uploaded = await put(`releases/${fileName}`, apk, {
  ...common,
  contentType: 'application/vnd.android.package-archive',
  multipart: true,
});

const latest = {
  version,
  versionCode: Number(versionCode),
  url: uploaded.url,
  size: apk.length,
  sha256: createHash('sha256').update(apk).digest('hex'),
  minAndroid: '7.0',
  publishedAt: new Date().toISOString(),
  commit,
};

// Short cache so a new release shows up on the landing page within a minute.
await put('latest.json', JSON.stringify(latest, null, 2), {
  ...common,
  contentType: 'application/json',
  cacheControlMaxAge: 60,
});

console.log(`Published ${uploaded.url}`);
console.log(JSON.stringify(latest, null, 2));
