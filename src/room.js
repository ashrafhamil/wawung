// ---- Rooms: one device runs the game, the others send their moves and draw what it reports ----
// room: { host, code, me (seat), all (host: guests), st (last room state), base (parts of the save that must come back) }
// Guests with w only watch: they have no seat. room.watch is the same wish on the guest's side.
const PROTO = 2, MAXP = 4, MAXW = 4; let room = null, roomNote = '', typed = '';
const isGuest = () => !!room && !room.host, mySeats = () => !room ? everyone() : room.me < 0 ? [] : [room.me], players = () => room.all.filter(m => !m.w), watchers = () => room.all.filter(m => m.w && m.on);
const num = (v, a, b) => clamp(Number.isFinite(+v) ? +v : 0, a, b), int = (v, a, b) => Math.round(num(v, a, b)), list = v => Array.isArray(v) ? v : [];
const cleanName = s => String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, '').slice(0, 10);
const cleanLook = o => { o = o || {}; return { hair: int(o.hair, 0, HAIRS - 1), skin: int(o.skin, 0, SKINS.length - 1), shirt: int(o.shirt, 0, SHIRTS.length - 1), hat: HATS.some(h => h.id === o.hat) ? o.hat : 'none' }; };
// Everything that arrives from another device is checked before it is used.
function cleanCfg(o) {
  const d = baseCfg({}), out = {}; o = o || {}; for (const k in d) if (typeof d[k] === 'number') out[k] = num(o[k] == null ? d[k] : o[k], 0, 1e9); else if (typeof d[k] === 'boolean') out[k] = !!o[k];
  const from = (l, v, e) => l.some(x => x.id === v) ? v : e; out.loc = from(LOCS, o.loc, 'kampung'); out.event = from(EVENTS, o.event, 'calm'); out.event2 = from(EVENTS, o.event2, null); out.perk = from(PERKS, o.perk, null); out.city = from(CITIES, o.city, 'kk');
  out.menu = list(o.menu).filter(m => RBY[m]).slice(0, 6); if (!out.menu.length) out.menu = ['teh']; out.night = int(o.night, 1, 9999); out.people = int(o.people, 1, MAXP); out.regulars = int(o.regulars, 0, REG_COUNT); out.mastery = {}; for (const r of RECIPES) if (o.mastery && o.mastery[r.id]) out.mastery[r.id] = int(o.mastery[r.id], 0, 9); return baseCfg(out);
}
// The save written to this device never holds the other players.
function ownSave() {
  if (!room) return save; const b = room.base; if (!isGuest()) { b.ctrl[0] = save.ctrl[0]; b.keys = save.keys; return Object.assign({}, save, b); }
  const s = room.mine; s.ctrl[0] = save.ctrl[room.me] === 'net' ? s.ctrl[0] : save.ctrl[room.me] || s.ctrl[0]; if (room.me >= 0 && save.keys[room.me].up) s.keys[0] = { ...save.keys[room.me] }; for (const k of ['mute', 'music', 'voice', 'hints', 'lefty']) s[k] = save[k]; return s;
}

// ---- Screens ----
const shareUrl = () => (location.protocol === 'file:' ? 'https://ashrafhamil.github.io/wawung/' : location.href.split(/[?#]/)[0]) + '#' + room.code;
function showRooms() {
  const key = k => `<button data-a="k:${k}" aria-label="${k === '<' ? 'Delete' : k}">${k === '<' ? icon('back', 24) : k}</button>`;
  show('room', `<div class="panel"><header><button data-back data-a="back" aria-label="Back">${icon('back', 24)}</button><h2>Play online</h2><span></span></header>${roomNote ? `<p class="warn big">${esc(roomNote)}</p>` : ''}
    <div class="two"><div class="mk">${pic('p', 0, 96)}<input maxlength="10" aria-label="Your name" placeholder="Your name" value="${esc(save.names[0])}"><button class="main" data-main data-a="make">Create room</button></div>
    <div class="mk"><strong>Join a room</strong><div class="code">${[0, 1, 2, 3, 4].map(i => `<b>${typed[i] || ''}</b>`).join('')}</div><div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '<', 0].map(key).join('')}<button class="main" data-a="join" ${typed.length === 5 ? '' : 'disabled'}>Join</button></div><button data-a="watch" class="see" ${typed.length === 5 ? '' : 'disabled'}>Watch only</button></div></div></div>`, {
    back: () => { roomNote = ''; showTitle(); }, make: () => { goFull(); makeRoom(); }, join: () => { goFull(); joinRoom(typed); }, watch: () => { goFull(); joinRoom(typed, true); }, k: d => { typed = d === '<' ? typed.slice(0, -1) : (typed + d).slice(0, 5); showRooms(); refocus('k:' + d); }
  });
  const n = ui.querySelector('input'); n.oninput = () => { save.names[0] = n.value; persist(); }; n.onblur = () => setTimeout(fit, 300);
}
const cookCards = () => `<div class="crew">${everyone().map(i => `<div class="c${i}">${pic('p', i, 96)}<b>${esc(nameOf(i))}</b></div>`).join('')}${room.host ? [...Array(MAXP - save.people)].map(() => '<div class="empty"></div>').join('') : ''}</div>`;
function showLobby() {
  G = null; if (room.host) seat();
  show('room', `<div class="panel"><header><button data-back data-a="quit">Leave</button><h2>Room <b class="num">${room.code}</b></h2>${room.host ? `<button data-a="share">${navigator.share ? 'Share link' : 'Copy link'}</button>` : '<span></span>'}</header>${cookCards()}${room.host && watchers().length ? `<p class="wait">Watching: ${watchers().map(m => esc(m.name || 'Friend')).join(', ')}</p>` : ''}
    ${room.host ? `<button class="main" data-main data-a="go">${save.people > 1 ? 'Play' : 'Play alone'}</button>` : `<p class="wait">Waiting for ${esc(nameOf(0))} to start</p>`}</div>`, {
    quit: () => leaveRoom(), share: (...x) => shareRoom(x[x.length - 1]), go: () => { goFull(); voice('salam', 1); arrive(); }
  });
}
function shareRoom(b) {
  const url = shareUrl(); if (navigator.share) { navigator.share({ title: 'Wawung', text: 'Jom main Wawung! Room ' + room.code, url }).catch(() => {}); return; }
  const ok = () => { b.textContent = 'Copied'; }; try { navigator.clipboard.writeText(url).then(ok, () => prompt('Copy this link', url)); } catch (e) { prompt('Copy this link', url); }
}
// What a guest sees while the first player is in the menus.
function showWait(t) { G = null; show('room', `<div class="panel"><header><button data-back data-a="quit">Leave</button><h2>Room <b class="num">${room.code}</b></h2><span></span></header>${room.st && room.st.cooks.length ? cookCards() : ''}<p class="wait">${esc(t)}</p></div>`, { quit: () => leaveRoom() }); }
function goHome() { if (room) showLobby(); else showTitle(); }

// ---- Starting and leaving ----
function enter(r) { stayAwake(); roomNote = ''; room = r; }
// Leave the old room first. Otherwise the room's progress would be taken for the player's own.
function makeRoom(fixed) {
  if (room) dropRoom();
  let code = fixed; if (!code) { try { code = sessionStorage.getItem('wawung-room'); } catch (e) {} } if (!/^\d{5}$/.test(code || '')) code = String(10000 + Math.floor(Math.random() * 90000));
  enter({ host: true, code, me: 0, all: [], fx: [], gid: 0, rev: 0, tick: 0, base: { people: save.people, names: save.names.slice(), look: save.look.map(l => ({ ...l })), ctrl: save.ctrl.slice(), wins: save.wins.slice() } });
  save.people = 1; try { sessionStorage.setItem('wawung-room', code); } catch (e) {}
  room.net = hostLinks(code, fromGuest, () => { if (room && room.host && !room.all.length && screenName === 'room') { dropRoom(); try { sessionStorage.removeItem('wawung-room'); } catch (e) {} makeRoom(); } }); showLobby();
}
function joinRoom(code, watch) {
  if (room) dropRoom();
  let id; try { id = sessionStorage.getItem('wawung-me'); } catch (e) {} if (!id) id = Math.random().toString(36).slice(2, 10).padEnd(8, '0'); try { sessionStorage.setItem('wawung-me', id); } catch (e) {}
  const mine = save; enter({ host: false, code, me: -1, id, mine, watch: !!watch, link: null, heard: performance.now(), since: performance.now(), snaps: [], hist: [], out: [], seq: 0, off: { x: 0, y: 0 }, st: null });
  save = JSON.parse(JSON.stringify(mine)); room.net = guestLinks(code, id, fromHost, l => { room.link = l; hello(); }); showWait('Joining');
}
const hello = () => { if (room.link) room.link.send({ t: 'hi', v: PROTO, id: room.id, name: room.mine.names[0], look: room.mine.look[0], w: room.watch ? 1 : 0 }); };
function dropRoom() { const r = room; r.net.close(); if (r.host) Object.assign(save, r.base, { ctrl: Object.assign(r.base.ctrl, { 0: save.ctrl[0] }) }); else save = ownSave(); room = null; V.pet = null; persist(); }
function leaveRoom(note) {
  if (!room) return; const r = room, bye = () => { if (r.host) r.all.forEach(m => m.link.send({ t: 'bye' })); else if (r.link) r.link.send({ t: 'bye' }); }; if (!note) bye();
  if (r.host) try { sessionStorage.removeItem('wawung-room'); } catch (e) {}
  // Give the goodbye a moment to go out before the line is cut.
  const net = r.net; r.net = { close() {} }; dropRoom(); setTimeout(() => net.close(), 400); G = null; paused = false; if (location.hash) history.replaceState(history.state, '', location.pathname + location.search); if (note) { roomNote = note; typed = r.code; showRooms(); } else showTitle();
}

// ---- First player's side ----
// Give everyone present a seat. Never done while a level is running.
function seat() {
  if (!room || !room.host) return; room.all = room.all.filter(m => m.on); const all = players(); all.forEach((m, i) => { m.seat = i + 1; });
  save.people = all.length + 1; save.names = [room.base.names[0], ...all.map(m => m.name)]; save.look = [save.look[0], ...all.map(m => m.look)]; save.ctrl = [save.ctrl[0], ...all.map(() => 'net')];
  while (save.names.length < 4) { const i = save.names.length; save.names[i] = ''; save.look[i] = { ...room.base.look[i] }; save.ctrl[i] = 'net'; }
}
const inLevel = () => !!G && ['', 'pause'].includes(scene());
// The screen the others should follow. Settings and the like do not count as a screen of their own.
const scene = () => ['settings', 'poster'].includes(screenName) && room.scene != null ? room.scene : (room.scene = screenName);
function fromGuest(link, o) {
  if (!room || !room.host) return; let m = room.all.find(m => m.link === link);
  if (o.t === 'hi') {
    if (o.v !== PROTO) return link.send({ t: 'no', why: 'Refresh the page to get the new version' }); const id = String(o.id || '').slice(0, 16); if (!id) return;
    m = room.all.find(x => x.id === id); const w = !!o.w, fresh = !m || !m.on, now = Date.now(), space = room.all.filter(x => x !== m && x.on && x.w === w).length < (w ? MAXW : MAXP - 1); let moved = false;
    if (fresh && !space) return link.send({ t: 'no', w: w ? 1 : 0, why: w ? 'Too many people are watching' : 'The room is full. You can still watch.' });
    if (!m) { m = { id, seat: -1, q: [], ack: 0, on: true, w }; room.all.push(m); }
    // Changing between watching and playing. A new cook gets a seat when the next level is set up.
    if (m.w !== w) { if (space) { m.w = w; m.seat = -1; moved = !fresh; } else link.send({ t: 'full' }); }
    if (m.link !== link) { m.q = []; m.ack = 0; m.last = null; } m.link = link; m.on = true; m.seen = now; m.name = cleanName(o.name); m.look = cleanLook(o.look); if (fresh || moved) { SFX.catch(); if (moved || !m.w) { if (!inLevel()) reseat(); } else if (screenName === 'room') showLobby(); } sayTo(m); return;
  }
  if (!m || (!m.on && o.t !== 'bye')) return link.send({ t: 'who' }); m.seen = Date.now();
  if (o.t === 'in' && o.g === room.gid) { let q = int(o.q, 0, 1e9); for (const e of list(o.l).slice(0, 60)) { if (q > m.ack && !m.q.some(x => x.q === q)) m.q.push({ q, n: unpackInput(e) }); q++; } m.q.sort((a, b) => a.q - b.q); if (m.q.length > 90) m.q.splice(0, m.q.length - 90); }
  else if (o.t === 'rd' && screenName === 'ready' && m.seat > 0) setReady(m.seat); else if (o.t === 'pause' && m.seat > 0 && G && !screenName) pause(); else if (o.t === 'res' && m.seat > 0 && screenName === 'pause') resume(); else if (o.t === 'bye') { m.on = false; left(m); }
}
function reseat() { if (screenName === 'ready') startReady(current); else if (screenName === 'room') showLobby(); else if (!['end', 'poster'].includes(screenName)) { seat(); tellAll(); } }
function left(m) { if (m.w) { if (screenName === 'room') showLobby(); } else if (inLevel()) pop({ txt: (m.name || 'A cook') + ' left', x: 480, y: 220, size: 24, life: 2.5 }); else reseat(); }
let sayT = 0; const tellAll = () => { if (room && room.host && !sayT) sayT = setTimeout(() => { sayT = 0; if (room && room.host) { room.rev++; room.all.forEach(sayTo); } }, 0); };
function sayTo(m) {
  if (!m.on) return; const s = scene(), on = inLevel(), scr = s === 'room' ? 'lobby' : s === 'comic' && comic && comic.key ? 'comic' : on ? s || 'play' : s === 'ready' || s === 'end' ? s : 'pick';
  m.link.send({ t: 'st', rev: room.rev, me: m.seat, w: m.w ? 1 : 0, scr, cooks: everyone().map(i => ({ name: nameOf(i), look: save.look[i] })), night: save.night, pet: save.pet, decor: save.decor, cfg: on || scr === 'ready' ? current : null, gid: room.gid, ready: scr === 'ready' ? ready : null, comic: scr === 'comic' ? comic.key : null, end: scr === 'end' ? room.end : null });
}
// The next move of a guest's cook. Late moves are caught up two at a time.
function netInput(i) {
  const m = room.all.find(m => m.seat === i), rest = { x: 0, y: 0, act: false }; if (!m || !m.on) return rest;
  const lim = m.link.kind === 'relay' ? 16 : 9; if (!m.q.length) return rest;
  if (m.q.length > lim) { const e = m.q.shift(), c = cookOf(G, i), p = G.p[c]; m.ack = e.q; p.aim = e.n.aim; walkCook(G, p, e.n); if (e.n.act) act(G, c); }
  const e = m.q.shift(); m.ack = e.q; return e.n;
}
function hostTick() { room.tick++; for (const kind of ['direct', 'relay']) if (room.tick % (kind === 'direct' ? 3 : 6) === 0) sendSnap(kind); }
function sendSnap(kind) {
  const to = room.all.filter(m => m.on && m.link.kind === kind); let s = null;
  for (const m of to) { if (m.link.busy()) continue; s = s || packGame(G); m.link.send(Object.assign({}, s, { a: m.ack, e: m.fx || [] })); m.fx = []; }
}
const hostFx = l => { for (const m of room.all) if (m.on) m.fx = [...(m.fx || []), ...l].slice(-30); };

// ---- Game state as short lists ----
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, ids = new WeakMap(); let nextId = 1;
const idOf = o => { if (!ids.has(o)) ids.set(o, nextId++); return ids.get(o); };
const packItem = it => !it ? 0 : it.t === 'plate' ? (it.box ? ['#', ...it.c] : it.c) : it.t, KNOWN = new Set(['burnt', ...Object.keys(DRINK), ...Object.keys(ING), ...Object.keys(RAW_OF)]);
const openItem = v => Array.isArray(v) ? { t: 'plate', c: v.filter(x => KNOWN.has(x)).slice(0, 6), by: 0, box: v[0] === '#' } : KNOWN.has(v) ? { t: v, c: null, by: 0 } : null;
const packInput = n => { const o = [r2(n.x), r2(n.y), n.act ? 1 : 0], a = n.aim; if (a || n.face) o.push(n.face ? [r2(n.face.x), r2(n.face.y)] : 0); if (a) o.push(a.tile ? ['t', a.tile.x, a.tile.y] : a.floor ? ['f', r1(a.floor.x), r1(a.floor.y)] : a.toss ? ['s', r1(a.toss.x), r1(a.toss.y)] : 0); return o; };
function unpackInput(e) {
  e = list(e); const n = { x: num(e[0], -999, 999), y: num(e[1], -999, 999), act: !!e[2] }; if (Array.isArray(e[3])) n.face = { x: num(e[3][0], -1, 1), y: num(e[3][1], -1, 1) };
  if (Array.isArray(e[4]) && G) { const x = num(e[4][1], 0, COLS * T - 1), y = num(e[4][2], 0, ROWS * T - 1); if (e[4][0] === 't') { const tile = G.grid[int(y, 0, ROWS - 1)][int(x, 0, COLS - 1)]; n.aim = { tile }; } else if (e[4][0] === 's') n.aim = { toss: { x, y } }; else { const f = G.floor.reduce((a, b) => !a || hyp(b.x - x, b.y - y) < hyp(a.x - x, a.y - y) ? b : a, null); if (f) n.aim = { floor: f }; } }
  return n;
}
function packGame(G) {
  const tiles = [], crates = []; for (const row of G.grid) for (const t of row) { if (t.item) tiles.push([t.x, t.y, packItem(t.item), r2(t.prog), t.done ? 1 : 0]); if (t.k === 'crate') crates.push(t.ing); }
  return { t: 's', g: room.gid, T: r2(G.t), v: [G.money, G.served, G.total, G.lost, G.combo, G.turn, G.tide ? 1 : 0, G.dark ? 1 : 0, r1(G.wind), G.version, G.warn], i: tiles, r: crates,
    p: G.p.map(p => [r1(p.x), r1(p.y), r1(p.vx), r1(p.vy), r2(p.fx), r2(p.fy), packItem(p.hold), r2(p.stun), p.moving ? 1 : 0, r2(p.shake), r2(p.bump)]),
    f: G.floor.map(f => [idOf(f), r1(f.x), r1(f.y), r1(f.t), packItem(f.it)]), y: G.fly.map(f => [idOf(f), r1(f.x), r1(f.y), r1(f.vx), r1(f.vy), r2(f.t), r2(f.life), packItem(f.it)]),
    c: G.cust.map(u => [u.id, u.seat, u.dish, u.vip ? 1 : 0, r2(u.pat), r1(u.max), r1(u.x), ['in', 'wait', 'out'].indexOf(u.state), u.happy ? 1 : 0, r2(u.vx || 0), u.look, u.reg, u.box, u.cold ? 1 : 0]),
    k: G.cat && [r1(G.cat.x), r1(G.cat.y), r2(G.cat.vx || 0), packItem(G.cat.it)], h: G.ghost && [r1(G.ghost.x), r1(G.ghost.y), r2(G.ghost.out)] };
}

// ---- Guest's side ----
function fromHost(o) {
  if (!isGuest()) return;
  // A late "full" to an earlier try to cook must not end a try to watch.
  if (o.t === 'no' && o.w != null && !!o.w !== room.watch) return; if (o.t === 'no' || o.t === 'bye') return leaveRoom(o.t === 'bye' ? 'The room is closed' : cleanNote(o.why));
  room.heard = performance.now(); if (o.t === 'who') return hello(); if (o.t === 'full') { room.watch = true; room.full = performance.now(); return; } if (o.t === 's') return takeSnap(o); if (o.t !== 'st') return;
  if (room.watch && o.w == null) return leaveRoom('The first player must refresh the page before you can watch');
  room.net.good(); const s = JSON.stringify(Object.assign({}, o, { rev: 0 })); if (s === room.stKey) return; room.stKey = s;
  const st = room.st = { me: int(o.me, -1, MAXP - 1), scr: String(o.scr), cooks: list(o.cooks).slice(0, MAXP).map(c => ({ name: cleanName(c && c.name), look: cleanLook(c && c.look) })), cfg: o.cfg ? cleanCfg(o.cfg) : null, gid: int(o.gid, 0, 1e6), ready: list(o.ready).map(Boolean), comic: list(o.comic).slice(0, 3), end: o.end };
  if (st.me >= st.cooks.length) st.me = -1; room.me = st.me; save.people = Math.max(1, st.cooks.length); save.night = int(o.night, 1, 9999); save.pet = PETS.some(p => p.id === o.pet) ? o.pet : ''; save.decor = list(o.decor).filter(d => DECOR.some(x => x.id === d));
  const mineCtrl = room.mine.ctrl[0]; for (let i = 0; i < MAXP; i++) { const c = st.cooks[i]; save.names[i] = c ? c.name : ''; if (c) save.look[i] = c.look; save.ctrl[i] = i === st.me ? mineCtrl : 'net'; if (i === st.me) save.keys[i] = { ...room.mine.keys[0] }; else save.keys[i] = {}; }
  follow();
}
const cleanNote = s => String(s || 'Could not join').slice(0, 60);
function follow() {
  const st = room.st; if (!st || (screenName === 'poster' && ['end', 'pick', 'comic', 'lobby'].includes(st.scr))) return;
  if (st.scr === 'comic') { const key = st.comic.join(); if (room.read === key) { if (screenName !== 'comic') showWait('Get ready'); return; } const pages = pagesFor(st.comic); if (!pages.length) return showWait('Get ready'); room.read = key; return showComic(pages, follow, st.comic); }
  if (st.scr === 'lobby') { room.read = ''; return showLobby(); }
  if (st.scr === 'pick') { if (screenName !== 'comic') showWait(nameOf(0) + ' is picking a level'); return; }
  if (st.scr === 'end') return guestEnd(st.end || {});
  if (st.scr === 'ready' && st.cfg) { const key = JSON.stringify([st.cfg, st.cooks, st.me]); if (room.readyKey !== key || !['ready', 'settings'].includes(screenName)) { room.readyKey = key; startReady(st.cfg); } if (screenName === 'ready') st.ready.forEach((r, i) => { if (r) markReady(i); }); return; }
  if ((st.scr === 'play' || st.scr === 'pause') && st.cfg) {
    const fresh = room.gid !== st.gid || !G; room.readyKey = ''; if (fresh) { room.gid = st.gid; current = st.cfg; G = newGame(st.cfg); Object.assign(room, { snaps: [], hist: [], out: [], seq: 0, pred: null, known: {}, rt: null, off: { x: 0, y: 0 }, tick: 0 }); acc = 0; }
    if (st.scr === 'pause') { if (screenName !== 'pause' && screenName !== 'settings') guestPause(); } else if (screenName || fresh) { hide(); paused = false; calmFrames = 0; if (fresh) goSign(); }
  }
}
const pagesFor = keys => list(keys).flatMap(k => k === 'end' ? STORY.end : /^b\d+0$/.test(k) && +String(k).slice(1) <= 99999 ? bossPage(+String(k).slice(1)) : Number.isInteger(k) && STORY[k] ? STORY[k] : []);
function guestPause() { paused = true; show('pause', `<div class="panel small"><h2>Paused</h2>${room.me < 0 ? '' : '<button class="main" data-a="res">Play</button><button data-a="set">Controls</button>'}<button data-a="quit">Leave room</button></div>`, { set: () => showSettings(() => { screenName = ''; if (room && room.st.scr === 'pause') guestPause(); else follow(); }), res: resume, quit: () => leaveRoom() }); }
function guestEnd(d) {
  const r = d.r || {}, pts = list(r.points).slice(0, save.people).map(v => int(v, -1e6, 1e6)), top = list(r.top), lost = r.beat === false, tag = [room.code, room.st.gid, d.night, d.served, r.money].join(), fresh = room.ended !== room.st.gid && room.mine.paid !== tag && room.me >= 0; G = null;
  // Every cook takes home what the first player gets. The tag stops a reload from paying the same level twice.
  const pay = int(r.daily ? r.bonus : r.money, 0, 20000);
  if (room.ended !== room.st.gid) {
    room.ended = room.st.gid; SFX[lost ? 'lost' : 'win'](); voice(lost ? 'late' : 'bye', 1); const night = int(d.night, 1, 9999);
    feat = makeFeat({ night, city: CITIES.some(x => x.id === d.city) ? d.city : CITIES[chapterOf(night)].id, daily: !!r.daily, stars: int(r.stars, 0, 3), served: int(d.served, 0, 1e6), total: int(d.total, 0, 1e6), money: int(r.money, 0, 1e9) }, cleanAwards(r.medals, pts));
    if (fresh) { room.mine.paid = tag; room.mine.coins += pay; earn(feat.cooks); }
  }
  show('end', `<div class="panel"><header>${stars(feat.stars, 60)}<span class="tot">${icon('smile', 28)}${feat.served} / ${feat.total}</span><span class="tot">${icon('coin', 28)}${room.me < 0 ? feat.money : '+' + pay}</span></header>${r.rival != null ? duelRow(feat.served, int(r.rival, 0, 1e6), lost, feat.night) : ''}
    ${medalRows(top)}<div class="row last">${room.me < 0 ? '' : shareButton()}<p class="wait gap">Waiting for ${esc(nameOf(0))}</p></div></div>`, { poster: () => showPoster(Math.max(0, room.me), () => { screenName = ''; follow(); }) }, 600);
}
function takeSnap(s) {
  if (s.g !== room.gid || !G || !Array.isArray(s.v) || !Array.isArray(s.p) || s.p.length !== G.p.length) return;
  for (const f of list(s.e).slice(0, 30)) if (f && typeof f === 'object') G.fx.push({ s: SFX[f.s] ? f.s : undefined, coin: f.coin ? int(f.coin, 0, 1e6) : undefined, cx: num(f.cx, -99, 1100), team: !!f.team, sad: !!f.sad, txt: f.txt == null ? undefined : String(f.txt).slice(0, 24), x: num(f.x, -99, 1100), y: num(f.y, -99, 700), col: f.col ? String(f.col).slice(0, 9) : undefined });
  const time = num(s.T, 0, 1e5), last = room.snaps[room.snaps.length - 1]; if (last && time <= last.T) return;
  const v = s.v, turned = G.turn !== v[5]; [G.money, G.served, G.total, G.lost, G.combo] = v.map(x => int(x, 0, 1e9)); G.turn = int(v[5], 0, 9999); G.tide = !!v[6]; G.dark = !!v[7]; G.wind = num(v[8], -99, 99); G.version = int(v[9], 0, 1e6); G.warn = String(v[10] || '').slice(0, 24); G.t = time;
  let n = 0; for (const row of G.grid) for (const t of row) { t.item = null; if (t.k === 'crate') { const g = list(s.r)[n++]; if (ING[g]) t.ing = g; } }
  for (const [x, y, it, prog, done] of list(s.i)) { const t = G.grid[int(y, 0, ROWS - 1)][int(x, 0, COLS - 1)]; t.item = openItem(it); t.prog = num(prog, 0, 999); t.done = !!done; }
  const at = { T: time, p: s.p.map(p => [num(p[0], 0, 999), num(p[1], 0, 999)]), c: {}, f: {}, k: s.k, h: s.h };
  s.p.forEach((q, i) => { const p = G.p[i]; [p.vx, p.vy] = [num(q[2], -999, 999), num(q[3], -999, 999)]; p.nfx = num(q[4], -1, 1); p.nfy = num(q[5], -1, 1); p.hold = openItem(q[6]); p.stun = num(q[7], 0, 9); p.go = !!q[8]; p.shake = Math.max(p.shake, num(q[9], 0, 1)); p.nb = num(q[10], 0, 1); });
  const K = room.known, keep = {}, same = (k, make) => keep[k] = K[k] || make();
  G.floor = list(s.f).flatMap(f => { const it = openItem(f[4]), id = 'f' + int(f[0], 0, 1e9); if (!it) return []; const o = same(id, () => ({ x: num(f[1], -99, 999), y: num(f[2], -99, 999) })); o.id = id; o.it = it; o.t = num(f[3], 0, 99); at.f[id] = [num(f[1], -99, 999), num(f[2], -99, 999)]; return [o]; });
  G.fly = list(s.y).flatMap(f => { const it = openItem(f[7]); return it ? [{ it, x: num(f[1], -99, 999), y: num(f[2], -99, 999), vx: num(f[3], -999, 999), vy: num(f[4], -999, 999), t: num(f[5], 0, 9), life: num(f[6], .01, 9) }] : []; });
  G.cust = list(s.c).flatMap(u => { if (!RBY[u[2]]) return []; const id = 'c' + int(u[0], 0, 1e6), o = same(id, () => ({ x: num(u[6], -99, 1100) })); at.c[id] = num(u[6], -99, 1100); return [Object.assign(o, { id: int(u[0], 0, 1e6), key: id, seat: int(u[1], 0, SEATS - 1), dish: u[2], vip: !!u[3], pat: num(u[4], 0, 999), max: num(u[5], 1, 999), sx: 100 + int(u[1], 0, SEATS - 1) * 152, state: ['in', 'wait', 'out'][int(u[7], 0, 2)], happy: !!u[8], vx: num(u[9], -9, 9), look: int(u[10], 0, 1e6), reg: u[11] == null ? null : int(u[11], 0, REGS.length - 1), box: int(u[12], 0, RIDERS.length), cold: !!u[13] })]; });
  G.cat = Array.isArray(s.k) ? Object.assign(G.cat || { x: num(s.k[0], -99, 999), y: num(s.k[1], -99, 999) }, { vx: num(s.k[2], -1, 1), it: openItem(s.k[3]) }) : null; G.ghost = Array.isArray(s.h) ? Object.assign(G.ghost || { x: num(s.h[0], -99, 999), y: num(s.h[1], -99, 999) }, { out: num(s.h[2], 0, 2) }) : null;
  room.known = keep; room.snaps.push(at); if (room.snaps.length > 20) room.snaps.shift(); room.snapAt = performance.now();
  if (room.me < 0) { room.pred = null; return; }
  // Put my own cook where the game says it was, then replay the moves it has not seen yet.
  const c = cookOf(G, room.me), q = G.p[c], ack = int(s.a, 0, 1e9), old = room.pred && !turned ? { x: room.pred.x + room.off.x, y: room.pred.y + room.off.y } : null, b = room.pred || q;
  room.hist = room.hist.filter(h => h.q > ack); const p = room.pred = { x: at.p[c][0], y: at.p[c][1], vx: q.vx, vy: q.vy, fx: q.nfx, fy: q.nfy, stun: q.stun, shake: 0, bump: q.nb, walk: b.walk || 0, moving: false }, w = p.walk;
  for (const h of room.hist) walkCook(G, p, h.n); p.walk = w; room.off = old && hyp(old.x - p.x, old.y - p.y) < 70 ? { x: old.x - p.x, y: old.y - p.y } : { x: 0, y: 0 };
}
function guestTick(dt) {
  acc = Math.min(acc + dt, .12); const quiet = performance.now() - (room.snapAt || 0) > 600, every = room.link && room.link.kind === 'relay' ? 6 : 3;
  while (acc >= DT) {
    acc -= DT;
    if (room.me >= 0) {
      const n = readInput(room.me); if (!room.pred) continue; const q = ++room.seq, p = room.pred; room.hist.push({ q, n }); if (room.hist.length > 90) room.hist.shift(); room.out.push(packInput(n)); walkCook(G, p, n); p.aim = n.aim; if (n.act) p.bump = .28; room.off.x *= .86; room.off.y *= .86;
      if (room.out.length >= every) { if (room.link) room.link.send({ t: 'in', g: room.gid, q: q - room.out.length + 1, l: room.out }); room.out = []; }
    } else if (!room.snapAt) continue;
    if (quiet) continue; G.t += DT;
    for (const f of G.fly) if (f.t < f.life) { f.t += DT; f.x += (f.vx + G.wind) * DT; f.y += f.vy * DT; } for (const u of G.cust) if (u.state === 'wait') u.pat = Math.max(0, u.pat - DT);
    for (const row of G.grid) for (const t of row) if (t.item && t.k === 'stove') t.prog += DT * (t.done ? 1 : G.c.cook);
  }
  V.belt += dt * 72; place(dt); drain(); chatter(); if (performance.now() - (room.snapAt || performance.now()) > 2500) G.warn = 'Reconnecting';
}
// Everyone else is drawn a moment in the past, between two known positions, so they glide.
function place(dt) {
  const S = room.snaps, n = S.length; if (!n) return; const want = S[n - 1].T - (room.link && room.link.kind === 'relay' ? .24 : .11) + Math.min(.5, (performance.now() - room.snapAt) / 1000);
  room.rt = room.rt == null || Math.abs(want - room.rt) > .6 ? want : room.rt + dt + (want - room.rt) * .06; let i = n - 1; while (i > 0 && S[i].T > room.rt) i--; const a = S[i], b = S[Math.min(n - 1, i + 1)], k = b === a ? 1 : clamp((room.rt - a.T) / (b.T - a.T), 0, 1), mix = (u, v) => u == null ? v : v == null ? u : Math.abs(u - v) > 90 ? v : u + (v - u) * k, mine = room.me < 0 ? -1 : cookOf(G, room.me);
  G.p.forEach((p, j) => {
    if (j === mine && room.pred) { const q = room.pred; p.x = q.x + room.off.x; p.y = q.y + room.off.y; p.fx = q.fx; p.fy = q.fy; p.moving = q.moving; p.walk = q.walk; p.bump = q.bump; p.aim = q.aim; }
    else { p.x = mix(a.p[j][0], b.p[j][0]); p.y = mix(a.p[j][1], b.p[j][1]); p.fx = p.nfx; p.fy = p.nfy; p.moving = p.go; if (p.go) p.walk += dt; p.aim = null; } p.shake = Math.max(0, p.shake - dt);
  });
  for (const u of G.cust) u.x = mix(a.c[u.key], b.c[u.key]) ?? u.x; for (const f of G.floor) { const u = a.f[f.id], v = b.f[f.id]; if (v || u) { f.x = mix(u && u[0], v && v[0]); f.y = mix(u && u[1], v && v[1]); } }
  for (const [o, u, v] of [[G.cat, a.k, b.k], [G.ghost, a.h, b.h]]) if (o && (u || v)) { o.x = mix(u && +u[0], v && +v[0]); o.y = mix(u && +u[1], v && +v[1]); }
}

// The strip for people without a cook: those who watch, and those who came while a level was running.
document.body.insertAdjacentHTML('beforeend', '<div id="seer"><span></span><button>Join</button><button>Leave</button></div>');
const seer = document.getElementById('seer'), [seerText, seerJoin, seerLeave] = seer.children; let seerKey = '';
function seerShow() {
  const on = isGuest() && room.me < 0 && !!room.st, full = on && room.full && performance.now() - room.full < 4000, key = on ? [room.watch, !!full, screenName === 'room'].join() : ''; if (key === seerKey) return; seerKey = key;
  seer.className = on ? 'on' : ''; if (!on) return; seerText.textContent = full ? 'All 4 places are taken' : room.watch ? 'Watching' : 'You join at the next level'; seerJoin.hidden = !room.watch; seerLeave.hidden = screenName === 'room';
}
seerJoin.onclick = () => { if (isGuest()) { room.watch = false; room.full = 0; hello(); } }; seerLeave.onclick = () => leaveRoom();

// ---- Keeping the line alive ----
let beatAt = Date.now();
setInterval(() => {
  const now = Date.now(), slept = now - beatAt > 4000; beatAt = now; if (!room) return;
  if (room.host) { if (slept) room.all.forEach(m => { m.seen = now; }); for (const m of room.all.slice()) if (m.on && now - m.seen > 8000) { m.on = false; left(m); } room.all.forEach(sayTo); return; }
  if (slept) room.heard = performance.now() - 3000; hello(); const gone = performance.now() - room.heard;
  if (!room.st && performance.now() - room.since > 28000) return leaveRoom('Room ' + room.code + ' not found. Check the number.');
  if (room.st && gone > 5000 && now - (room.fixAt || 0) > 9000) { room.fixAt = now; room.net.again(); if (!G || screenName) showLost(); }
}, 1500);
function showLost() { room.stKey = ''; if (screenName === 'comic') return; showWait('Reconnecting'); }
document.addEventListener('visibilitychange', () => { if (document.hidden || !room) return; if (room.host) { room.all.forEach(m => { m.seen = Date.now(); }); room.net.mend(); } else hello(); });
const linkCode = () => (location.hash.match(/^#(\d{5})$/) || [])[1];
addEventListener('hashchange', () => { if (linkCode() && !room && screenName !== '') { typed = linkCode(); showRooms(); } });
