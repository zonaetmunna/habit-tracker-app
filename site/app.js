// Points the download button at the newest APK.
//
// The release workflow uploads each APK to the `habit-tracker-app` Vercel Blob store and rewrites
// latest.json there. Reading it at runtime means a new release shows up here without redeploying
// the site. Without JavaScript, the button keeps the versioned link written into the HTML.
const BLOB = 'https://8pepem9jiwztjuuj.public.blob.vercel-storage.com';

const $ = (id) => document.getElementById(id);

function megabytes(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

async function showLatest() {
  const link = $('apk-link');
  try {
    const response = await fetch(`${BLOB}/latest.json`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`latest.json: ${response.status}`);
    const release = await response.json();
    link.href = release.url;
    link.setAttribute('download', `habit-tracker-${release.version}.apk`);
    link.dataset.state = 'ready';
    $('apk-version').textContent = release.version;
    $('apk-size').textContent = megabytes(release.size);
    $('apk-sha').textContent = release.sha256;
  } catch (error) {
    console.warn('Could not read the latest release', error);
    link.dataset.state = 'unavailable';
    $('apk-size').textContent = 'could not check';
    const note = $('apk-note');
    note.hidden = false;
    note.textContent = 'Could not check for the newest version, so this links to 2.0.0.';
  }
}

// Supabase sends email confirmation links back to this page (it is the project's Site URL).
// Say what happened, then drop the tokens from the address bar. Nothing is stored.
function showAuthResult() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const failed = params.get('error_description');
  const confirmed = params.has('access_token') || params.get('type') === 'signup';
  if (!failed && !confirmed) return;

  const notice = $('auth-notice');
  notice.hidden = false;
  if (failed) {
    notice.dataset.tone = 'error';
    notice.textContent = `That confirmation link did not work: ${failed}. Links work once and expire, so sign up again in the app to get a new one.`;
  } else {
    notice.textContent = 'Your email is confirmed. Open Habit Tracker on your phone and sign in.';
  }
  history.replaceState(null, '', window.location.pathname + window.location.search);
}

showAuthResult();
showLatest();
