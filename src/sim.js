// Warung Berdua: game rules. No DOM or canvas here, so it can be tested headless.
const T = 52, COLS = 17, ROWS = 7, DT = 1 / 60, NIGHT_LEN = 150, SEATS = 6;

const ING = {
  rice: { n: 'rice', ready: 1 }, sambal: { n: 'sambal', ready: 1 }, kari: { n: 'curry', ready: 1 }, sirap: { n: 'rose syrup', ready: 1 },
  egg: { n: 'egg', cook: 'fegg', time: 5 }, ayam: { n: 'chicken', cook: 'fayam', time: 8 }, dough: { n: 'dough', cook: 'roti', time: 6 },
  mee: { n: 'noodles', cook: 'fmee', time: 7 }, satay: { n: 'satay', cook: 'fsatay', time: 8 },
  timun: { n: 'cucumber', chop: 'ctimun' }, ais: { n: 'ice', chop: 'cais' }, durian: { n: 'durian', chop: 'cdurian' }, cili: { n: 'chilli', chop: 'ccili' },
  kopi: { n: 'coffee', pull: 'wkopi' }, gula: { n: 'palm sugar', ready: 1 }, kuah: { n: 'soup', ready: 1 }, kacang: { n: 'peanut sauce', ready: 1 }, kimchi: { n: 'kimchi', ready: 1 }, bun: { n: 'bun', ready: 1 }, keju: { n: 'cheese', ready: 1 },
  udang: { n: 'prawn', cook: 'fudang', time: 6 }, daging: { n: 'beef', cook: 'fdaging', time: 9 }, kentang: { n: 'potato', cook: 'fkentang', time: 7 }, dori: { n: 'white fish', cook: 'fdori', time: 8 }, ikan: { n: 'salmon', chop: 'cikan' }, tomato: { n: 'tomato', chop: 'ctomato' },
  tea: { n: 'tea', pull: 'teh' }, milo: { n: 'choc malt', pull: 'dmilo' }
};
const RAW_OF = {};
for (const k in ING) { const g = ING[k]; RAW_OF[g.ready ? k : g.cook || g.chop || g.pull] = k; }
// A pulled drink turns cold at the ice box.
const ICED = { teh: 'iteh', dmilo: 'imilo', wkopi: 'ikopi' }, DRINK = { teh: 1, dmilo: 1, wkopi: 1, iteh: 1, imilo: 1, ikopi: 1 };
// Delivery riders take food in a box, never on a plate. Made-up names. First levels with riders and with cold drinks:
const RIDERS = [{ n: 'Gerab', col: '#1fa84f' }, { n: 'Pandan', col: '#e83e8c' }, { n: 'Sopi', col: '#f2622e' }], BOX_AT = 16, ICE_AT = 21;
const isPart = t => RAW_OF[t] && !DRINK[t];

const RECIPES = [
  { id: 'teh', name: 'Teh tarik', c: ['teh'], p: 4, night: 1 },
  { id: 'telur', name: 'Nasi telur', c: ['rice', 'fegg'], p: 7, night: 1 },
  { id: 'lemak', name: 'Nasi lemak', c: ['rice', 'fegg', 'sambal'], p: 9, night: 2 },
  { id: 'canai', name: 'Roti canai', c: ['roti', 'kari'], p: 7, night: 4 },
  { id: 'mee', name: 'Mee goreng', c: ['fmee', 'fegg'], p: 9, night: 6 },
  { id: 'abc', name: 'ABC', c: ['cais', 'sirap'], p: 8, night: 8 },
  { id: 'satay', name: 'Satay', c: ['fsatay', 'ctimun'], p: 11, night: 10 },
  { id: 'kandar', name: 'Nasi kandar', c: ['rice', 'fayam', 'kari'], p: 12, night: 12 },
  { id: 'rotitelur', name: 'Roti telur', c: ['roti', 'fegg', 'kari'], p: 11, night: 14 },
  { id: 'milo', name: 'Choc malt tarik', c: ['dmilo'], p: 6, night: 16 },
  { id: 'durian', name: 'Pulut durian', c: ['rice', 'cdurian'], p: 11, night: 18 },
  { id: 'pedas', name: 'Mee pedas', c: ['fmee', 'ccili', 'fegg'], p: 13, night: 20 },
  { id: 'special', name: 'Nasi lemak ayam', c: ['rice', 'fegg', 'sambal', 'fayam'], p: 16, night: 22 },
  { id: 'kopi', name: 'Kopi putih Ipoh', c: ['wkopi'], p: 7, night: 24 },
  { id: 'cendol', name: 'Cendol', c: ['cais', 'gula', 'sirap'], p: 12, night: 28 },
  { id: 'kuetiau', name: 'Char kuey teow', c: ['fmee', 'fudang'], p: 13, night: 32 },
  { id: 'burger', name: 'Burger tepi jalan', c: ['bun', 'fdaging'], p: 12, night: 42 },
  { id: 'bspecial', name: 'Burger special', c: ['bun', 'fdaging', 'fegg'], p: 15, night: 53 },
  { id: 'prawn', name: 'Chilli prawn rice', c: ['rice', 'fudang', 'ccili'], p: 15, night: 62 },
  { id: 'tomyam', name: 'Tom yam', c: ['kuah', 'fudang', 'ccili'], p: 16, night: 72 },
  { id: 'gado', name: 'Gado-gado', c: ['ctimun', 'fegg', 'kacang'], p: 14, night: 82 },
  { id: 'sushi', name: 'Sushi', c: ['rice', 'cikan'], p: 14, night: 92 },
  { id: 'ramen', name: 'Ramen', c: ['kuah', 'fmee', 'fegg'], p: 17, night: 96 },
  { id: 'bibimbap', name: 'Bibimbap', c: ['rice', 'kimchi', 'fegg'], p: 15, night: 102 },
  { id: 'kebab', name: 'Kebab', c: ['roti', 'fdaging', 'ctomato'], p: 18, night: 112 },
  { id: 'koshari', name: 'Koshari', c: ['rice', 'fmee', 'ctomato'], p: 17, night: 122 },
  { id: 'pizza', name: 'Pizza', c: ['roti', 'keju', 'ctomato'], p: 17, night: 132 },
  { id: 'steak', name: 'Steak frites', c: ['fdaging', 'fkentang'], p: 17, night: 142 },
  { id: 'fishchips', name: 'Fish and chips', c: ['fdori', 'fkentang'], p: 17, night: 152 },
  { id: 'cheeseb', name: 'Cheeseburger', c: ['bun', 'fdaging', 'keju'], p: 18, night: 162 },
  { id: 'icefish', name: 'Penguin platter', c: ['cikan', 'cais'], p: 17, night: 172 },
  { id: 'moon', name: 'Moon toast', c: ['roti', 'keju'], p: 15, night: 182 },
  { id: 'opah', name: 'Nasi Opah', c: ['rice', 'fudang', 'sambal', 'ctimun'], p: 24, night: 192 }
];
const RBY = {}; for (const r of RECIPES) { r.key = r.c.slice().sort().join('+'); r.drink = !!DRINK[r.c[0]]; RBY[r.id] = r; }

// S serve, # counter, O stove, X extra stove slot, B board, T tarik, P plates, G bin, C crate slot, ~ tide, ><^v belts
const LOCS = [
  { id: 'kampung', name: 'Kampung', night: 1, tip: '', map: [
    '#SSSSSSSSSSSSSSS#', 'C...............C', 'C...............P', 'C....OO#XX#B....C', 'T...............P', 'T...............C', '##C#C##G##C#C##B#'] },
  { id: 'pasar', pat: 1.1, name: 'Pasar malam', night: 3, tip: 'Throw food across', map: [
    '#SSSSSSS#SSSSSSS#', 'C.......#.......C', 'C.......#.......O', 'C.......#.......O', 'P.......#.......X', 'B.......#.......T', '#CC#C#G###GXC#CC#'] },
  { id: 'pantai', pat: 1.25, name: 'Pantai', night: 7, tip: 'Mind the tide', map: [
    '#SSSSSSSSSSSSSSS#', 'C.....~~~~~.....C', 'C.....~~~~~.....C', 'O.....~~~~~.....P', 'O.....~~~~~.....T', 'X.....~~~~~.....C', '#CXCG######GCCCB#'] },
  { id: 'feri', pat: 1.15, name: 'Feri Penang', night: 11, tip: 'Belts move you', map: [
    '#SSSSSSSSSSSSSSS#', 'C...............C', 'C..>>>>>>>>>>v..O', 'P..^#C#T#X#B#v..O', 'C..^<<<<<<<<<<..X', 'C...............G', '#CC#P##CG##C#CB##'] },
  { id: 'kl', pat: 1.1, name: 'KL rooftop', night: 15, tip: 'Crates swap places', map: [
    '#SSSSSSSSSSSSSSS#', 'C.......#.......C', 'C.......C.......O', 'P...#.......#...O', 'T.......C.......X', 'C.......#.......P', '##C#CBG###GBX#C##'] },
  { id: 'silang', pat: 1.1, name: 'Crossroads', night: 41, tip: 'Narrow lanes', map: [
    '#SSSSSSSSSSSSSSS#', 'C...#.......#...C', 'P...O...C...O...P', 'C.......#.......C', 'T...X...C...X...B', 'C...#.......#...C', '##G##C##T##C##G##'] },
  { id: 'pulau', pat: 1.1, name: 'Islands', night: 61, tip: 'Three islands', map: [
    '#SSSSSSSSSSSSSSS#', 'C...............C', 'C..#O#..P..#C#..C', 'T..X##..G..##B..T', 'C..#O#..P..#C#..C', 'C...............X', '#CC##C##C##C##CC#'] },
  { id: 'sushi', pat: 1.15, name: 'Conveyor', night: 91, tip: 'Belts move food', map: [
    '#SSSSSSSSSSSSSSS#', 'C...............C', 'C.>>>>>>>>>>>>>.O', 'P.......#.......O', 'C.<<<<<<<<<<<<<.X', 'T...............C', '#CCG#B##P##CC#G##'] },
  { id: 'ais', pat: 1.15, name: 'Ice floor', night: 171, tip: 'Icy floor', map: [
    '#SSSSSSSSSSSSSSS#', 'C...............C', 'O...#C#...#C#...P', 'O...............T', 'X...#C#...#C#...B', 'C...............C', '#C##G##C#C##G##C#'] }
];
// The journey: ten levels in each city, the tenth against a rival cook.
const CITIES = [
  { id: 'kk', name: 'Kuala Kangsar' }, { id: 'taiping', name: 'Taiping' }, { id: 'ipoh', name: 'Ipoh' }, { id: 'penang', name: 'Penang' }, { id: 'kl', name: 'Kuala Lumpur' },
  { id: 'klcc', name: 'KLCC' }, { id: 'sg', name: 'Singapore' }, { id: 'bkk', name: 'Bangkok' }, { id: 'jkt', name: 'Jakarta' }, { id: 'tokyo', name: 'Tokyo' },
  { id: 'seoul', name: 'Seoul' }, { id: 'ist', name: 'Istanbul' }, { id: 'cairo', name: 'Cairo' }, { id: 'rome', name: 'Rome' }, { id: 'paris', name: 'Paris' },
  { id: 'london', name: 'London' }, { id: 'ny', name: 'New York' }, { id: 'pole', name: 'South Pole' }, { id: 'moon', name: 'The Moon' }, { id: 'home', name: 'Home again' }
];
const chapterOf = n => Math.floor((n - 1) / 10) % CITIES.length;
// A rival serves this share of everyone who comes. Beat it to move on.
const rivalShare = n => Math.min(.8, .5 + .015 * Math.floor((n - 1) / 10));
// Bigger teams meet tougher rivals.
const rivalScore = G => Math.floor(Math.min(.88, G.c.rival + .04 * Math.max(0, G.c.people - 2)) * (G.served + G.lost));
const EVENTS = [
  { id: 'calm', name: 'Quiet night', night: 1, mult: 1, tip: 'Quiet' },
  { id: 'rain', name: 'Heavy rain', night: 5, mult: 1.15, tip: 'Slippery floor' },
  { id: 'cat', name: 'Hungry cat', night: 5, mult: 1.15, tip: 'Chase the cat' },
  { id: 'dark', name: 'Blackout', night: 9, mult: 1.25, tip: 'Lights go out' },
  { id: 'bola', name: 'Football night', night: 9, mult: 1.2, tip: 'Big crowds' },
  { id: 'date', name: 'Date night', night: 9, mult: 1.1, tip: 'Cook together' },
  { id: 'ghost', name: 'Friendly ghost', night: 13, mult: 1.3, tip: 'Stand together' },
  { id: 'swap', name: 'Body swap', night: 17, mult: 1.4, tip: 'You swap bodies' },
  { id: 'gang', name: 'Biker gang', night: 19, mult: 1.25, tip: 'Three same orders' },
  { id: 'critic', name: 'Food critic', night: 19, mult: 1.2, tip: 'Gold pays 4x' },
  { id: 'wind', name: 'Strong wind', night: 34, mult: 1.25, tip: 'Wind pushes you' },
  { id: 'sale', name: 'Big sale', night: 46, mult: .85, tip: 'Double crowd' },
  { id: 'quake', name: 'Earthquake', night: 94, mult: 1.35, tip: 'Counters shake' }
];
const PERKS = [
  { id: 'stove', name: 'Borrowed stove', tip: 'Extra stove' },
  { id: 'calm', name: 'Live music', tip: 'Patient crowd' },
  { id: 'tips', name: 'Payday crowd', tip: 'Double tips' },
  { id: 'feet', name: 'Strong kopi', tip: 'Fast feet' },
  { id: 'noburn', name: 'Gentle fire', tip: 'No burning' }
];

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const pick = (r, a) => a[Math.floor(r() * a.length)];
function shuffle(r, a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hyp = (a, b) => Math.sqrt(a * a + b * b);

const menuRaws = menu => [...new Set(menu.flatMap(id => RBY[id].c.map(c => RAW_OF[c])))];
function pickMenu(r, night) {
  const pool = RECIPES.filter(x => x.night <= night), size = night < 2 ? 2 : night < 6 ? 3 : night < 14 ? 4 : 5;
  const fresh = pool.filter(x => night - x.night < 2).map(x => x.id);
  const drinks = pool.filter(x => x.drink).map(x => x.id);
  const menu = fresh.slice(0, 2), here = pool.filter(x => night > 22 && chapterOf(x.night) === chapterOf(night) && !x.drink).map(x => x.id);
  if (!menu.length && here.length) menu.push(pick(r, here));
  if (!menu.some(id => RBY[id].drink)) menu.push(pick(r, drinks));
  for (const x of shuffle(r, pool.slice())) {
    if (menu.length >= size) break;
    if (!menu.includes(x.id) && menuRaws([...menu, x.id]).length <= 8) menu.push(x.id);
  }
  return menu;
}

function baseCfg(o) {
  return Object.assign({ seed: 1, loc: 'kampung', event: 'calm', event2: null, perk: null, menu: ['teh', 'telur'], night: 1, heat: 1, mastery: {},
    speed: 1, cook: 1, burn: 1, patience: 1, stoves: 0, auto: false, reach: 0, price: 1, regulars: 0, city: 'kk', tip: 1, chop: 0, pull: 0, safe: 0, grip: 0, eggs: 1, rival: 0, people: 2, box: false, ice: false, boxNew: false }, o);
}

// More people, more customers. One person runs both cooks and switches between them.
const CROWD = [0, .5, 1, 1.5, 1.9], WAITS = [0, 1.2, 1, .9, .8];
function newGame(c) {
  const r = rng(c.seed), loc = LOCS.find(l => l.id === c.loc), ev = EVENTS.find(e => e.id === c.event), ev2 = EVENTS.find(e => e.id === c.event2);
  const G = { c, r, loc, evs: [c.event, c.event2].filter(Boolean), mult: ev.mult * (ev2 ? ev2.mult * 1.15 : 1), t: 0, grid: [], floor: [], fly: [], cust: [], fx: [], money: 0, tips: 0, served: 0, lost: 0, total: 0, combo: 0, bestCombo: 0,
    next: 2, over: false, turn: 0, solo: c.people === 1, sel: 0, tide: false, tideWarn: false, dark: false, cat: null, catT: 14, ghost: null, ghostT: 12, shuffleT: 40, swapT: 25, vipT: 35,
    menu: c.menu, dish: {}, safe: c.safe, quakeT: 22, rideT: 8, rides: 0, colds: 0, wind: 0, uid: 1, version: 0, warn: '' };
  let xs = c.stoves + (c.perk === 'stove' ? 1 : 0) + (c.people > 2 ? 1 : 0);
  const slots = [];
  for (let y = 0; y < ROWS; y++) { G.grid.push([]); for (let x = 0; x < COLS; x++) {
    const ch = loc.map[y][x], t = { k: 'counter', x, y, item: null, prog: 0, done: false, st: null };
    if (ch === '.') t.k = 'floor'; else if (ch === 'S') t.k = 'serve'; else if (ch === 'O') t.k = 'stove';
    else if (ch === 'X') { if (xs > 0) { t.k = 'stove'; xs--; } } else if (ch === 'B') t.k = 'board'; else if (ch === 'T') t.k = 'tarik';
    else if (ch === 'P') t.k = 'plates'; else if (ch === 'G') t.k = 'trash'; else if (ch === '~') t.k = 'water'; else if (ch === 'C') slots.push(t);
    else if ('><^v'.includes(ch)) { t.k = 'belt'; t.bx = ch === '>' ? 1 : ch === '<' ? -1 : 0; t.by = ch === 'v' ? 1 : ch === '^' ? -1 : 0; }
    G.grid[y].push(t);
  } }
  shuffle(r, slots); menuRaws(c.menu).forEach((ing, i) => { slots[i].k = 'crate'; slots[i].ing = ing; });
  if (c.box) station(G, 'boxes', 'plates'); if (c.ice) station(G, 'ice', 'tarik');
  const P = (x, y) => ({ x, y, vx: 0, vy: 0, fx: 0, fy: -1, hold: null, stun: 0, walk: 0, moving: false, shake: 0, bump: 0, aim: null, still: 0, st: newStats() });
  const row = loc.id === 'pulau' ? 1.5 : 2.5; G.p = [P(3.5 * T, row * T), P(13.5 * T + (loc.id === 'feri' ? T : 0), row * T), P(2.5 * T, 5.5 * T), P(14.5 * T, 5.5 * T)].slice(0, Math.max(2, c.people));
  return G;
}

// Turn the free counter closest to a station into a new one. Counters that divide the kitchen stay as they are.
function station(G, kind, by) {
  const all = G.grid.flat(), sides = t => [[0, 1], [0, -1], [1, 0], [-1, 0]].filter(([a, b]) => walkable(G, G.grid[t.y + b] && G.grid[t.y + b][t.x + a])).length; let best = null, bd = 1e9;
  for (const t of all) if (t.k === 'counter' && sides(t) === 1) for (const o of all) if (o.k === by) { const d = hyp(t.x - o.x, t.y - o.y); if (d < bd) { bd = d; best = t; } }
  if (best) best.k = kind;
}

// The mix-up event moves every person on to the next cook.
const cookOf = (G, who) => G.solo ? G.sel : (who + G.turn) % G.p.length;
const whoOf = (G, i) => G.solo ? 0 : (i - G.turn + G.p.length) % G.p.length;
const mates = (G, i) => G.p.filter((_, j) => j !== i);
const hasEv = (G, id) => G.evs.includes(id);
const tileAt = (G, x, y) => { const r = G.grid[Math.floor(y / T)]; return r && r[Math.floor(x / T)]; };
const walkable = (G, t) => !!t && (t.k === 'floor' || t.k === 'belt' || (t.k === 'water' && !G.tide));
const mk = (t, w) => ({ t, by: 1 << w, c: t === 'plate' ? [] : null });
const itemKey = it => it.t === 'plate' ? it.c.slice().sort().join('+') : it.t;
const sfx = (G, s) => G.fx.push({ s });
const say = (G, x, y, txt, col) => G.fx.push({ x, y, txt, col });

function canAdd(G, plate, part) {
  if (!isPart(part) || plate.c.includes(part)) return false;
  const all = [...plate.c, part];
  return G.menu.some(id => !RBY[id].drink && all.every(c => RBY[id].c.includes(c)));
}
function addPart(G, plate, it) { if (!canAdd(G, plate, it.t)) return false; plate.c.push(it.t); plate.by |= it.by; return true; }
const orderKey = c => c.cold ? ICED[RBY[c.dish].c[0]] : RBY[c.dish].key;
function wanted(G, it) {
  if (it.t !== 'plate' && !DRINK[it.t]) return null;
  const k = itemKey(it); let best = null;
  for (const c of G.cust) if (c.state !== 'out' && orderKey(c) === k && !c.box === !it.box && (!best || c.pat < best.pat)) best = c;
  return best;
}

function serve(G, it, w) {
  const c = wanted(G, it); if (!c) return false;
  const R = RBY[c.dish], team = !!(it.by & it.by - 1);
  if (team) { G.combo += hasEv(G, 'date') ? 2 : 1; G.bestCombo = Math.max(G.bestCombo, G.combo); }
  const mult = 1 + Math.min(G.combo, 20) * 0.1;
  const price = (R.p + (c.cold ? 2 : 0)) * (c.box ? 1.5 : 1), base = price * G.c.price * G.mult * (1 + 0.1 * (G.c.mastery[c.dish] || 0)) * (c.vip ? 4 : 1);
  const tip = price * 0.5 * (c.pat / c.max) * mult * (G.c.perk === 'tips' ? 2 : 1) * G.c.tip;
  const sum = Math.round(base + tip);
  G.money += sum; G.tips += tip; G.served++; G.dish[c.dish] = (G.dish[c.dish] || 0) + 1;
  c.state = 'out'; c.happy = true; c.vx = G.r() < 0.5 ? -1 : 1;
  if (c.reg != null) (G.regs = G.regs || []).push(c.reg);
  G.p[w].st.points += 3; G.p[w].st.serves++; if (c.vip) G.p[w].st.vips++;
  G.p.forEach((q, j) => { if (j !== w && it.by >> j & 1) q.st.points += 2; });
  G.fx.push({ s: team ? 'team' : 'coin', coin: sum, cx: c.x, team });
  return true;
}

// Put an item on a station. Returns undefined when refused, otherwise what stays in the hand.
function put(G, tl, it, w) {
  const g = ING[it.t], P = G.p[w].st;
  switch (tl.k) {
    case 'serve': return serve(G, it, w) ? null : undefined;
    case 'trash': if (it.t !== 'burnt' && !(it.t === 'plate' && !it.c.length)) P.bins++; sfx(G, 'bin'); return null;
    case 'stove': case 'board': case 'tarik': {
      const want = tl.k === 'stove' ? 'cook' : tl.k === 'board' ? 'chop' : 'pull';
      if (!tl.item && g && g[want]) { tl.item = it; tl.prog = 0; tl.done = false; tl.st = P; P.points++; sfx(G, tl.k === 'stove' ? 'sizzle' : 'put'); return null; }
      if (tl.item && tl.done && it.t === 'plate' && addPart(G, it, tl.item)) { tl.item = null; tl.done = false; tl.prog = 0; it.by |= 1 << w; P.points++; sfx(G, 'plate'); return it; }
      return undefined;
    }
    case 'counter': {
      if (!tl.item) { tl.item = it; sfx(G, 'put'); return null; }
      const o = tl.item;
      if (it.t === 'plate' && o.t !== 'plate' && addPart(G, it, o)) { tl.item = null; P.points++; sfx(G, 'plate'); return it; }
      if (o.t === 'plate' && it.t !== 'plate' && addPart(G, o, it)) { P.points++; sfx(G, 'plate'); return null; }
      if (o.t === 'plate' && it.t === 'plate' && it.c.every(c => canAdd(G, o, c)) && G.menu.some(id => [...o.c, ...it.c].every(c => RBY[id].c.includes(c)))) { o.c.push(...it.c); o.by |= it.by; sfx(G, 'plate'); return null; }
      return undefined;
    }
    case 'crate':
      if (it.t === tl.ing) { sfx(G, 'put'); return null; }
      if (it.t === 'plate' && ING[tl.ing].ready && addPart(G, it, mk(tl.ing, w))) { P.points++; sfx(G, 'plate'); return it; }
      return undefined;
    case 'ice': if (!ICED[it.t]) return undefined; it.t = ICED[it.t]; it.by |= 1 << w; P.points++; sfx(G, 'ding'); return it;
    // Food can move between a plate and a box, so a mix-up never wastes a dish.
    case 'boxes': case 'plates': {
      const box = tl.k === 'boxes';
      if (it.t === 'plate') { if (!it.box === !box) return it.c.length ? undefined : null; it.box = box; sfx(G, 'plate'); return it; }
      if (isPart(it.t)) { const pl = mk('plate', w); pl.box = box; if (addPart(G, pl, it)) { sfx(G, 'plate'); return pl; } }
      return undefined;
    }
  }
  return undefined;
}

const REACH = 70;
function findTarget(G, i) {
  const p = G.p[i], px = p.x + p.fx * 38, py = p.y + p.fy * 38, lim = p.hold ? 34 : 40;
  if (p.aim && p.aim.tile) return hyp((p.aim.tile.x + .5) * T - p.x, (p.aim.tile.y + .5) * T - p.y) < REACH ? { tile: p.aim.tile } : {};
  if (p.aim && p.aim.floor) return hyp(p.aim.floor.x - p.x, p.aim.floor.y - p.y) < 40 && G.floor.includes(p.aim.floor) ? { floor: p.aim.floor } : {};
  let best = null, bd = lim + 11; const toss = p.aim && p.aim.toss;
  const cx = Math.floor(px / T), cy = Math.floor(py / T);
  if (!toss) for (let y = cy - 1; y <= cy + 1; y++) for (let x = cx - 1; x <= cx + 1; x++) {
    const t = G.grid[y] && G.grid[y][x]; if (!t || t.k === 'floor' || t.k === 'belt' || t.k === 'water') continue;
    const plain = t.k === 'counter' && !t.item; if (plain && !p.hold) continue;
    const d = hyp((x + .5) * T - px, (y + .5) * T - py); if (d < lim && d + (plain ? 10 : 0) < bd) { bd = d + (plain ? 10 : 0); best = { tile: t }; }
  }
  if (best) return best;
  let fi = null; bd = 42;
  if (!toss) for (const f of G.floor) { const d = Math.min(hyp(f.x - px, f.y - py), hyp(f.x - p.x, f.y - p.y)); if (d < bd) { bd = d; fi = { floor: f }; } }
  if (fi && (!p.hold || (p.hold.t === 'plate' && fi.floor.it.t !== 'plate' && canAdd(G, p.hold, fi.floor.it.t)))) return fi;
  if (p.hold) for (const q of mates(G, i)) if (hyp(q.x - px, q.y - py) < 36) return { mate: q };
  return {};
}

// Give an item to a cook in mid-air or by hand. Returns true if taken.
function give(G, j, it) {
  const q = G.p[j]; if (q.stun > 0) return false;
  if (!q.hold) { it.by |= 1 << j; q.hold = it; return true; }
  if (q.hold.t === 'plate' && it.t !== 'plate' && addPart(G, q.hold, it)) { q.hold.by |= 1 << j; return true; }
  if (it.t === 'plate' && q.hold.t !== 'plate' && addPart(G, it, q.hold)) { it.by |= 1 << j; q.hold = it; return true; }
  return false;
}

function act(G, i) {
  const p = G.p[i]; if (p.stun > 0) return;
  p.bump = .28;
  const tg = findTarget(G, i), tl = tg.tile;
  if (tl) {
    if (p.hold) {
      const res = put(G, tl, p.hold, i);
      if (res === undefined) { p.shake = .3; sfx(G, 'no'); } else p.hold = res;
      return;
    }
    if (tl.k === 'crate') { p.hold = mk(tl.ing, i); sfx(G, 'take'); }
    else if (tl.k === 'plates' || tl.k === 'boxes') { p.hold = mk('plate', i); p.hold.box = tl.k === 'boxes'; sfx(G, 'take'); }
    else if (tl.item && tl.k === 'counter') { p.hold = tl.item; p.hold.by |= 1 << i; tl.item = null; sfx(G, 'take'); }
    else if (tl.item && tl.done) { p.hold = tl.item; p.hold.by |= 1 << i; tl.item = null; tl.done = false; tl.prog = 0; sfx(G, 'take'); }
    else if (tl.item && tl.k !== 'stove') { tl.prog += 1; tl.item.by |= 1 << i; p.st.taps++; sfx(G, tl.k === 'board' ? 'chop' : 'pour'); finishTap(G, tl, i); }
    return;
  }
  if (tg.floor) {
    G.floor.splice(G.floor.indexOf(tg.floor), 1); const it = tg.floor.it; it.by |= 1 << i;
    if (p.hold) addPart(G, p.hold, it); else p.hold = it; sfx(G, 'take'); return;
  }
  if (!p.hold) return;
  if (tg.mate) { if (give(G, G.p.indexOf(tg.mate), p.hold)) { p.hold = null; p.st.points++; sfx(G, 'catch'); } else { p.shake = .3; sfx(G, 'no'); } return; }
  let dx = p.fx, dy = p.fy, life = .62, near = .8; const sp = 430, fx = dx, fy = dy, spot = p.aim && p.aim.toss;
  // Throws bend towards the cook who is most in line. A pointer throw lands where it points.
  if (spot) life = Math.min(life, hyp(spot.x - p.x, spot.y - p.y) / sp);
  for (const q of mates(G, i)) {
    const qx = q.x - p.x, qy = q.y - p.y, qd = hyp(qx, qy), c = (qx * fx + qy * fy) / qd;
    if (qd < 400 && qd > 1 && c > near && (!spot || hyp(q.x - spot.x, q.y - spot.y) < 60)) { near = c; dx = qx / qd; dy = qy / qd; life = qd / sp; }
  }
  G.fly.push({ it: p.hold, x: p.x + dx * 14, y: p.y + dy * 14, vx: dx * sp, vy: dy * sp, t: 0, life, w: i });
  p.hold = null; sfx(G, 'throw');
}
const count = (st, t) => { st.made[t] = (st.made[t] || 0) + 1; };
const tapsNeeded = (G, tl) => tl.k === 'board' ? 5 - G.c.chop : 6 - G.c.pull;
function finishTap(G, tl, i) {
  if (tl.done || tl.prog < tapsNeeded(G, tl)) return;
  const g = ING[tl.item.t]; tl.item.t = g.chop || g.pull; tl.done = true; const st = i >= 0 ? G.p[i].st : tl.st; count(st, tl.item.t); if (i >= 0) st.points += 2; sfx(G, 'ding');
}

function dropFloor(G, it, x, y) {
  let tx = Math.floor(x / T), ty = Math.floor(y / T), best = null, bd = 1e9;
  for (let r = 1; r < ROWS - 1; r++) for (let c = 1; c < COLS - 1; c++) if (walkable(G, G.grid[r][c])) {
    const d = hyp(c - tx, r - ty); if (d < bd) { bd = d; best = [c, r]; }
  }
  if (bd > 0) { x = (best[0] + .5) * T; y = (best[1] + .5) * T; }
  G.floor.push({ it, x, y, t: 0 });
}
function land(G, f) {
  const x = clamp(f.x, 4, COLS * T - 4), y = clamp(f.y, 4, ROWS * T - 4), tl = tileAt(G, x, y);
  if (tl.k === 'water' && G.tide) { sfx(G, 'splash'); say(G, x, y, 'Splash!', '#fff'); G.p[f.w].st.drops++; return; }
  if (!walkable(G, tl)) {
    if (!['crate', 'plates', 'boxes', 'ice'].includes(tl.k)) {
      const left = put(G, tl, f.it, f.w);
      if (left === null) { if (tl.k !== 'counter' && tl.k !== 'trash') { say(G, x, y, 'Trick shot!', '#ffc233'); G.p[f.w].st.points += 2; G.p[f.w].st.throws++; } return; }
      if (left) f.it = left;
    }
  }
  G.p[f.w].st.drops++; sfx(G, 'drop'); dropFloor(G, f.it, x, y);
}

function blocked(G, x, y) {
  const h = 14, a = tileAt(G, x - h, y - h), b = tileAt(G, x + h, y - h), c = tileAt(G, x - h, y + h), d = tileAt(G, x + h, y + h);
  return !walkable(G, a) || !walkable(G, b) || !walkable(G, c) || !walkable(G, d);
}
function movePlayer(G, p, dx, dy) {
  const nudge = 2.2;
  if (dx) { if (!blocked(G, p.x + dx, p.y)) p.x += dx; else if (!dy) { for (const s of [-1, 1]) if (!blocked(G, p.x + dx, p.y + s * 14) && !blocked(G, p.x, p.y + s * nudge)) { p.y += s * nudge; break; } } }
  if (dy) { if (!blocked(G, p.x, p.y + dy)) p.y += dy; else if (!dx) { for (const s of [-1, 1]) if (!blocked(G, p.x + s * 14, p.y + dy) && !blocked(G, p.x + s * nudge, p.y)) { p.x += s * nudge; break; } } }
}

function addCustomer(G, dish, vip) {
  const free = []; for (let s = 0; s < SEATS; s++) if (!G.cust.some(c => c.seat === s && c.state !== 'out')) free.push(s);
  if (!free.length) return false;
  // One rider at a time, and the first one comes early.
  const food = G.menu.filter(id => !RBY[id].drink), rider = G.c.box && !vip && !dish && food.length && G.t > G.rideT && !G.cust.some(c => c.box && c.state !== 'out') && (!G.rides || G.r() < .6);
  if (rider) { dish = pick(G.r, food); G.rideT = G.t + 14; G.rides++; }
  if (!dish) {
    const bag = []; for (const id of G.menu) {
      const same = G.cust.filter(c => c.state !== 'out' && c.dish === id).length; if (same >= 2 && G.menu.length > 2) continue;
      const w = RBY[id].drink ? (hasEv(G, 'rain') ? 5 : 2) : 3; for (let i = 0; i < w; i++) bag.push(id);
    }
    dish = pick(G.r, bag.length ? bag : G.menu);
  }
  const cold = !!G.c.ice && RBY[dish].drink && (!G.colds || G.r() < .5); if (cold) G.colds++;
  const seat = pick(G.r, free), max = (rider ? G.c.boxNew ? 1.3 : G.solo ? 1.15 : .85 : 1) * (42 + 9 * RBY[dish].c.length) * WAITS[G.c.people] * G.c.patience * (G.loc.pat || 1) * (G.c.perk === 'calm' ? 1.3 : 1) * (vip ? .75 : 1) * (G.c.night === 1 ? 1.4 : 1);
  const side = G.r() < .5 ? -40 : 1000;
  const c = { id: G.uid++, seat, dish, vip: !!vip, pat: max, max, x: side, sx: 100 + seat * 152, state: 'in', look: Math.floor(G.r() * 1e6), reg: null, box: rider ? 1 + Math.floor(G.r() * RIDERS.length) : 0, cold };
  if (rider) say(G, c.sx, 60, RIDERS[c.box - 1].n + '!', RIDERS[c.box - 1].col); else if (!vip && G.c.regulars > 0 && G.r() < .3) {
    const reg = Math.floor(G.r() * G.c.regulars); if (!G.cust.some(o => o.reg === reg)) c.reg = reg;
  }
  G.cust.push(c); G.total++; sfx(G, 'bell'); return true;
}

function spawnGap(G) { return (hasEv(G, 'sale') ? .58 : 1) * Math.max(6, 14.5 - G.c.night * .3) / (G.c.heat * CROWD[G.c.people]) * (.8 + G.r() * .4); }

function spawner(G) {
  if (G.t >= NIGHT_LEN) return;
  if (hasEv(G, 'critic') && G.t > G.vipT) { if (addCustomer(G, null, true)) { G.vipT += 38; say(G, 442, 60, 'Critic!', '#ffc233'); } }
  if (G.t < G.next) { if (!G.cust.length && G.t > 6 && G.next - G.t > 2.5) G.next = G.t + 2.5; return; }
  if (hasEv(G, 'bola')) { let n = 0; while (n < 3 && addCustomer(G)) n++; G.next = G.t + (n ? spawnGap(G) * 3 : 1.5); return; }
  if (hasEv(G, 'gang') && G.r() < .3) { const d = pick(G.r, G.menu); let n = 0; while (n < 3 && addCustomer(G, d)) n++; G.next = G.t + (n ? spawnGap(G) * Math.max(1, n * .95) : 1.5); return; }
  G.next = G.t + (addCustomer(G) ? spawnGap(G) : 1.5);
}

// Points follow the person, not the cook.
function turnScores(G, by) { const n = G.p.length, st = G.p.map(p => p.st); G.p.forEach((p, i) => { p.st = st[(i - by + n) % n]; }); }
function stepEvents(G) {
  const P = G.p; G.warn = '';
  if (G.loc.id === 'pantai') {
    const ph = G.t % 28, tide = ph > 17; G.tideWarn = ph > 14 && ph <= 17; if (G.tideWarn) G.warn = 'Tide!';
    if (tide && !G.tide) { sfx(G, 'splash'); G.floor = G.floor.filter(f => tileAt(G, f.x, f.y).k !== 'water'); }
    G.tide = tide;
  }
  if (G.loc.id === 'kl') {
    if (G.shuffleT - G.t < 3) G.warn = 'Crates swap!';
    if (G.t > G.shuffleT) {
      G.shuffleT += 40; const cr = G.grid.flat().filter(t => t.k === 'crate'), ings = shuffle(G.r, cr.map(t => t.ing));
      cr.forEach((t, i) => t.ing = ings[i]); G.version++; sfx(G, 'whoosh');
    }
  }
  if (hasEv(G, 'dark')) { const d = G.t % 34 > 22; if (d !== G.dark) sfx(G, d ? 'off' : 'ding'); G.dark = d; }
  if (hasEv(G, 'swap')) {
    if (G.swapT - G.t < 3) G.warn = 'Swap in ' + Math.ceil(G.swapT - G.t);
    if (G.t > G.swapT) { G.swapT += 25; if (G.solo) G.sel = 1 - G.sel; else { G.turn = (G.turn + 1) % P.length; turnScores(G, 1); } sfx(G, 'whoosh'); for (const p of P) say(G, p.x, p.y - 30, 'Swapped!', '#fff'); }
  }
  G.wind = hasEv(G, 'wind') ? Math.sin(G.t * .45) * 62 : 0;
  if (hasEv(G, 'quake')) {
    if (G.quakeT - G.t < 2.5) G.warn = 'Earthquake!';
    if (G.t > G.quakeT) { G.quakeT += 26; sfx(G, 'burn'); G.shake = .7; for (const t of G.grid.flat()) if (t.k === 'counter' && t.item) { dropFloor(G, t.item, (t.x + .5) * T, (t.y + .5) * T); t.item = null; } }
    G.shake = Math.max(0, (G.shake || 0) - DT);
  }
  if (hasEv(G, 'cat')) {
    if (!G.cat && G.t > G.catT) {
      const goods = [...G.floor.map(f => ({ f, x: f.x, y: f.y })), ...G.grid.flat().filter(t => t.k === 'counter' && t.item && !(t.item.t === 'plate' && !t.item.c.length)).map(t => ({ tl: t, x: (t.x + .5) * T, y: (t.y + .5) * T }))];
      if (goods.length) { const g = pick(G.r, goods); G.cat = { x: G.r() < .5 ? -30 : COLS * T + 30, y: 5.5 * T, g, st: 'go', it: null }; sfx(G, 'meow'); }
    }
    const c = G.cat;
    if (c) {
      const near = P.find(p => hyp(p.x - c.x, p.y - c.y) < 48);
      if (near && c.st !== 'flee') { if (c.it) dropFloor(G, c.it, c.x, c.y); c.it = null; c.st = 'flee'; near.st.points += 2; near.st.cats++; say(G, c.x, c.y - 20, 'Shoo!', '#fff'); sfx(G, 'meow'); }
      let tx, ty, sp = 75;
      if (c.st === 'go') {
        const ok = c.g.f ? G.floor.includes(c.g.f) : !!c.g.tl.item; if (!ok) c.st = 'flee';
        tx = c.g.x; ty = c.g.y;
        if (hyp(tx - c.x, ty - c.y) < 8 && ok) { if (c.g.f) { G.floor.splice(G.floor.indexOf(c.g.f), 1); c.it = c.g.f.it; } else { c.it = c.g.tl.item; c.g.tl.item = null; } c.st = 'steal'; sfx(G, 'meow'); }
      }
      if (c.st !== 'go') { sp = c.st === 'flee' ? 230 : 105; tx = c.x < COLS * T / 2 ? -60 : COLS * T + 60; ty = c.y; }
      const d = hyp(tx - c.x, ty - c.y) || 1; c.vx = (tx - c.x) / d; c.x += c.vx * sp * DT; c.y += (ty - c.y) / d * sp * DT;
      if (c.x < -45 || c.x > COLS * T + 45) { G.cat = null; G.catT = G.t + 13; }
    }
  }
  if (hasEv(G, 'ghost')) {
    if (!G.ghost && G.t > G.ghostT) { G.ghost = { x: G.r() < .5 ? 60 : COLS * T - 60, y: ROWS * T + 10, out: 0 }; sfx(G, 'ghost'); }
    const g = G.ghost;
    if (g) {
      if (g.out) { g.out += DT; g.y -= 90 * DT; if (g.out > 1) { G.ghost = null; G.ghostT = G.t + 15; } }
      else {
        const far = q => hyp(q.x - g.x, q.y - g.y), p = P.reduce((a, b) => far(a) < far(b) ? a : b), pal = P.find(q => q !== p && hyp(q.x - p.x, q.y - p.y) < 80), d = hyp(p.x - g.x, p.y - g.y) || 1;
        g.x += (p.x - g.x) / d * 46 * DT; g.y += (p.y - g.y) / d * 46 * DT;
        if (pal && d < 135) { g.out = .01; G.money += 5; p.st.points += 2; pal.st.points += 2; p.st.ghosts++; pal.st.ghosts++; say(G, g.x, g.y - 20, '+5', '#ffc233'); sfx(G, 'team'); }
        else if (d < 26) { g.out = .01; p.stun = 1.6; p.st.boos++; if (p.hold) { dropFloor(G, p.hold, p.x, p.y); p.hold = null; p.st.drops++; } say(G, p.x, p.y - 30, 'Boo!', '#fff'); sfx(G, 'ghost'); }
      }
    }
  }
}

// One tick of walking for one cook. Phones in a room also use it to guess ahead.
function walkCook(G, p, n) {
  const c = G.c, rain = hasEv(G, 'rain');
  p.stun = Math.max(0, p.stun - DT); p.shake = Math.max(0, p.shake - DT); p.bump = Math.max(0, p.bump - DT);
  let mx = n.x, my = n.y; const m = hyp(mx, my); if (m) { mx /= m; my /= m; } if (p.stun > 0) mx = my = 0;
  p.moving = !!(mx || my); if (p.moving) { p.fx = mx; p.fy = my; p.walk += DT; } else if (n.face && !p.stun) { p.fx = n.face.x; p.fy = n.face.y; }
  const sp = 185 * c.speed * (c.perk === 'feet' ? 1.15 : 1), k = (rain || G.loc.id === 'ais') && !c.grip ? .055 : .35;
  p.vx += (mx * sp - p.vx) * k; p.vy += (my * sp - p.vy) * k; if (Math.abs(p.vx) < 2) p.vx = 0; if (Math.abs(p.vy) < 2) p.vy = 0;
  const tl = tileAt(G, p.x, p.y);
  if (G.tide && (tl.k === 'water' || blocked(G, p.x, p.y))) { const dir = p.x < COLS * T / 2 ? -1 : 1; p.x += dir * 260 * DT; p.y = clamp(p.y, T + 15, 6 * T - 15); }
  else { const on = tl.k === 'belt' && !p.bump, bx = on ? tl.bx * 72 : 0, by = on ? tl.by * 72 : 0; if (G.wind && !c.grip && !p.bump) p.vx += G.wind * .12; movePlayer(G, p, (p.vx + bx) * DT, (p.vy + by) * DT); }
}
const IDLE = { x: 0, y: 0, act: false };
// inputs: one per person, { x, y, act }. A mouse also sends sw, face and aim.
function step(G, inputs) {
  if (G.over) return;
  G.t += DT; stepEvents(G);
  const c = G.c;
  if (G.solo && inputs[0].sw) { G.sel = 1 - G.sel; sfx(G, 'take'); }
  for (let i = 0; i < G.p.length; i++) {
    const p = G.p[i], n = G.solo && i !== G.sel ? IDLE : inputs[whoOf(G, i)]; p.aim = n.aim;
    walkCook(G, p, n);
    if (p.moving) p.st.walk += DT; if (p.moving || n.act) p.still = 0; else if (!G.solo || i === G.sel) { p.still += DT; if (p.still > 2) p.st.idle += DT; }
    if (n.act) act(G, i);
  }
  for (let i = G.fly.length - 1; i >= 0; i--) {
    const f = G.fly[i]; f.t += DT; f.x += (f.vx + G.wind) * DT; f.y += f.vy * DT;
    const j = G.p.findIndex((q, k) => k !== f.w && hyp(q.x - f.x, q.y - f.y) < 28 + c.reach && give(G, k, f.it)), q = G.p[j];
    if (q) {
      G.fly.splice(i, 1); q.st.catches++; q.st.points++; G.p[f.w].st.points++; G.p[f.w].st.throws++; sfx(G, 'catch'); say(G, q.x, q.y - 34, 'Nice catch!', '#ffb3c8');
    } else if (f.t >= f.life) { G.fly.splice(i, 1); land(G, f); }
  }
  for (let i = G.floor.length - 1; i >= 0; i--) {
    const f = G.floor[i], tl = tileAt(G, f.x, f.y);
    if (tl && tl.k === 'belt') { f.x += tl.bx * 72 * DT; f.y += tl.by * 72 * DT; if (tl.bx) f.y += ((tl.y + .5) * T - f.y) * .1; else f.x += ((tl.x + .5) * T - f.x) * .1; }
    else f.t += DT;
    if (f.t > 14) { G.floor.splice(i, 1); sfx(G, 'bin'); }
  }
  for (const row of G.grid) for (const tl of row) {
    if (!tl.item) continue;
    if (tl.k === 'stove') {
      const g = tl.done ? null : ING[tl.item.t]; tl.prog += DT * (tl.done ? 1 : c.cook * (tl.item.t === 'egg' ? c.eggs : 1));
      if (!tl.done) { if (tl.prog >= g.time) { tl.item.t = g.cook; tl.done = true; tl.prog = 0; count(tl.st, g.cook); sfx(G, 'ding'); } }
      else if (tl.item.t !== 'burnt' && tl.prog > 11 * c.burn && c.perk !== 'noburn') { tl.item.t = 'burnt'; tl.st.burns++; sfx(G, 'burn'); say(G, (tl.x + .5) * T, tl.y * T, 'Burnt', '#fff'); }
    } else if (tl.k === 'tarik' && c.auto && !tl.done) { tl.prog += DT * 1.6; finishTap(G, tl, -1); }
  }
  spawner(G);
  for (let i = G.cust.length - 1; i >= 0; i--) {
    const u = G.cust[i];
    if (u.state === 'in') { const d = u.sx - u.x; u.x += Math.sign(d) * Math.min(Math.abs(d), 330 * DT); if (Math.abs(d) < 1) u.state = 'wait'; }
    else if (u.state === 'wait') {
      u.pat -= DT; if (u.pat <= 0) { u.state = 'out'; u.happy = false; u.vx = G.r() < .5 ? -1 : 1; G.lost++; if (G.safe > 0) G.safe--; else G.combo = 0; sfx(G, 'lost'); G.fx.push({ sad: 1, cx: u.x }); }
    } else { u.x += u.vx * 230 * DT; if (u.x < -50 || u.x > 1010) G.cust.splice(i, 1); }
  }
  if (G.t >= NIGHT_LEN && !G.cust.some(u => u.state !== 'out')) { G.over = true; turnScores(G, -G.turn); }
}

// Which small picture to show by a cook. Empty when the next move is obvious.
function hint(G, i) {
  const p = G.p[i], h = p.hold, tg = findTarget(G, i), tl = tg.tile;
  if (!tl) return h && !tg.floor && !p.moving ? 'throw' : '';
  if (!h) return tl.item && !tl.done && (tl.k === 'board' || tl.k === 'tarik') ? 'tap' : '';
  const g = ING[h.t] || {};
  if (tl.k === 'serve') return wanted(G, h) ? 'tick' : 'cross';
  if (tl.k === 'trash') return 'bin';
  if (tl.k === 'stove') return !tl.item && g.cook ? 'flame' : '';
  if (tl.k === 'board') return !tl.item && g.chop ? 'knife' : '';
  if (tl.k === 'tarik') return !tl.item && g.pull ? 'pull' : '';
  return '';
}
function starsFor(G) { const f = G.total ? G.served / G.total : 0; return f >= .92 ? 3 : f >= .75 ? 2 : f >= .5 ? 1 : 0; }

// ---- Progress between nights ----
const UPS = [
  { id: 'sign', name: 'Bigger signboard', tip: 'Earn more', max: 99, cost: n => Math.round(80 * Math.pow(1.35, n)) },
  { id: 'shoes', name: 'Better slippers', tip: 'Walk faster', max: 4, cost: n => [60, 150, 320, 650][n] },
  { id: 'fire', name: 'Stronger gas', tip: 'Cook faster', max: 5, cost: n => [70, 160, 320, 600, 1000][n] },
  { id: 'fan', name: 'Ceiling fan', tip: 'More patience', max: 5, cost: n => [80, 180, 340, 620, 1100][n] },
  { id: 'stove', name: 'Extra stove', tip: 'Extra stove', max: 2, cost: n => [140, 480][n] },
  { id: 'pan', name: 'Heavy pan', tip: 'Burn slower', max: 3, cost: n => [60, 160, 360][n] },
  { id: 'glove', name: 'Oven mitts', tip: 'Catch easier', max: 2, cost: n => [90, 260][n] },
  { id: 'auto', name: 'Tarik machine', tip: 'Auto drinks', max: 1, cost: () => 400 },
  { id: 'knife', name: 'Sharp knife', tip: 'Chop faster', max: 3, cost: n => [120, 420, 1200][n] },
  { id: 'kettle', name: 'Big kettle', tip: 'Pull faster', max: 3, cost: n => [120, 420, 1200][n] },
  { id: 'jar', name: 'Tip jar', tip: 'Bigger tips', max: 5, cost: n => [150, 400, 900, 1800, 3500][n] },
  { id: 'shield', name: 'Second chance', tip: 'Keep your combo', max: 3, cost: n => [200, 700, 2000][n] }
];
// Stall decorations stay on show in every city. Each one also brings 2% more money.
const DECOR = [
  { id: 'lantern', name: 'Lanterns', cost: 150 }, { id: 'plant', name: 'Potted plant', cost: 220 }, { id: 'radio', name: 'Old radio', cost: 350 }, { id: 'flags', name: 'Party flags', cost: 500 },
  { id: 'fish', name: 'Fish tank', cost: 800 }, { id: 'clock', name: 'Grandpa clock', cost: 1200 }, { id: 'neon', name: 'Neon sign', cost: 2000 }, { id: 'gold', name: 'Lucky gold cat', cost: 4000 }
];
const PETS = [
  { id: 'oyen', name: 'Oyen', tip: 'Catch easier', cost: 250, fx: c => { c.reach += 10; } }, { id: 'ayam', name: 'Ayam', tip: 'Faster eggs', cost: 400, fx: c => { c.eggs = 1.7; } },
  { id: 'monyet', name: 'Monyet', tip: 'More tips', cost: 700, fx: c => { c.tip += .3; } }, { id: 'penguin', name: 'Penguin', tip: 'Never slip', cost: 1100, fx: c => { c.grip = 1; } },
  { id: 'tapir', name: 'Tapir', tip: 'Calm crowd', cost: 1800, fx: c => { c.patience *= 1.12; } }, { id: 'naga', name: 'Baby naga', tip: 'Cook faster', cost: 3500, fx: c => { c.cook *= 1.25; } }
];
// Used up in one level.
const BOOSTS = [
  { id: 'bkopi', name: 'Kopi kaw', tip: 'Super speed', cost: 40, fx: c => { c.speed *= 1.2; } }, { id: 'bais', name: 'Free iced water', tip: 'Crowd waits', cost: 50, fx: c => { c.patience *= 1.35; } },
  { id: 'bapi', name: 'Dragon fire', tip: 'Fast cooking', cost: 60, fx: c => { c.cook *= 1.6; } }, { id: 'bpan', name: 'Magic pan', tip: 'No burning', cost: 60, fx: c => { c.burn = 99; } },
  { id: 'bduit', name: 'Golden plate', tip: 'Double money', cost: 120, fx: c => { c.price *= 2; } }, { id: 'bheart', name: 'Love letter', tip: 'Combo stays', cost: 80, fx: c => { c.safe += 9; } }
];
function withBoosts(cfg, ids) { const c = Object.assign({}, cfg); for (const id of ids) BOOSTS.find(b => b.id === id).fx(c); return c; }
const HATS = [
  { id: 'none', name: 'No hat', cost: 0 }, { id: 'chef', name: 'Chef hat', cost: 60 }, { id: 'flower', name: 'Hibiscus', cost: 90 }, { id: 'songkok', name: 'Songkok', cost: 120 },
  { id: 'cat', name: 'Cat ears', cost: 180 }, { id: 'durian', name: 'Durian helmet', cost: 300 }, { id: 'halo', name: 'Halo', cost: 500 }, { id: 'crown', name: 'Crown', cost: 1000 },
  // Gift hats cannot be bought. Finish the big level with two stars.
  { id: 'caping', name: 'Straw hat', gift: 10 }, { id: 'phones', name: 'Headphones', gift: 20 }, { id: 'saji', name: 'Tudung saji', gift: 30 }, { id: 'wok', name: 'Wok', gift: 40 }, { id: 'star', name: 'Golden star', gift: 50 },
  { id: 'cap', name: 'Cap', cost: 80 }, { id: 'bunny', name: 'Bunny ears', cost: 220 }, { id: 'cowboy', name: 'Cowboy hat', cost: 350 }, { id: 'helmet', name: 'Motorbike helmet', cost: 450 }, { id: 'pirate', name: 'Pirate hat', cost: 700 }, { id: 'unicorn', name: 'Unicorn', cost: 1500 },
  { id: 'hachi', name: 'Hachimaki', gift: 100 }, { id: 'fez', name: 'Fez', gift: 120 }, { id: 'beret', name: 'Beret', gift: 150 }, { id: 'ushanka', name: 'Snow hat', gift: 180 }, { id: 'astro', name: 'Space helmet', gift: 190 }, { id: 'tengkolok', name: 'Tengkolok', gift: 200 }
];
const LEVELS = 50, TOTAL = 200, isBig = n => n % 10 === 0, giftAt = n => HATS.find(h => h.gift === n);
const lvStars = s => Object.values(s.lv).reduce((a, b) => a + b, 0);
// Saves from before the level map only had a star total. Spread it over the finished levels.
function upgradeSave(s) {
  const d = newSave(); for (const k of ['names', 'look', 'wins', 'ctrl']) for (let i = s[k].length; i < 4; i++) s[k][i] = d[k][i];
  if (s.lv) return s; s.lv = {}; const m = s.night - 1; let left = Math.min(s.stars || 0, m * 3);
  for (let n = 1; n <= m; n++) { const k = Math.ceil(left / (m - n + 1)); s.lv[n] = k; left -= k; }
  return s;
}
const RANKS = [[0, 'Roadside table'], [30, 'Busy corner stall'], [100, 'Village favourite'], [220, 'Talk of the town'], [400, 'Food blog famous'], [700, 'Two-hour queue'], [1100, 'National treasure'], [1800, 'Living legends']];
const rankOf = n => { let r = 0; RANKS.forEach((x, i) => { if (n >= x[0]) r = i; }); return r; };
const MASTERY = [10, 25, 50, 90, 150];
const masteryLvl = n => MASTERY.filter(m => (n || 0) >= m).length;
const REG_COUNT = 8, HEARTS = [2, 6, 12];

const newSave = () => ({ v: 1, seed: Math.floor(Math.random() * 1e9), night: 1, coins: 0, up: {}, heat: 1, mast: {}, regs: {}, served: 0, best: 0, bestCombo: 0, stars: 0, lv: {}, seen: {}, pet: '', pets: [], decor: [], boost: {}, know: {}, wins: [0, 0, 0, 0], medals: {}, people: 2,
  names: ['', '', '', ''], look: [{ hair: 0, skin: 1, shirt: 0, hat: 'none' }, { hair: 2, skin: 0, shirt: 1, hat: 'none' }, { hair: 1, skin: 2, shirt: 3, hat: 'none' }, { hair: 3, skin: 1, shirt: 2, hat: 'none' }], hats: ['none'], daily: { last: '', best: 0, today: 0, streak: 0 }, keys: null, ctrl: ['keys', 'keys', 'mouse', 'keys'], mute: false });

function upCfg(up) {
  const u = k => up[k] || 0;
  return { speed: 1 + .07 * u('shoes'), cook: 1 + .15 * u('fire'), patience: 1 + .08 * u('fan'), stoves: u('stove'), burn: 1 + .3 * u('pan'), reach: 9 * u('glove'), auto: !!u('auto'), chop: u('knife'), pull: u('kettle'), tip: 1 + .15 * u('jar'), safe: u('shield'), price: 1 + .08 * u('sign') };
}
function freshAt(n) {
  return { loc: LOCS.find(l => l.night === n && n > 1), events: EVENTS.filter(e => e.night === n && n > 1), dish: RECIPES.filter(r => r.night === n && n > 1) };
}
// Two different nights to choose from. New locations and events always show up first.
function nightOptions(s) {
  const r = rng(s.seed + s.night * 977), n = s.night, f = freshAt(n), locs = LOCS.filter(l => l.night <= n), evs = EVENTS.filter(e => e.night <= n && e.id !== 'calm');
  const up = s.up.stove || 0, perks = PERKS.filter(p => !(p.id === 'stove' && up >= 2)), out = [];
  for (let i = 0; i < (n < 3 ? 1 : 2); i++) {
    const loc = f.loc || (i && locs.length > 1 ? pick(r, locs.filter(l => l.id !== out[0].loc)) : i ? locs[0] : pick(r, n < 7 ? locs.slice(-1) : locs));
    let ev = f.events[i] || (f.loc || n < 5 ? EVENTS[0] : r() < .12 ? EVENTS[0] : pick(r, evs.filter(e => !out.length || e.id !== out[0].event)));
    const perk = n < 3 ? null : pick(r, perks.filter(p => !out.length || p.id !== out[0].perk)).id;
    // From night 23 the second choice stacks two events for much better pay.
    const ev2 = i && n >= 23 && ev.id !== 'calm' ? pick(r, evs.filter(e => e.id !== ev.id && !['bola', 'gang'].includes(e.id))).id : null;
    out.push({ loc: loc.id, event: ev.id, event2: ev2, perk, menu: pickMenu(r, n), seed: Math.floor(r() * 1e9) });
  }
  return out;
}
// Riders and cold drinks come on some levels only. Each one is met alone the first time, whatever level the player is on.
function extras(s, o, n) {
  const r = rng(o.seed ^ 0x5bd1e995), a = r() < .5, b = r() < .55, k = s.know || {}, box = n >= BOX_AT, ice = n >= ICE_AT;
  if (box && !k.box) return { box: !isBig(n), ice: false, boxNew: !isBig(n) }; if (ice && !k.ice) return { box: false, ice: !isBig(n), boxNew: false };
  return { box: box && a, ice: ice && b, boxNew: false };
}
function nightCfg(s, o, n) {
  n = n || s.night; const up = upCfg(s.up); if (isBig(n)) { up.price *= 1.3; up.rival = rivalShare(n); } up.price *= 1 + .02 * s.decor.length; up.city = CITIES[chapterOf(n)].id;
  up.patience *= Math.max(.8, 1 - .01 * Math.floor((n - 1) / 10)); const pet = PETS.find(p => p.id === s.pet); if (pet) pet.fx(up);
  const mastery = {}; for (const k in s.mast) mastery[k] = masteryLvl(s.mast[k]);
  return baseCfg(Object.assign({ night: n, heat: s.heat * (isBig(n) ? 1.1 : 1), mastery, regulars: n >= 2 ? REG_COUNT : 0, replay: n < s.night }, up, extras(s, o, n), o));
}
const dayKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
// Same upgrades for everyone, so only skill changes the daily score.
function dailyCfg(key) {
  const city = CITIES[Math.abs(Math.round(new Date(key + 'T12:00') / 864e5)) % CITIES.length].id;
  let h = 7; for (const ch of key) h = Math.imul(h, 31) + ch.charCodeAt(0) | 0; const r = rng(h);
  return baseCfg(Object.assign({ night: 14, heat: 1, seed: Math.floor(r() * 1e9), loc: pick(r, LOCS).id, event: pick(r, EVENTS.slice(1)).id, perk: pick(r, PERKS).id, menu: pickMenu(r, 22).slice(0, 4), daily: true, city }, upCfg({ shoes: 2, fire: 2, fan: 2, stove: 1, pan: 1 })));
}
function finishNight(s, G, today) {
  const stars = starsFor(G), res = { stars, money: G.money, stories: [], mastery: [], rank: null, daily: !!G.c.daily, record: false }, before = rankOf(s.served);
  s.served += G.served; if (rankOf(s.served) > before) res.rank = RANKS[rankOf(s.served)][1];
  for (const k in G.dish) { const a = masteryLvl(s.mast[k]); s.mast[k] = (s.mast[k] || 0) + G.dish[k]; if (masteryLvl(s.mast[k]) > a) res.mastery.push([k, masteryLvl(s.mast[k])]); }
  for (const i of G.regs || []) { s.regs[i] = (s.regs[i] || 0) + 1; const h = HEARTS.indexOf(s.regs[i]); if (h >= 0) res.stories.push([i, h]); }
  s.bestCombo = Math.max(s.bestCombo, G.bestCombo);
  const pts = res.points = G.solo ? [G.p[0].st.points + G.p[1].st.points] : G.p.map(p => p.st.points), top = Math.max(...pts), low = Math.min(...pts);
  // Several people can share first place. Nobody wins when everyone is level.
  res.top = top > low ? pts.flatMap((p, i) => p === top ? [i] : []) : []; res.low = top > low ? pts.flatMap((p, i) => p === low ? [i] : []) : []; for (const i of res.top) s.wins[i]++;
  res.medals = pickMedals(G, stars);
  if (G.c.daily) {
    const d = s.daily; res.bonus = 0;
    if (d.last !== today) { const y = new Date(today + 'T12:00'); y.setDate(y.getDate() - 1); d.streak = d.last === dayKey(y) ? d.streak + 1 : 1; d.today = 0; d.last = today; res.bonus = 50 + Math.min(d.streak, 10) * 10; s.coins += res.bonus; }
    if (G.money > d.today) d.today = G.money; if (G.money > d.best) { d.best = G.money; res.record = true; }
  } else {
    if (G.c.box) s.know.box = 1; if (G.c.ice) s.know.ice = 1;
    const n = G.c.night, gift = giftAt(n); if (G.c.replay) res.money = Math.round(G.money / 2);
    s.coins += res.money; s.lv[n] = Math.max(s.lv[n] || 0, stars); s.stars = lvStars(s); if (G.money > s.best) { s.best = G.money; res.record = n > 1; }
    if (gift && stars >= 2 && !s.hats.includes(gift.id)) { s.hats.push(gift.id); res.gift = gift.id; }
    if (G.c.rival) { res.rival = rivalScore(G); res.beat = G.served > res.rival; }
    if (!G.c.replay) { s.heat = clamp(s.heat + (res.beat === false ? -.18 : [-.12, -.05, .02, .07][stars]), .65, 4); if (res.beat !== false) s.night++; }
  }
  return res;
}
