// Input, sound, menus and saving.
const $ = id => document.getElementById(id), cv = $('cv'), ctx = cv.getContext('2d'), ui = $('ui');
const SAVE = 'warung-berdua';
let save = null, saveOk = true;
try { const s = JSON.parse(localStorage.getItem(SAVE)); if (s && s.v === 1) { const lv = s.lv; save = Object.assign(newSave(), s); save.lv = lv; upgradeSave(save); } } catch (e) { saveOk = false; }
if (!save) save = newSave(); save.keys = fillKeys(save.keys); if (save.hints == null) save.hints = true; if (save.music == null) save.music = true;
const persist = () => { try { localStorage.setItem(SAVE, JSON.stringify(ownSave())); saveOk = true; } catch (e) { saveOk = false; } };
const nameOf = i => (save.names[i] || '').trim() || 'Cook ' + (i + 1);
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const keyName = c => ({ Space: 'Space', Enter: 'Enter', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[c] || c.replace(/^Key|^Digit/, '').replace('Numpad', 'Num ').replace('Semicolon', ';').replace('Slash', '/').replace('Comma', ',').replace('Period', '.'));
const shown = () => Math.max(2, save.people);
const today = () => dayKey(new Date());

// ---- Sound: tiny synth, no audio files ----
let ac = null, master = null, musicT = 0, beat = 0;
function audioOn() { if (ac) { if (ac.state !== 'running') ac.resume(); return; } try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = save.mute ? 0 : .5; const lim = ac.createDynamicsCompressor(); master.connect(lim); lim.connect(ac.destination); musicT = ac.currentTime; } catch (e) { ac = null; } }
function tone(f, d, type, v, to, at) { if (!ac || save.mute) return; const t = at || ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v || .2, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(master); o.start(t); o.stop(t + d + .02); }
const chord = (fs, d, type, v, gap) => fs.forEach((f, i) => tone(f, d, type, v, 0, ac && ac.currentTime + i * (gap || .07)));
const SFX = {
  take: () => tone(420, .08, 'triangle', .2, 560), put: () => tone(300, .08, 'triangle', .22, 200), plate: () => chord([660, 880], .12, 'triangle', .18, .05), no: () => tone(150, .14, 'square', .07, 110),
  chop: () => { hiss(.05, 2600, .3, 1.2); tone(420, .05, 'triangle', .16, 180); }, pour: () => { tone(380, .13, 'sine', .16, 760); hiss(.16, 1200, .1, 2, 0, 2600); }, sizzle: () => hiss(.5, 5200, .22, .7), ding: () => tone(1180, .3, 'sine', .2), bin: () => tone(200, .15, 'triangle', .2, 80),
  throw: () => tone(300, .22, 'sine', .2, 900), catch: () => chord([700, 1050], .12, 'triangle', .2, .05), drop: () => tone(180, .16, 'square', .08, 90), coin: () => chord([880, 1320], .18, 'triangle', .2), team: () => chord([660, 880, 1100, 1320], .2, 'triangle', .2, .06),
  bell: () => chord([1400, 1870], .3, 'sine', .07, .09), lost: () => tone(320, .4, 'sawtooth', .07, 120), burn: () => tone(240, .4, 'sawtooth', .08, 70), splash: () => { hiss(.5, 1400, .3, .6, 0, 300); tone(700, .4, 'sine', .1, 140); }, whoosh: () => hiss(.45, 500, .35, 1.4, 0, 3000), page: () => hiss(.16, 2200, .2, .8, 0, 900), boom: () => { hiss(.5, 500, .4, .6, 0, 90); tone(140, .5, 'sine', .3, 40); }, off: () => tone(500, .4, 'square', .06, 60),
  meow: () => { tone(620, .3, 'triangle', .15, 880); }, ghost: () => tone(480, .7, 'sine', .18, 240), win: () => chord([523, 659, 784, 1046, 1318], .35, 'triangle', .22, .11), click: () => tone(520, .06, 'triangle', .14)
};

// ---- Screens ----
let screenName = '', G = null, paused = false, current = null, on = {};
ui.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; SFX.click(); const [a, ...x] = b.dataset.a.split(':'); if (on[a]) on[a](...x, b); });
function show(name, html, handlers, lock) { screenName = name; ui.className = 's-' + name; ui.innerHTML = html; on = handlers || {}; lockUntil = performance.now() + (lock || 150); clearKeys(); paintIcons(); tellAll(); }
function hide() { screenName = ''; ui.innerHTML = ''; ui.className = ''; clearKeys(); if (document.activeElement) document.activeElement.blur(); tellAll(); }
function refocus(sel) { const b = ui.querySelector(`[data-a="${sel}"]`); if (b) b.focus(); }

// Pictures inside menus. kind: i icon, d dish, f food, p person, h hat, m kitchen photo.
const PIC = { i: [40, 40], d: [52, 44], f: [40, 40], p: [60, 88], h: [60, 60], c: [90, 56], r: [60, 60] };
const pic = (kind, id, h, cls) => { h = h || 28; return `<canvas class="ic ${cls || ''}" data-i="${kind}:${id}:${h}" style="width:${PIC[kind][0] * h / PIC[kind][1]}px;height:${h}px"></canvas>`; };
const icon = (id, h) => pic('i', id, h);
function paintIcons(root) {
  (root || ui).querySelectorAll('canvas[data-i]').forEach(c => {
    const [k, id, h] = c.dataset.i.split(':'), z = h / PIC[k][1];
    const s = k === 'i' ? iconSpr(id, z) : k === 'd' ? dishSpr(id, z) : k === 'f' ? itemSpr({ t: id }, z) : k === 'h' ? hatSpr(id, z) : k === 'c' ? spr('city' + id, 90, 56, g => { g.translate(-45, -28); cityArt(g, id, 90, 56, 50, .42); }, z) : k === 'r' ? spr('face' + id, 60, 60, g => { g.translate(0, 47); g.scale(1.15, 1.15); paintPerson(g, RIVALS[id].L, 0, 0, false, ''); }, z, 1.3) : personSpr(id[0] === 'r' ? REGS[+id.slice(1)].L : save.look[+id], 0, 0, id[0] !== 'r', '', z);
    c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0);
  });
  ui.querySelectorAll('canvas[data-map]').forEach(c => { const s = photo(+c.dataset.map); c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0); });
}
const L10 = (id, l) => l.find(x => x.id === id);
const stars = (n, h) => `<span class="stars" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(i => icon(i < n ? 'star' : 'star0', h)).join('')}</span>`;
// The first new thing a level brings, as a picture.
function newAt(n) {
  const q = freshAt(n), out = [...q.dish.map(d => pic('d', d.id, 30)), ...q.events.map(e => icon(e.id, 28))];
  if (q.loc) out.unshift(icon(ICON[q.loc.id] ? q.loc.id : 'home', 30)); return out;
}

function showTitle() {
  G = null; persist(); const parts = ['hair', 'skin', 'shirt', 'hat'];
  const n = shown(), at = [[52, 290], [618, 290]]; if (n > 2) { at[0] = [48, 140]; at[1] = [196, 140]; at[2] = n > 3 ? [624, 140] : [618, 290]; at[3] = [772, 140]; }
  const cook = i => `<div class="cook c${i} ${at[i][1] < 200 ? 'half' : ''}" style="left:${at[i][0]}px;width:${at[i][1]}px"><input maxlength="10" aria-label="Cook ${i + 1} name" placeholder="Name" value="${esc(save.names[i])}" data-name="${i}"><div class="row">${parts.map(k => `<button data-a="look:${i}:${k}" title="${k}" aria-label="Change ${k}">${icon(k, 26)}</button>`).join('')}</div></div>`;
  const can = save.night > 3;
  show('title', `<h1>Wawung</h1>${[...Array(n).keys()].map(cook).join('')}<div class="menu"><button class="main big" data-a="go">Play</button>
    <div class="row many">${TOUCH ? '' : [1, 2, 3, 4].map(k => `<button data-a="many:${k}" class="${k === save.people ? 'on' : ''}" aria-pressed="${k === save.people}" aria-label="${k} player${k > 1 ? 's' : ''}">${k}P</button>`).join('')}<button data-a="net" class="net">${TOUCH ? 'Play with friends' : 'Online'}</button></div>
    <div class="row"><button data-a="daily" ${can ? '' : 'disabled'} title="Daily challenge">${can ? icon('day', 28) + 'Daily' : icon('lock', 24) + 'Level 4'}</button><button data-a="book" title="Recipe book" aria-label="Recipe book">${icon('book', 28)}</button><button data-a="set" title="Settings" aria-label="Settings">${icon('gear', 28)}</button></div>${saveOk ? '' : '<p class="warn">Browser blocks saving</p>'}</div>`, {
    go: () => { goFull(); stayAwake(); voice('salam', 1); arrive(); }, net: () => showRooms(), daily: () => startReady(dailyCfg(today())), book: () => showBook(showTitle), set: () => showSettings(showTitle), many: k => { save.people = +k; showTitle(); refocus('many:' + k); },
    look(i, k) { const L = save.look[i]; if (k === 'hat') { const h = save.hats; L.hat = h[(h.indexOf(L.hat) + 1) % h.length]; } else L[k] = (L[k] + 1) % { hair: HAIRS, skin: SKINS.length, shirt: SHIRTS.length }[k]; persist(); }
  });
  ui.querySelectorAll('input').forEach(n => { n.oninput = () => { save.names[+n.dataset.name] = n.value; persist(); }; n.onblur = () => setTimeout(fit, 300); });
}

// ---- Story pages ----
let comic = null;
function showComic(pages, done, key) { comic = { pages, done, key, pg: 0, n: 0 }; comicPage(); }
function comicPage() {
  const C = comic, p = C.pages[C.pg]; C.n = 0; const set = SHAPES[p.length]; C.shape = set[(C.pg + (p[0].cap || '').length) % set.length];
  show('comic', `<div class="page"></div><button class="skip" data-a="skip">Skip</button><span class="turn">${icon('next', 26)}</span>`, { skip: comicEnd }, 250); comicNext();
}
function comicDraw(i) { const C = comic, r = paintPanel(C.pages[C.pg][i], C.shape[i], C.pg * 10 + i + 3), s = r.c.style; s.left = r.x + 'px'; s.top = r.y + 'px'; s.width = r.w + 'px'; s.height = r.h + 'px'; r.c.className = 'pn' + (C.pages[C.pg][i].col ? ' colr' : ''); return r.c; }
function comicNext() {
  const C = comic, p = C.pages[C.pg]; if (C.n >= p.length) { if (++C.pg >= C.pages.length) comicEnd(); else comicPage(); return; }
  const q = p[C.n]; ui.querySelector('.page').append(comicDraw(C.n)); C.n++; lockUntil = performance.now() + 260;
  SFX[q.sfx ? 'boom' : 'page'](); if (q.col) chord([392, 494, 587], .9, 'sine', .1, .12); if (q.v) voice(q.v);
}
function comicEnd() { const d = comic.done; comic = null; d(); }
ui.addEventListener('click', e => { if (screenName === 'comic' && !e.target.closest('.skip') && performance.now() > lockUntil) comicNext(); });
// The city's story plays once, when you first arrive.
function arrive() {
  if (room) seat();
  const c = chapterOf(save.night) + 1, first = save.night <= TOTAL, todo = [1, c].filter((k, i, a) => a.indexOf(k) === i && !save.seen[k] && first);
  if (!todo.length) return showMap(); todo.forEach(k => { save.seen[k] = 1; }); persist(); showComic(todo.flatMap(k => STORY[k]), () => showMap(), todo);
}

// ---- Level map: five cities on a page, ten levels each ----
let sel = 0, opts = [], photos = [], pageNo = 0;
const optsFor = n => nightOptions(Object.assign({}, save, { night: n }));
const pageOf = n => Math.floor((n - 1) / LEVELS);
function photo(i) {
  if (photos[i]) return photos[i]; const c = photos[i] = canvasOf(326, 112), b = paintBoard(newGame(nightCfg(save, opts[i], sel)));
  pen(c).drawImage(b, 0, 150 * b.k, 960 * b.k, 330 * b.k, 0, 0, 326, 112); return c;
}
const cheapest = () => UPS.some(u => { const n = save.up[u.id] || 0; return n < u.max && u.cost(n) <= save.coins; });
const spot = i => [132 + (i % 10) * 48, 40 + Math.floor(i / 10) * 89];
const ahead = v => { const o = optsFor(v).find(x => x.event !== 'calm'); return o ? icon(o.event, 24) : ''; };
const face = c => { const L = RIVALS[c].L; return L.k ? icon(L.k, 38) : pic('r', c, 40); };
function showMap(n, pg) {
  sel = n || save.night; pageNo = pg == null ? pageOf(sel) : pg; opts = optsFor(sel); photos = []; const base = pageNo * LEVELS, gift = giftAt(sel), boss = isBig(sel), end = Math.max(TOTAL, (pageOf(save.night) + 1) * LEVELS), lastPage = end / LEVELS - 1;
  const node = i => {
    const v = base + i + 1, [x, y] = spot(i), at = `style="left:${x}px;top:${y}px"`, st = save.lv[v] || 0, big = isBig(v), c = chapterOf(v);
    if (v < save.night) return `<button class="lv done ${v === sel ? 'sel' : ''} ${big ? 'bigl' : ''}" ${at} data-a="lv:${v}" aria-label="Level ${v}, ${st} stars">${big ? face(c) : v}<span>${stars(st, 12)}</span></button>`;
    if (v === save.night) return `<button class="lv now ${v === sel ? 'sel' : ''}" ${at} data-a="lv:${v}" aria-label="Level ${v}">${big ? face(c) : v}</button>`;
    const a = big ? face(c) : newAt(v)[0] || (v > 20 ? ahead(v) : ''); return `<div class="lv ${big ? 'bigl' : ''}" ${at} title="Level ${v}">${a || v}${a ? `<small>${v}</small>` : ''}</div>`;
  };
  const rows = [0, 1, 2, 3, 4].map(r => { const c = chapterOf(base + r * 10 + 1), C = CITIES[c], open = base + r * 10 < save.night, S = SCENE[C.id], d = clamp(save.night - 1 - base - r * 10, 0, 9);
    return `<div class="band" style="top:${r * 89}px;background:${S.sky}"></div><button class="city ${open ? '' : 'shut'}" style="top:${r * 89 + 3}px" ${open ? `data-a="story:${c + 1}"` : 'disabled'} aria-label="${C.name} story">${pic('c', C.id, 56)}<b>${C.name}</b>${open ? icon('book', 20) : ''}</button><svg class="road" style="top:${r * 89}px" viewBox="0 0 580 80" aria-hidden="true"><path d="M132 40H564"/><path class="on" d="M132 40H${132 + d * 48}"/></svg>`; }).join('');
  const f = freshAt(sel), fresh = sel === save.night ? [f.loc && f.loc.id, ...f.events.map(e => e.id), ...f.dish.map(d => d.id)] : [], tag = (...x) => x.some(k => fresh.includes(k)) ? '<b class="new">New</b>' : '';
  const card = (o, i) => { const es = [o.event, o.event2].filter(e => e && e !== 'calm'), pay = Math.round((o.event2 ? L10(o.event, EVENTS).mult * L10(o.event2, EVENTS).mult * 1.15 : L10(o.event, EVENTS).mult) * 100 - 100);
    return `<button class="card" ${i ? '' : 'data-main'} data-a="cook:${i}" aria-label="Play"><canvas data-map="${i}"></canvas>${fresh.includes(o.loc) ? `<strong>${tag(o.loc)}</strong>` : ''}<span class="evs">${es.map(e => icon(e, 34)).join('')}${o.perk ? icon(o.perk === 'calm' ? 'music' : o.perk, 26) : ''}</span>${tag(o.event) ? '<b class="new ev">New</b>' : ''}
      <span class="line"><span class="dishes">${o.menu.map(m => `<span>${pic('d', m, o.menu.length > 4 ? 26 : 32)}${tag(m)}</span>`).join('')}</span>${pay > 0 ? `<em>+${pay}%</em>` : ''}<i>Play</i></span></button>`; };
  const arrow = (d, k) => `<button data-a="pg:${d}" ${pageNo + d < 0 || pageNo + d > lastPage ? 'disabled' : ''} aria-label="${k}">${icon(k, 24)}</button>`;
  show('map', `<div class="top"><button data-a="home" aria-label="Title screen">${icon('home', 26)}</button><h2>Level ${sel} <small>/ ${end}</small></h2>${arrow(-1, 'back')}${arrow(1, 'next')}<span class="tot">${icon('star', 26)}${lvStars(save)} / ${end * 3}</span><span class="tot coins">${icon('coin', 26)}${save.coins}</span><button data-a="shop" class="${cheapest() ? 'gold' : ''}">${icon('shoes', 26)}Shop</button></div>
    <div class="map">${rows}${[...Array(LEVELS)].map((_, i) => node(i)).join('')}</div>
    <div class="cards">${boss ? `<div class="prize">${face(chapterOf(sel))}<b>${RIVALS[chapterOf(sel)].n}</b>${gift ? `${icon('gift', 24)}${pic('h', gift.id, 44)}${save.hats.includes(gift.id) ? icon('tick', 20) : stars(2, 13)}` : ''}</div>` : ''}${opts.map(card).join('')}</div>`, {
    lv: v => { showMap(+v); refocus('lv:' + v); }, home: goHome, shop: () => showShop(), pg: d => { showMap(sel, pageNo + +d); refocus('pg:' + d); }, story: c => showComic(STORY[c], () => showMap(sel, pageNo), [+c]),
    cook: i => { const go = () => startReady(nightCfg(save, opts[i], sel)); if (boss && sel === save.night && !save.seen['b' + sel]) { save.seen['b' + sel] = 1; persist(); showComic(bossPage(sel), go, ['b' + sel]); voice('boss'); } else go(); }
  });
}

// ---- Shop ----
let tab = 'ups';
const TABS = { ups: ['fire', 'Kitchen'], hats: ['hat', 'Hats'], decor: ['lantern', 'Stall'], pets: ['oyen', 'Pets'], boost: ['bapi', 'Boosts'] };
function showShop() {
  const price = (c, own) => own ? icon('tick', 22) : icon('coin', 20) + c, no = c => c > save.coins ? 'disabled' : '';
  const item = (k, u, note, cost, own, off) => `<button class="buy ${own ? 'own' : ''}" data-a="${k}:${u.id}" title="${u.name}" ${off ? 'disabled' : ''}>${icon(u.id, 46)}<strong>${u.tip || u.name}</strong><span class="dots">${note}</span><i>${price(cost, own)}</i></button>`;
  const list = {
    ups: () => UPS.map(u => { const n = save.up[u.id] || 0, full = n >= u.max, c = full ? 0 : u.cost(n); return item('buy', u, u.max > 9 ? (n ? 'x' + n : '') : [...Array(u.max)].map((_, i) => `<u class="${i < n ? 'on' : ''}"></u>`).join(''), c, full, full || c > save.coins); }),
    hats: () => HATS.slice(1).map(h => { const own = save.hats.includes(h.id); return `<button class="buy hat ${own ? 'own' : ''}" data-a="hat:${h.id}" title="${h.name}" aria-label="${h.name}" ${own || h.gift ? 'disabled' : no(h.cost)}>${pic('h', h.id, 62)}<i>${own ? icon('tick', 22) : h.gift ? icon('gift', 20) + h.gift : price(h.cost)}</i></button>`; }),
    decor: () => DECOR.map(d => { const own = save.decor.includes(d.id); return item('decor', d, icon('coin', 16) + '+2%', d.cost, own, own || d.cost > save.coins); }),
    pets: () => PETS.map(p => { const own = save.pets.includes(p.id), on = save.pet === p.id; return `<button class="buy ${on ? 'on' : ''}" data-a="pet:${p.id}" ${own ? '' : no(p.cost)}>${icon(p.id, 62)}<strong>${p.name}<br><small>${p.tip}</small></strong><span></span><i>${own ? (on ? icon('heart', 22) : 'Take along') : price(p.cost)}</i></button>`; }),
    boost: () => BOOSTS.map(b => item('boost', b, save.boost[b.id] ? 'x' + save.boost[b.id] : '', b.cost, false, b.cost > save.coins))
  }[tab]();
  const pay = c => { if (c > save.coins) return false; save.coins -= c; SFX.coin(); return true; }, done = id => { persist(); showShop(); refocus(id); };
  show('shop', `<div class="top"><button data-back data-a="back" aria-label="Back to the map">${icon('back', 26)}</button><h2>Shop</h2><span class="tot coins">${icon('coin', 26)}${save.coins}</span><button class="main" data-a="back">Done</button></div>
    <div class="tabs">${Object.keys(TABS).map(k => `<button data-a="tab:${k}" class="${tab === k ? 'on' : ''}">${icon(TABS[k][0], 28)}${TABS[k][1]}</button>`).join('')}</div><div class="shop t-${tab}">${list.join('')}</div>`, {
    back: () => showMap(sel), tab: t => { tab = t; showShop(); refocus('tab:' + t); },
    buy: id => { const u = L10(id, UPS), n = save.up[id] || 0; if (n < u.max && pay(u.cost(n))) save.up[id] = n + 1; done('buy:' + id); },
    hat: id => { const h = L10(id, HATS); if (!h.gift && !save.hats.includes(id) && pay(h.cost)) save.hats.push(id); done('tab:hats'); },
    decor: id => { if (!save.decor.includes(id) && pay(L10(id, DECOR).cost)) save.decor.push(id); done('tab:decor'); },
    pet: id => { if (save.pets.includes(id)) save.pet = save.pet === id ? '' : id; else if (pay(L10(id, PETS).cost)) { save.pets.push(id); save.pet = id; } done('pet:' + id); },
    boost: id => { if (pay(L10(id, BOOSTS).cost)) save.boost[id] = (save.boost[id] || 0) + 1; done('boost:' + id); }
  });
}

let ready = [], using = [];
// How a person moves and acts, as pictures and keys.
function howMove(i) {
  if (save.ctrl[i] === 'net') return ['', '...'];
  const cap = c => `<kbd>${keyName(c).replace("Num ", "")}</kbd>`, k = save.keys[i], n = padOf(i), one = save.people === 1;
  if (usesKeys(i)) return [`<span class="pad">${cap(k.up)}<br>${cap(k.left)}${cap(k.down)}${cap(k.right)}</span>`, keyName(k.act), one && cap(k.sw)];
  if (save.ctrl[i] === 'touch') return [icon('stick', 52), 'Tap', one && icon('swap', 20)];
  if (n < 0) return [icon('mouse', 52), 'Click', one && 'Right click']; return [icon('pad', 52), padLost(i) ? 'Not found' : 'A', one && 'LB'];
}
// A dish shown as pictures: each ingredient with the tool it needs.
function howTo(id) {
  const r = RBY[id], part = c => { const raw = RAW_OF[c], g = ING[raw], t = g.cook ? 'flame' : g.chop ? 'knife' : g.pull ? 'tap' : ''; return `<span class="part">${pic('f', raw, 32)}${t ? icon(t, 22) : ''}</span>`; };
  return `<div class="how" title="${r.name}">${pic('d', id, 52)}<div>${r.c.map(part).join('')}</div></div>`;
}
function startReady(cfg) {
  if (room && room.host) seat();
  current = cfg; using = []; cfg.people = save.people; ready = everyone().map(() => false); G = newGame(cfg); if (room && !isGuest() && comic) comic = null; V.pops = []; paused = false;
  const z = save.people > 2 ? 62 : 84, cook = i => { const [move, act, sw] = howMove(i); return `<button class="who c${i}" id="rd${i}" data-a="rd:${i}"><span>${pic('p', i, z)}${sw ? pic('p', 1, z) : ''}</span><span class="mv">${room ? `<strong>${esc(nameOf(i))}</strong>` : ''}${move}${sw ? `<span class="swp">Switch cook ${sw}</span>` : ''}</span><b>${act}</b></button>`; };
  const chip = (i, t) => `<span class="chip">${icon(i, 30)}${t}</span>`, l = L10(cfg.loc, LOCS), chips = [];
  if (l.tip) chips.push(chip({ pasar: 'throw', pantai: 'pantai', feri: 'belt', kl: 'again', silang: 'silang', pulau: 'pulau', sushi: 'belt', ais: 'ais' }[l.id], l.tip));
  for (const e of [cfg.event, cfg.event2]) if (e && e !== 'calm') chips.push(chip(e, L10(e, EVENTS).tip));
  if (cfg.perk) chips.push(chip(cfg.perk === 'calm' ? 'music' : cfg.perk, L10(cfg.perk, PERKS).tip)); if (cfg.night < 3 && !cfg.daily) chips.push(chip('throw', 'Throw to each other'));
  const own = BOOSTS.filter(b => !isGuest() && save.boost[b.id] > 0 && !cfg.daily && !cfg.boosted);
  show('ready', `<div class="panel"><header><button data-a="back" aria-label="Back">${icon('back', 24)}</button><h2>${cfg.daily ? 'Daily' : 'Level ' + cfg.night}</h2><button data-a="set" aria-label="Controls" title="Controls">${icon('gear', 24)}</button></header>${chips.length ? `<div class="chips">${chips.join('')}</div>` : ''}<div class="hows">${cfg.menu.map(howTo).join('')}</div>${own.length ? `<div class="chips">${own.map(b => `<button class="chip bo" data-a="use:${b.id}" aria-pressed="false">${icon(b.id, 28)}${b.tip} x${save.boost[b.id]}</button>`).join('')}</div>` : ''}<div class="whos n${save.people}">${everyone().map(cook).join('')}</div></div>`, { set: () => showSettings(() => startReady(cfg)), use: (id, n) => { const k = using.indexOf(id); if (k < 0) using.push(id); else using.splice(k, 1); n.classList.toggle('on', k < 0); n.setAttribute('aria-pressed', k < 0); }, rd: i => { if (!mySeats().includes(+i)) return; if (isGuest()) { room.link.send({ t: 'rd' }); markReady(+i); } else setReady(+i); }, back: () => isGuest() ? leaveRoom() : leave(cfg) }, 500);
}
const leave = cfg => { G = null; paused = false; if (cfg.daily) goHome(); else showMap(cfg.night); };
function setReady(i) { if (ready[i]) return; if (padLost(i)) return showSettings(() => startReady(current)); markReady(i); tellAll(); const all = () => screenName === 'ready' && ready.every(Boolean); if (all()) setTimeout(() => { if (all()) { if (using.length) { using.forEach(id => save.boost[id]--); current = withBoosts(current, using); current.boosted = 1; G = newGame(current); persist(); } if (room) { room.gid++; for (const m of room.all) { m.q = []; m.ack = 0; m.fx = []; } } hide(); calmFrames = 0; goSign(); } }, 350); }
function markReady(i) { if (ready[i]) return; ready[i] = true; const n = $('rd' + i); n.classList.add('ok'); n.querySelector('b').textContent = 'Ready'; SFX.catch(); }
const goSign = () => { voice('salam'); V.pops.push({ txt: 'Go!', x: 480, y: 300, size: 64, life: 1.4, col: COL.yellow }); SFX.win(); };

function pause() { if (isGuest()) { if (room.link) room.link.send({ t: 'pause' }); return; } paused = true; show('pause', `<div class="panel small"><h2>Paused</h2><button class="main" data-a="res">Play</button><button data-a="re">Restart</button><button data-a="set">${everyone().some(padLost) ? 'Controller not found' : 'Controls'}</button><button data-a="quit">Quit level</button></div>`, { set: () => showSettings(pause), res: resume, re: () => startReady(current), quit: () => leave(current) }); }
function resume() { if (isGuest()) { if (room.link) room.link.send({ t: 'res' }); return; } paused = false; hide(); last = performance.now(); calmFrames = 0; }

const FORFEITS = ['makes the drinks', 'gives a 5-minute massage', 'washes the dishes', 'imitates the winner', 'fetches the winner’s charger', 'gives three compliments', 'loses the movie choice', 'sings a chorus, standing', 'tells how you two met', 'fetches a snack', 'becomes the blanket', 'says “yes, chef” all night', 'folds the laundry', 'dances for 20 seconds', 'draws the winner', 'plans the next date', 'turns off the lights', 'does ten squats', 'gives up the good pillow', 'tells one secret', 'cooks dinner this week', 'takes a silly photo', 'speaks only in questions', 'gives a long hug'];
const COUPLE = /massage|two met|blanket|date|pillow|hug|secret/;
const pickForfeit = () => { const l = save.people > 2 ? FORFEITS.filter(f => !COUPLE.test(f)) : FORFEITS; return l[Math.floor(Math.random() * l.length)]; };
const scoreRow = (i, pts, top) => `<div class="score c${i} ${top.includes(i) ? 'win' : ''}">${pic('p', i, pts.length > 2 ? 56 : 84)}<strong>${esc(nameOf(i))}</strong><em>${pts[i]}</em>${top.includes(i) ? icon('trophy', 36) : ''}</div>`;
const duelRow = (served, rival, lost, night) => `<div class="duel ${lost ? 'bad' : ''}">${icon('smile', 34)}<em>${served}</em>${icon('vs', 30)}<em>${rival}</em>${face(chapterOf(night))}<strong>${lost ? 'Need ' + (rival + 1) + ' to win' : 'You win!'}</strong></div>`;
function endNight() {
  const g = G, c = g.c, r = finishNight(save, g, today()), lost = r.beat === false; persist(); SFX[lost ? 'lost' : 'win'](); voice(lost ? 'late' : c.rival ? 'win' : 'bye', 1); const won = r.top.length > 0, loser = r.low[Math.floor(Math.random() * r.low.length)];
  const got = []; if (r.gift) got.push(`${icon('gift', 30)}${pic('h', r.gift, 46)}`); r.mastery.forEach(([k, n]) => got.push(`${pic('d', k, 32)}+${n * 10}%`)); r.stories.forEach(([i]) => got.push(`${pic('p', 'r' + i, 44)}${icon('book', 24)}`)); if (r.daily) got.push(`${icon('day', 28)}x${save.daily.streak}`); if (r.bonus) got.push(`${icon('coin', 26)}+${r.bonus}`);
  const line = () => !won ? (r.points.length > 2 ? 'A tie!' : 'A tie! Hug it out') : `<strong>${esc(nameOf(loser))}</strong> ${tellForfeit(pickForfeit())}`;
  if (room) room.end = { r, served: g.served, total: g.total, night: c.night };
  const tellForfeit = f => { if (room) { room.end.forfeit = [loser, FORFEITS.indexOf(f)]; tellAll(); } return f; };
  let nx = 0; for (let n = save.night; n < save.night + 12 && !nx; n++) if (giftAt(n) || newAt(n).length) nx = n; const at = save.night - 1, end = Math.max(TOTAL, (pageOf(save.night) + 1) * LEVELS);
  const goal = r.daily ? '' : `<div class="goal"><span>${at} / ${end}</span><div><u style="width:${at / end * 100}%"></u></div>${nx ? `<span class="nx">${nx}${giftAt(nx) ? icon('gift', 30) : newAt(nx).slice(0, 2).join('')}</span>` : ''}</div>`;
  show('end', `<div class="panel"><header>${stars(r.stars, 60)}<span class="tot">${icon('smile', 28)}${g.served} / ${g.total}</span><span class="tot">${icon('coin', 28)}${r.money}</span></header>${c.rival ? duelRow(g.served, r.rival, lost, c.night) : ''}${g.solo ? '' : `<div class="whos">${r.points.map((_, i) => scoreRow(i, r.points, r.top)).join('')}</div>
    <p class="forfeit"><span id="ff">${line()}</span>${won ? `<button data-a="ff" aria-label="Different forfeit">${icon('dice', 24)}</button>` : ''}</p>`}${got.length ? `<div class="chips">${got.slice(0, 5).map(x => `<span class="chip">${x}</span>`).join('')}</div>` : ''}${goal}
    <div class="row last">${lost ? `<button data-a="next">${icon('home', 24)}</button><button class="main" data-a="again">Rematch</button>` : `${r.daily || r.stars < 3 ? `<button data-a="again">${icon('again', 24)}${r.daily ? 'Again' : stars(3, 20)}</button>` : ''}<button class="main" data-a="next">${r.daily ? 'Done' : 'Next'}</button>`}</div></div>`, { next: r.daily ? showTitle : () => { G = null; if (c.night === TOTAL && !lost && !save.seen.end) { save.seen.end = 1; persist(); showComic(STORY.end, () => showMap(), ['end']); } else arrive(); }, ff: () => { $('ff').innerHTML = line(); }, again: () => startReady(r.daily ? dailyCfg(today()) : Object.assign({}, lost ? Object.assign(nightCfg(save, c, c.night), { loc: c.loc, menu: c.menu }) : c, { replay: c.night < save.night })) }, 1300);
}

let story = -1;
function showBook(back) {
  const rs = RECIPES.map(r => { const n = save.mast[r.id] || 0, l = masteryLvl(n), nx = MASTERY[l]; return r.night > save.night ? `<div class="rec off">${icon('lock', 30)}Level ${r.night}</div>` : `<div class="rec" title="${r.name}">${pic('d', r.id, 44)}<p><strong>${r.name}</strong><span class="dots">${MASTERY.map((_, i) => `<u class="${i < l ? 'on' : ''}"></u>`).join('')}</span>${n}${nx ? ' / ' + nx : ''}</p></div>`; }).join('');
  const gs = REGS.map((c, i) => { const n = save.regs[i] || 0, h = HEARTS.filter(x => n >= x).length; return n ? `<button class="rec reg ${story === i ? 'sel' : ''}" data-a="who:${i}">${pic('p', 'r' + i, 66)}<span><strong>${c.name}</strong><br>${[0, 1, 2].map(k => icon(k < h ? 'heart' : 'heart0', 18)).join('')}</span></button>` : `<div class="rec off">${icon('lock', 30)}</div>`; }).join('');
  const c = REGS[story], h = c ? HEARTS.filter(x => (save.regs[story] || 0) >= x).length : 0;
  show('book', `<div class="panel wide"><header><h2>${RANKS[rankOf(save.served)][1]}</h2><span class="tot">${icon('smile', 26)}${save.served}</span><button class="main" data-back data-a="back">Close</button></header><div class="grid">${rs}</div><div class="grid">${gs}</div>${c ? `<p class="story">${h ? c.s.slice(0, h).join('<br>') : 'Serve them more to hear their story'}</p>` : ''}</div>`, { back: () => { story = -1; back(); }, who: i => { story = +i; showBook(back); refocus('who:' + i); ui.querySelector('.story').scrollIntoView(); } });
}
let sureReset = false;
let setBackTo = null;
function showSettings(back) {
  if (back) setBackTo = back; const one = save.people === 1, names = { up: 'Up', left: 'Left', down: 'Down', right: 'Right', act: 'Action', sw: 'Switch' };
  const row = i => {
    const kind = usesKeys(i) ? 'keys' : padOf(i) >= 0 ? 'pad' : save.ctrl[i], dev = (k, t) => `<button data-a="dev:${i}:${k}" class="dev ${kind === k ? 'on' : ''}" aria-pressed="${kind === k}" title="${t}" aria-label="${t}">${icon(k, 30)}</button>`;
    const line = (a, b) => `<div class="is"><span>${a}</span><b>${b}</b></div>`;
    const body = kind === 'keys' ? ['up', 'left', 'down', 'right', 'act', ...(one ? ['sw'] : [])].map(a => `<button data-a="key:${i}:${a}">${names[a]} <kbd>${rebind && rebind[0] === i && rebind[1] === a ? 'Press a key' : keyName(save.keys[i][a])}</kbd></button>`).join('')
      : kind === 'touch' ? line('Walk', 'Joystick') + line('Action', 'Round button') + (one ? line('Switch', 'Small button') : '') + `<button data-a="lefty">Joystick <b>${save.lefty ? 'Right' : 'Left'}</b></button>`
      : kind === 'mouse' ? line('Walk', 'Point') + line('Action', 'Click') + (one ? line('Switch', 'Right click') : '')
      : `<div class="is ${padLost(i) ? 'bad' : ''}"><b>Controller ${padOf(i) + 1}</b></div>` + (padLost(i) ? '<p>Plug it in, then press any button on it</p>' : line('Walk', 'Stick') + line('Action', 'A') + (one ? line('Switch', 'LB') : ''));
    return `<div class="who c${i}"><strong>${esc(nameOf(i))}</strong><div class="row devs">${TOUCH ? dev('touch', 'Touch') : dev('keys', 'Keyboard') + dev('mouse', 'Mouse')}${dev('pad', 'Controller')}</div>${body}</div>`;
  };
  show('settings', `<div class="panel ${save.people > 2 ? 'wide' : ''}"><header><h2>Settings</h2><button class="main" data-back data-a="back">Done</button></header><div class="whos sets" style="grid-template-columns:repeat(${mySeats().length},1fr)">${mySeats().map(row).join('')}</div><div class="row wrap"><button data-a="mute">Sound ${save.mute ? 'off' : 'on'}</button><button data-a="music">Music ${save.music ? 'on' : 'off'}</button><button data-a="voice">Voices ${save.voice === false ? 'off' : 'on'}</button><button data-a="hints">Hints ${save.hints ? 'on' : 'off'}</button><button data-a="def">Reset controls</button>${room ? '' : `<button data-a="wipe">${sureReset ? 'Sure? Erase all' : 'Erase progress'}</button>`}</div></div>`, {
    dev(i, k) { setDevice(+i, k); showSettings(); refocus('dev:' + i + ':' + k); }, key(i, a) { rebind = [+i, a]; showSettings(); }, mute() { save.mute = !save.mute; if (master) master.gain.value = save.mute ? 0 : .5; persist(); showSettings(); refocus('mute'); }, music() { save.music = !save.music; persist(); showSettings(); refocus('music'); }, voice() { save.voice = save.voice === false; persist(); showSettings(); refocus('voice'); voice('hai', 1); }, hints() { save.hints = !save.hints; persist(); showSettings(); refocus('hints'); },
    lefty() { save.lefty = !save.lefty; persist(); showSettings(); refocus('lefty'); },
    def() { save.lefty = false; if (room) { save.keys[room.me] = defKeys()[0]; save.ctrl[room.me] = TOUCH ? 'touch' : 'keys'; } else { save.keys = defKeys(); save.ctrl = newSave().ctrl; if (TOUCH) save.ctrl[0] = 'touch'; } persist(); showSettings(); refocus('def'); }, back() { sureReset = false; setBackTo(); },
    wipe() { if (!sureReset) { sureReset = true; showSettings(); refocus('wipe'); return; } sureReset = false; const { keys: k, names: n, ctrl, people } = save, l = save.look.map(x => ({ ...x, hat: 'none' })); save = newSave(); V.pet = null; Object.assign(save, { keys: k, names: n, ctrl, people, look: l, hints: true, music: true }); persist(); showTitle(); }
  });
}

// ---- Title scene: the two cooks keep an egg in the air ----
let titleCv = null, titleNight = 0;
function drawTitle(g, now) {
  if (!titleCv || titleNight !== save.night) { titleNight = save.night; titleCv = canvasOf(960, 540); const c = pen(titleCv); const home = CITIES[chapterOf(save.night)].id; cityArt(c, home, 960, 540, 372, 2.4);
    rr(c, 90, 60, 780, 480, 0, '#6b2c5e'); c.fillStyle = '#7d3a6b'; for (let i = 0; i < 13; i++) c.fillRect(90 + i * 60, 60, 30, 330);
    for (let i = 0; i < 13; i++) { const x = 60 + i * 64.6; c.fillStyle = i % 2 ? '#fff8f0' : COL.pink; c.fillRect(x, 128, 65, 44); c.beginPath(); c.arc(x + 32.3, 172, 32.3, 0, Math.PI); c.fill(); }
    rr(c, 150, 22, 660, 112, 16, '#1d3f7a'); rr(c, 150, 18, 660, 112, 16, COL.blue); c.strokeStyle = '#fff8f0'; c.lineWidth = 3; c.beginPath(); c.roundRect(160, 28, 640, 92, 10); c.stroke();
    rr(c, 40, 372, 880, 168, 0, '#3aa59a'); rr(c, 24, 360, 912, 26, 6, '#f7ead0'); for (let i = 0; i < 22; i++) { poly(c, [[60 + i * 40, 400], [76 + i * 40, 420], [60 + i * 40, 440], [44 + i * 40, 420]], '#2d877e'); } }
  setBack('title' + save.night, titleCv); g.clearRect(0, 0, 960, 540); const c = now / 1.1, k = c % 1, n = shown(), xs = n < 3 ? [240, 720] : n < 4 ? [140, 280, 720] : [140, 280, 680, 820], a = Math.floor(c) % n, b = (a + 1) % n, right = xs[b] > xs[a];
  xs.forEach((x, i) => { const near = i === a ? k < .2 : i === b && k > .85, z = n > 2 ? 2.3 : 2.7; g.save(); g.translate(x, 366); g.scale(z, z); g.drawImage(personSpr(save.look[i], near ? ((i === a) === right ? 2 : 3) : 0, 0, true, '', z), -30, -80 - (near ? 2 : 0), 60, 88); g.restore(); g.fillStyle = '#f7ead0'; g.fillRect(x - 90, 360, 180, 26); });
  slice(g, titleCv, 386, 154); const foods = ['fegg', 'durian', 'roti', 'fayam', 'cili', 'ais'], it = foods[Math.floor(c / 2) % foods.length], x0 = xs[a] + (right ? 45 : -45), x1 = xs[b] + (right ? -45 : 45);
  g.save(); g.translate(x0 + (x1 - x0) * k, 300 - Math.sin(k * Math.PI) * 88); g.rotate(k * 7); g.drawImage(itemSpr({ t: it }, 1.7), -34, -34, 68, 68); g.restore();
}

// ---- Main loop ----
const V = { now: 0, belt: 0, pops: [], cols: ['#2f7fd1', '#d93b69', '#23874a', '#c96a00'], looks: null, names: null, hints: true, playing: false };
let last = performance.now(), acc = 0; const perf = { n: 0, ms: 0, max: 0 };
// If play stays slow, draw fewer pixels. If that does not help, go back to the sharp picture.
const TIERS = [2, 1.5, 1.2, 1]; let tier = 0, slowT = 0, slowN = 0, calmFrames = 0, before = 0, tuned = false;
function watchSpeed(gap) {
  if (tuned || document.hidden || calmFrames++ < 90) return; slowT += gap; if (++slowN < 150) return;
  const avg = slowT / slowN; slowT = slowN = calmFrames = 0;
  if (before && avg > before * .88) { tier--; tuned = true; before = 0; fit(true); return; }
  if (avg > 1 / 42 && tier < TIERS.length - 1 && TIERS[tier + 1] < RES + .01) { before = avg; tier++; fit(true); } else before = 0;
}
function pop(o) { V.pops.push(Object.assign({ life: 1.1 }, o)); if (V.pops.length > 30) V.pops.shift(); }
function drain() {
  if (room && room.host && G.fx.length) hostFx(G.fx);
  for (const f of G.fx) {
    if (f.s && SFX[f.s]) SFX[f.s](); shout(f);
    if (f.coin) { pop({ txt: '+RM' + f.coin, x: f.cx, y: 110, col: COL.yellow, size: 20 }); if (f.team) pop({ heart: 1, x: f.cx + 44, y: 100 }); }
    else if (f.sad) pop({ icon: 'sad', x: f.cx, y: 100 }); else if (f.txt) pop({ txt: f.txt, x: f.x + OX, y: f.y + OY, col: f.col });
  } G.fx.length = 0;
}
function advance(dt) {
  if (isGuest()) return guestTick(dt);
  acc = Math.min(acc + dt, .12);
  while (acc >= DT) { acc -= DT; step(G, everyone().map(readInput)); if (room) hostTick(); drain(); chatter(); if (G.over) { acc = 0; endNight(); return; } }
  V.belt += dt * 72;
}
function render(now) {
  V.now = now; V.looks = save.look; V.names = save.names.map((_, i) => nameOf(i)); V.mouse = mouseUser(); V.hints = save.hints; V.playing = !screenName;
  if (G) drawGame(ctx, G, V); else drawTitle(ctx, now);
}
function frame(t) {
  requestAnimationFrame(frame); const gap = (t - last) / 1000, dt = Math.min(gap, .1); last = t; pollPads(); padShow(); if (G && !screenName && gap < 1) watchSpeed(gap); const a = performance.now();
  if (G && !screenName) advance(Math.max(0, dt));
  for (let i = V.pops.length - 1; i >= 0; i--) { const o = V.pops[i]; o.life -= dt; o.y -= 26 * dt; if (o.life <= 0) V.pops.splice(i, 1); }
  render(t / 1000); const ms = performance.now() - a; perf.n++; perf.ms += ms; perf.max = Math.max(perf.max, ms);
}
let fitT = 0;
// Match the canvas to real screen pixels, so nothing is stretched.
function fit(now) {
  if (TOUCH && now !== true && document.activeElement && document.activeElement.tagName === 'INPUT') return; // the phone's keyboard is open
  const d = devicePixelRatio || 1, W = innerWidth * d, H = innerHeight * d, k = Math.min(W / 960, H / 540), w = Math.round(960 * k), h = Math.round(540 * k), st = $('stage').style;
  st.width = w / d + 'px'; st.height = h / d + 'px'; st.left = Math.round((W - w) / 2) / d + 'px'; st.top = Math.round((H - h) / 2) / d + 'px'; ui.style.transform = `scale(${w / d / 960})`;
  clearTimeout(fitT); if (now === true) sharpen(k); else fitT = setTimeout(sharpen, 160, k);
}
function sharpen(k) {
  const r = Math.max(.5, Math.min(TIERS[tier], k)); if (Math.abs(r - RES) < .001 && cv.width === Math.round(960 * r)) return;
  RES = r; for (const c of [$('bg'), cv]) { c.width = Math.round(960 * r); c.height = Math.round(540 * r); } ctx.setTransform(r, 0, 0, r, 0, 0);
  dropPictures(); titleCv = null; photos = []; paintIcons(); if (comic) { const n = ui.querySelectorAll('.pn'); n.forEach((c, i) => c.replaceWith(comicDraw(i))); }
}
