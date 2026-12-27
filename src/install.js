// ---- Installing on the home screen, where the game opens full screen without the browser's messages ----
const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), installed = matchMedia('(display-mode: fullscreen)').matches || matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
let askInstall = null, justInstalled = false; const canInstall = () => TOUCH && !installed && !justInstalled && location.protocol !== 'file:';
const refreshTitle = () => { if (screenName === 'title' && document.activeElement.tagName !== 'INPUT') showTitle(); };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); askInstall = e; }); addEventListener('appinstalled', () => { justInstalled = true; askInstall = null; refreshTitle(); });
async function installApp() {
  if (askInstall) { const e = askInstall; askInstall = null; e.prompt(); await e.userChoice; return; }
  // An installed game on an iPhone starts with empty storage. The address it opens with carries the progress over.
  if (IOS) history.replaceState(history.state, '', '#keep=' + packSave());
  const step = (n, t) => `<li><b>${n}</b>${t}</li>`, steps = IOS ? ['Open this page in Safari', 'Tap the Share button', 'Tap “Add to Home Screen”'] : ['Open this page in Chrome', 'Tap the ⋮ menu', 'Tap “Add to Home screen”'];
  show('install', `<div class="panel small"><h2>Install Wawung</h2><ol class="steps">${steps.map((t, i) => step(i + 1, t)).join('')}</ol><button class="main" data-main data-back data-a="back">Done</button></div>`, { back: () => { if (IOS) history.replaceState(history.state, '', location.pathname + location.search); showTitle(); } });
}
const packSave = () => btoa(String.fromCharCode(...new TextEncoder().encode(cloudSave()))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
function unpackSave() {
  const m = location.hash.match(/^#keep=([\w-]+)$/); if (!m || !installed || !isNew(save)) return;
  try { const s = readSave({ save: new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))) }); if (!s) return; const here = {}; for (const k of LOCAL) here[k] = save[k]; const n = Object.assign(newSave(), s); n.lv = s.lv; upgradeSave(n); save = Object.assign(n, here); persist(); } catch (e) {}
}
if (location.protocol !== 'file:') {
  if (IOS) document.querySelector('link[rel=manifest]')?.remove();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
// A thumb that slides in from the edge counts as "back" on many phones. It must not close the game.
if (TOUCH) {
  addEventListener('pointerdown', () => { if (!history.state || !history.state.wawung) history.pushState({ wawung: 1 }, ''); }, true);
  addEventListener('popstate', () => { if (screenName) goBack(); });
}
