// Who controls what: each person has a device in save.ctrl ('keys', 'mouse', 'touch' or 'pad0' to 'pad3') and their own keys in save.keys.
const DEFKEYS = [
  { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', act: 'Space', sw: 'KeyE' }, { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', act: 'Enter' },
  { up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', act: 'KeyO' }, { up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', act: 'Numpad0' }];
const defKeys = () => JSON.parse(JSON.stringify(DEFKEYS));
// Older saves have two people and no switch key. Keys people chose themselves always win over new defaults.
function fillKeys(old) {
  const out = (old || []).map(k => ({ ...k })), used = new Set(out.flatMap(k => Object.values(k))), spare = 'QERTYUOPFGHZXCVBN'.split('').map(c => 'Key' + c);
  defKeys().forEach((d, i) => { const k = out[i] = out[i] || {}; for (const a in d) if (!k[a]) { k[a] = used.has(d[a]) ? spare.find(c => !used.has(c)) : d[a]; used.add(k[a]); } });
  return out;
}
const everyone = () => [...Array(save.people).keys()];
const usesKeys = i => save.ctrl[i] === 'keys', padOf = i => save.ctrl[i].startsWith('pad') ? +save.ctrl[i].slice(3) : -1;
const mouseUser = () => everyone().find(i => save.ctrl[i] === 'mouse') ?? -1;
const padList = () => { try { return [...navigator.getGamepads()]; } catch (e) { return []; } };
const padLost = i => padOf(i) >= 0 && !padList()[padOf(i)];
// One mouse, and one person per controller. Whoever had it goes back to keys.
function setDevice(i, kind) {
  let d = kind;
  if (kind === 'pad') { const cur = padOf(i), here = padList().flatMap((g, n) => g ? [n] : []), free = (here.length ? here : [0, 1, 2, 3]).filter(n => n === cur || !everyone().some(j => j !== i && padOf(j) === n)); d = 'pad' + (free.length ? free[(free.indexOf(cur) + 1) % free.length] : 0); }
  if (d !== 'keys') save.ctrl.forEach((c, j) => { if (j !== i && c === d) save.ctrl[j] = 'keys'; });
  save.ctrl[i] = d; persist();
}

const held = {}; let acts = [], sws = [], rebind = null, lockUntil = 0;
const mouse = { x: null, y: 0, order: null };
const clearKeys = () => { for (const k in held) held[k] = false; acts = []; sws = []; mouse.order = null; };
function goBack() { if (screenName === 'pause') resume(); else if (screenName === 'comic') comicEnd(); else if (screenName === 'ready') { if (!isGuest()) leave(current); } else if (screenName === 'map') goHome(); else if (G && !screenName) pause(); else if (['book', 'settings', 'shop', 'room', 'poster', 'medals', 'install'].includes(screenName)) click(ui.querySelector('[data-back]')); }
addEventListener('keydown', e => {
  audioOn();
  if (rebind) { e.preventDefault(); if (e.code !== 'Escape' && !/^(Shift|Control|Alt|Meta|Tab|CapsLock|NumLock|KeyM$|F\d)/.test(e.code)) setKey(rebind[0], rebind[1], e.code); rebind = null; showSettings(); return; }
  if (e.target.tagName === 'INPUT') { if (e.code === 'Enter' || e.code === 'Escape') { e.preventDefault(); e.target.blur(); } return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (save.keys.some(k => Object.values(k).includes(e.code)) || /^(Space|Enter|NumpadEnter|Arrow)/.test(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyM') { save.mute = !save.mute; if (master) master.gain.value = save.mute ? 0 : .5; persist(); return; }
  if (e.code === 'Escape') { goBack(); return; }
  held[e.code] = true;
  if (screenName) { menuKey(e.code); return; }
  for (const i of everyone()) if (usesKeys(i)) { if (save.keys[i].act === e.code) acts[i] = true; if (save.keys[i].sw === e.code) sws[i] = true; }
});
addEventListener('keyup', e => { held[e.code] = false; });
addEventListener('blur', () => { clearKeys(); if (G && !screenName && !isGuest()) pause(); });
function setKey(p, a, code) { for (const k of save.keys) for (const n in k) if (k[n] === code) k[n] = save.keys[p][a]; save.keys[p][a] = code; persist(); }
const click = b => b && b.click();

// ---- Menus, for keys and controllers ----
function menuKey(code) {
  if (performance.now() < lockUntil) return;
  if (screenName === 'ready') { for (const i of everyone()) if (usesKeys(i) && save.keys[i].act === code) click($('rd' + i)); return; }
  if (code === 'Enter' || code === 'NumpadEnter' || code === 'Space' || save.keys.some(k => k.act === code)) return menuOk();
  for (const k of save.keys) for (const d of ['up', 'down', 'left', 'right']) if (k[d] === code) return menuMove(d);
}
function menuOk() { if (screenName === 'comic') return comicNext(); const cur = document.activeElement; click(ui.contains(cur) && cur.tagName === 'BUTTON' ? cur : ui.querySelector('[data-main],.main')); }
function menuMove(d) {
  if (screenName === 'comic') { if (d === 'right') comicNext(); return; }
  const [dx, dy] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d], items = [...ui.querySelectorAll('button:not(:disabled)')], cur = document.activeElement;
  if (!items.includes(cur)) { const b = ui.querySelector('[data-main],.main') || items[0]; if (b) b.focus(); return; }
  const a = cur.getBoundingClientRect(); let best = null, bd = 1e9;
  for (const b of items) { if (b === cur) continue; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - a.left - a.width / 2, y = r.top + r.height / 2 - a.top - a.height / 2, f = x * dx + y * dy, s = Math.abs(x * dy) + Math.abs(y * dx); if (f > 4 && f + s * 2 < bd) { bd = f + s * 2; best = b; } }
  if (best) best.focus();
}

// ---- Controllers ----
const pads = [];
function pollPads() {
  padList().forEach((g, n) => {
    if (!g) { pads[n] = null; return; }
    const first = !pads[n], was = pads[n] || { b: [] }, b = g.buttons.map(k => k.pressed), hit = k => b[k] && !was.b[k] && !first, ax = v => Math.abs(v || 0) > .4 ? Math.sign(v) : 0;
    const x = (b[15] ? 1 : 0) - (b[14] ? 1 : 0) || ax(g.axes[0]), y = (b[13] ? 1 : 0) - (b[12] ? 1 : 0) || ax(g.axes[1]), far = Math.hypot(g.axes[0] || 0, g.axes[1] || 0) > .35;
    pads[n] = { b, x, y, mx: x && (b[14] || b[15]) || !far ? x : g.axes[0], my: y && (b[12] || b[13]) || !far ? y : g.axes[1] };
    const who = everyone().find(i => padOf(i) === n) ?? -1; if (hit(9)) { goBackOrPause(); return; }
    if (G && !screenName) { if (who >= 0) { if (hit(0) || hit(1) || hit(2) || hit(3)) acts[who] = true; if (hit(4) || hit(5)) sws[who] = true; } return; }
    if (performance.now() < lockUntil) return;
    if (hit(0)) { audioOn(); if (screenName === 'ready') { if (who >= 0) click($('rd' + who)); } else menuOk(); }
    else if (hit(1)) goBack(); else if (!first && x && x !== was.x) menuMove(x > 0 ? 'right' : 'left'); else if (!first && y && y !== was.y) menuMove(y > 0 ? 'down' : 'up');
  });
  if (G && !screenName && everyone().some(padLost)) pause();
}
const goBackOrPause = () => { if (screenName === 'pause' || (G && !screenName)) goBack(); else if (screenName && screenName !== 'ready') menuOk(); };
for (const k of ['gamepadconnected', 'gamepaddisconnected']) addEventListener(k, () => { if (screenName === 'settings') showSettings(); else if (screenName === 'ready') startReady(current); });

// ---- Mouse: the cook walks to the pointer, a click uses what is under it ----
addEventListener('pointermove', e => { if (mouseUser() < 0) return; const r = $('stage').getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * 960 - OX; mouse.y = (e.clientY - r.top) / r.height * 540 - OY; });
addEventListener('contextmenu', e => { if (G && !screenName) e.preventDefault(); });
addEventListener('pointerdown', e => {
  audioOn(); const who = mouseUser(); if (!G || screenName || who < 0) return; e.preventDefault();
  if (e.button === 2) { sws[who] = true; return; } if (e.button) return;
  const p = G.p[cookOf(G, who)], at = { x: mouse.x, y: mouse.y }, tl = underMouse(), set = o => { mouse.order = Object.assign(o, { t: G.t }); };
  const f = G.floor.find(f => hyp(f.x - at.x, f.y - at.y) < 26 && (!p.hold || (p.hold.t === 'plate' && f.it.t !== 'plate' && canAdd(G, p.hold, f.it.t))));
  if (f) set({ floor: f }); else if (walkable(G, tl)) { if (p.hold) set({ toss: at }); else mouse.order = null; }
  else if (route(p, tl, at).ok) set({ tile: tl }); else if (p.hold) set({ toss: { x: (tl.x + .5) * T, y: (tl.y + .5) * T } });
});
const underMouse = () => tileAt(G, clamp(mouse.x, 1, COLS * T - 1), clamp(mouse.y, 1, ROWS * T - 1));
// Shortest way to a tile, or to the closest place a cook can stand. ok is false when it cannot be reached.
function route(p, tl, at) {
  const sx = Math.floor(p.x / T), sy = Math.floor(p.y / T), key = (x, y) => y * COLS + x, prev = new Map([[key(sx, sy), -1]]), dist = new Map([[key(sx, sy), 0]]), q = [[sx, sy]], mid = v => (v + .5) * T;
  for (let n = 0; n < q.length; n++) { const [x, y] = q[n]; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = G.grid[y + b] && G.grid[y + b][x + a], k = key(x + a, y + b); if (t && walkable(G, t) && !dist.has(k)) { dist.set(k, dist.get(key(x, y)) + 1); prev.set(k, key(x, y)); q.push([x + a, y + b]); } } }
  let end = null, ok = true;
  if (dist.has(key(tl.x, tl.y))) end = { k: key(tl.x, tl.y), x: clamp(at.x, mid(tl.x) - 11, mid(tl.x) + 11), y: clamp(at.y, mid(tl.y) - 11, mid(tl.y) + 11) };
  else if (!walkable(G, tl)) for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = tl.x + a, y = tl.y + b, k = key(x, y); if (x < 0 || x >= COLS || !dist.has(k)) continue; const d = dist.get(k) + hyp(mid(x) - p.x, mid(y) - p.y) / 999; if (!end || d < end.d) end = { k, d, x: mid(x) - a * 8, y: mid(y) - b * 8 }; }
  if (!end) { ok = false; let bd = 1e9; for (const [x, y] of q) { const d = hyp(mid(x) - at.x, mid(y) - at.y); if (d < bd) { bd = d; end = { k: key(x, y), x: mid(x), y: mid(y) }; } } }
  const way = []; for (let k = end.k; k !== -1; k = prev.get(k)) way.push({ x: mid(k % COLS), y: mid(Math.floor(k / COLS)) }); way[0] = end; if (way.length > 1) way.pop();
  return { ok, end, way };
}
function clearWay(p, to) { const d = hyp(to.x - p.x, to.y - p.y), n = Math.ceil(d / 6); for (let i = 1; i <= n; i++) if (blocked(G, p.x + (to.x - p.x) * i / n, p.y + (to.y - p.y) * i / n)) return false; return true; }
function mouseInput(who) {
  const out = { x: 0, y: 0, act: false }; if (mouse.x == null) return out;
  const p = G.p[cookOf(G, who)], look = (x, y) => { const d = hyp(x - p.x, y - p.y); if (d > 4) out.face = { x: (x - p.x) / d, y: (y - p.y) / d }; }, mid = t => [(t.x + .5) * T, (t.y + .5) * T];
  let o = mouse.order; if (o && (G.t - o.t > 6 || (o.floor && !G.floor.includes(o.floor)))) o = mouse.order = null;
  if (o && o.toss) { mouse.order = null; out.aim = { toss: o.toss }; look(o.toss.x, o.toss.y); out.act = hyp(o.toss.x - p.x, o.toss.y - p.y) > 24; return out; }
  if (o && (o.tile ? hyp(mid(o.tile)[0] - p.x, mid(o.tile)[1] - p.y) < REACH - 4 : hyp(o.floor.x - p.x, o.floor.y - p.y) < 34)) { mouse.order = null; out.aim = o.tile ? { tile: o.tile } : { floor: o.floor }; look(...(o.tile ? mid(o.tile) : [o.floor.x, o.floor.y])); out.act = true; return out; }
  const at = o && o.floor ? o.floor : mouse, tl = o && o.tile ? o.tile : o && o.floor ? tileAt(G, at.x, at.y) : underMouse(), r = route(p, tl, at), solid = !walkable(G, tl);
  out.aim = solid && r.ok ? { tile: tl } : { toss: { x: at.x, y: at.y } };
  // On slippery floors brake early.
  const slip = (hasEv(G, 'rain') || G.loc.id === 'ais') && !G.c.grip ? .26 : .03, px = p.x + p.vx * slip, py = p.y + p.vy * slip;
  if (hyp(r.end.x - px, r.end.y - py) < 6 && hyp(r.end.x - p.x, r.end.y - p.y) < 12) { if (solid) look(...mid(tl)); else look(at.x, at.y); return out; }
  const to = r.way.find(w => clearWay(p, w)) || r.way[r.way.length - 1]; out.x = to.x - px; out.y = to.y - py; return out;
}

function readInput(i) {
  if (save.ctrl[i] === 'net') return netInput(i);
  let o; const n = padOf(i), k = save.keys[i];
  if (n >= 0) { const g = pads[n]; o = g ? { x: g.mx, y: g.my } : { x: 0, y: 0 }; } else if (save.ctrl[i] === 'touch') o = { x: stick.x, y: stick.y }; else if (usesKeys(i)) o = { x: (held[k.right] ? 1 : 0) - (held[k.left] ? 1 : 0), y: (held[k.down] ? 1 : 0) - (held[k.up] ? 1 : 0) }; else o = mouseInput(i);
  if (acts[i]) o.act = true; o.act = !!o.act; o.sw = !!sws[i]; acts[i] = sws[i] = false; return o;
}
