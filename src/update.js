// src/update.js
// Loads a new version by itself, but never while somebody is typing or has text here.
/* global VERSION */

const CHECK_EVERY = 15 * 60 * 1000;
const QUIET = 30 * 1000; // no touch for this long counts as "nobody is typing"
const RELOAD_GAP = 10 * 60 * 1000; // a reload that did not help is not repeated at once
const NOTICE_FOR = 5000;

let waitingVersion = null;
let lastTouch = -Infinity;

const now = () => performance.now();

function mayReload() {
  const hasText = [...document.querySelectorAll('textarea')].some(field => field.value !== '');
  return !hasText && now() - lastTouch > QUIET;
}

// Storage can be blocked. Then there is no protection against a reload loop, so no reload.
function reloadOnce() {
  try {
    if (Date.now() - Number(sessionStorage.getItem('worcoderReloadedAt')) < RELOAD_GAP) return;
    sessionStorage.setItem('worcoderReloadedAt', String(Date.now()));
    sessionStorage.setItem('worcoderUpdatedFrom', VERSION);
  } catch (error) {
    return;
  }
  location.reload();
}

function showNotice(text) {
  const notice = document.getElementById('updateNotice');
  notice.textContent = text;
  notice.hidden = !text;
}

function applyUpdate() {
  if (!waitingVersion) return;
  if (mayReload()) {
    reloadOnce();
  } else {
    showNotice(`Version ${waitingVersion} is ready. It loads when both fields are empty.`);
  }
}

async function checkVersion() {
  try {
    const response = await fetch('version.json', { cache: 'no-store' });
    if (!response.ok) return;
    const { version } = await response.json();
    const wasWaiting = waitingVersion !== null;
    waitingVersion = version && version !== VERSION ? version : null;
    if (wasWaiting && !waitingVersion) showNotice(''); // that release was taken back
  } catch (error) {
    return; // offline: keep the version that works
  }
  applyUpdate();
}

function greetAfterUpdate() {
  try {
    const from = sessionStorage.getItem('worcoderUpdatedFrom');
    sessionStorage.removeItem('worcoderUpdatedFrom');
    if (!from || from === VERSION) return;
  } catch (error) {
    return;
  }
  showNotice(`Updated to version ${VERSION}`);
  setTimeout(() => { if (!waitingVersion) showNotice(''); }, NOTICE_FOR);
}

export function startUpdates() {
  document.getElementById('version').textContent = `Version ${VERSION}`;
  ['input', 'keydown', 'pointerdown', 'focusin', 'compositionstart'].forEach(type => {
    document.addEventListener(type, () => { lastTouch = now(); }, { passive: true });
  });
  greetAfterUpdate();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' })
      .catch(error => console.error('ServiceWorker registration failed:', error));
  }

  checkVersion();
  setInterval(checkVersion, CHECK_EVERY);
  setInterval(applyUpdate, 10 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkVersion(); });
  window.addEventListener('online', checkVersion);
}
