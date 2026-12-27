// ---- Phone controls: a joystick under one thumb, buttons under the other ----
// Some phones, many Samsungs among them, report a mouse-like pointer that can hover, so the pointer type alone is not enough.
const TOUCH = navigator.maxTouchPoints > 0 && (matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || Math.min(screen.width, screen.height) < 600), stick = { id: null, x: 0, y: 0, cx: 0, cy: 0 };
const touchUser = () => everyone().find(i => save.ctrl[i] === 'touch') ?? -1;
// A phone has one player on it. The keyboard cannot be the default there.
if (TOUCH) { save.people = 1; if (save.ctrl[0] === 'keys' || save.ctrl[0] === 'mouse') save.ctrl[0] = 'touch'; } else save.ctrl = save.ctrl.map(c => c === 'touch' ? 'keys' : c);
document.body.insertAdjacentHTML('beforeend', `<div id="pad"><div class="zone"></div><div class="stick"><i></i></div><button class="act" aria-label="Action">${icon('tap', 58)}</button><button class="sw" aria-label="Switch cook">${icon('swap', 34)}</button><button class="stop" aria-label="Pause"><b></b></button></div>
  <div id="turn"><div>${icon('again', 60)}<p>Turn your phone sideways</p>${document.documentElement.requestFullscreen ? '<button>Turn it for me</button>' : ''}</div></div>`);
const padEl = $('pad'), stickEl = padEl.querySelector('.stick'), knob = stickEl.firstChild, zone = padEl.querySelector('.zone');
function placeStick(x, y) { stickEl.style.left = x == null ? '' : x + 'px'; stickEl.style.top = y == null ? '' : y + 'px'; stickEl.style.bottom = y == null ? '' : 'auto'; }
function stickOff() { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; stickEl.classList.remove('live'); placeStick(null, null); }
function stickTo(e) {
  const R = 52; let x = e.clientX - stick.cx, y = e.clientY - stick.cy; const d = hyp(x, y);
  // The base follows when the thumb slides far away, so the thumb never leaves the stick.
  if (d > R * 1.5) { stick.cx += x * (1 - R * 1.5 / d); stick.cy += y * (1 - R * 1.5 / d); placeStick(stick.cx, stick.cy); x = e.clientX - stick.cx; y = e.clientY - stick.cy; }
  const k = Math.min(1, R / (hyp(x, y) || 1)); knob.style.transform = `translate(${x * k}px,${y * k}px)`;
  if (hyp(x, y) < 12) { stick.x = stick.y = 0; return; }
  const a = Math.abs(x), b = Math.abs(y); stick.x = a < b * .3 ? 0 : x; stick.y = b < a * .3 ? 0 : y; // nearly straight counts as straight
}
zone.addEventListener('pointerdown', e => { if (stick.id != null) return; stick.id = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch (x) {} stick.cx = e.clientX; stick.cy = e.clientY; placeStick(stick.cx, stick.cy); stickEl.classList.add('live'); stickTo(e); });
zone.addEventListener('pointermove', e => { if (e.pointerId === stick.id) stickTo(e); });
for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(k, e => { if (e.pointerId === stick.id) stickOff(); });
const press = (sel, fn) => { const b = padEl.querySelector(sel); b.addEventListener('pointerdown', e => { e.preventDefault(); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 110); fn(); }); };
press('.act', () => { acts[touchUser()] = true; }); press('.sw', () => { sws[touchUser()] = true; }); press('.stop', () => { if (G && !screenName) pause(); });
// Stop the page from scrolling, zooming or going back while thumbs are on the controls.
padEl.addEventListener('touchstart', e => e.preventDefault(), { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (TOUCH && e.target.tagName !== 'INPUT') e.preventDefault(); });
for (const k of ['touchend', 'click']) addEventListener(k, () => audioOn(), true);
let padOn = null;
function padShow() {
  const live = !!G && !screenName && touchUser() >= 0, k = live + '|' + (live && G.solo) + '|' + !!save.lefty; if (k === padOn) return; padOn = k;
  padEl.className = (live ? 'on ' : '') + (live && G.solo ? 'solo ' : '') + (save.lefty ? 'lefty' : ''); if (!live) stickOff(); else paintIcons(padEl);
}
// Fill the screen and stay sideways where the phone allows it. Browsers show their own message each time; the installed game is already full screen and needs none of this.
function goFull() { if (!TOUCH || installed || document.fullscreenElement) return; try { const p = document.documentElement.requestFullscreen({ navigationUI: 'hide' }); if (p) p.then(() => screen.orientation.lock('landscape')).catch(() => {}); } catch (e) {} }
{ const b = $('turn').querySelector('button'); if (b) b.onclick = goFull; }
let awake = null;
const stayAwake = () => { if (!TOUCH || document.hidden || (awake && !awake.released)) return; try { navigator.wakeLock.request('screen').then(l => { awake = l; }).catch(() => {}); } catch (e) {} };
const upright = matchMedia('(orientation: portrait)'); upright.addEventListener('change', () => { if (TOUCH && upright.matches && G && !screenName && !isGuest()) pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { clearKeys(); stickOff(); if (G && !screenName && !isGuest()) pause(); } else { stayAwake(); if (ac && ac.state !== 'running') ac.resume(); } });
if (TOUCH) document.body.classList.add('touch');
