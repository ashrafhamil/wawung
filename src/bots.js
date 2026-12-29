// Headless playtest: simulated cooks with human-like delays, run over many nights.
const src = ['medals', 'sim'].map(f => require('fs').readFileSync(__dirname + '/' + f + '.js', 'utf8')).join('\n');
const S = new Function(src + ';return {T,COLS,ROWS,DT,ING,RAW_OF,DRINK,RECIPES,RBY,LOCS,EVENTS,PERKS,ICED,rng,pickMenu,baseCfg,newGame,step,walkable,canAdd,wanted,isPart,starsFor,hyp,hint,menuRaws,UPS,newSave,upgradeSave,lvStars,nightOptions,nightCfg,dailyCfg,finishNight,freshAt,whoOf,cookOf,CROWD,blocked,act,findTarget,pickMedals,MEDALS,newStats}')();
const { T, COLS, ROWS, ING, RAW_OF, DRINK, RBY } = S;
const BASE = {}; for (const k in S.ICED) BASE[S.ICED[k]] = k;
// The same food in the other container.
const other = (G, it) => it.t === 'plate' && it.c.length && S.wanted(G, { ...it, box: !it.box }), chill = (G, it) => S.ICED[it.t] && S.wanted(G, { ...it, t: S.ICED[it.t] });
const fin = t => { if (BASE[t]) return BASE[t]; const g = ING[t]; return g ? (g.ready ? t : g.cook || g.chop || g.pull) : t; };
function bfs(G, p) {
  const sx = Math.floor(p.x / T), sy = Math.floor(p.y / T), prev = new Map(), k = (x, y) => y * COLS + x, q = [[sx, sy]]; prev.set(k(sx, sy), -1);
  while (q.length) { const [x, y] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t = G.grid[y + b] && G.grid[y + b][x + a]; if (t && S.walkable(G, t) && !prev.has(k(x + a, y + b))) { prev.set(k(x + a, y + b), k(x, y)); q.push([x + a, y + b]); } } }
  return prev;
}
class Bot {
  constructor(i, r, skill) { this.i = i; this.r = r; this.wait = 0; this.goal = null; this.skill = skill; this.face = 0; this.age = 0; }
  adj(tl, map) { let b = null; for (const [a, c] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const x = tl.x + a, y = tl.y + c, k = y * COLS + x; if (x >= 0 && x < COLS && y >= 0 && y < ROWS && map.has(k)) { let d = 0, n = k; while (map.get(n) !== -1 && d < 99) { n = map.get(n); d++; } if (!b || d < b.d) b = { k, d, x, y, fx: -a, fy: -c }; } } return b; }
  near(G, f) { let best = null; for (const row of G.grid) for (const t of row) if (f(t)) { const a = this.adj(t, this.map); if (a && (!best || a.d < best.a.d)) best = { tl: t, a }; } return best; }
  decide(G) {
    const me = G.p[this.i], h = me.hold; this.map = bfs(G, me); const crew = G.p.filter(p => p !== me), here = p => this.map.has(Math.floor(p.y / T) * COLS + Math.floor(p.x / T)), o = crew.find(p => !here(p)) || crew.find(p => p.hold && p.hold.t === 'plate') || crew[0], om = bfs(G, o);
    const orders = G.cust.filter(c => c.state !== 'out').sort((a, b) => a.pat - b.pat);
    const all = G.grid.flat(), world = [...crew.map(p => p.hold), ...G.floor.map(f => f.it), ...G.fly.map(f => f.it), ...all.map(t => t.item)].filter(Boolean);
    const taken = G.p.length > 2 ? new Set(this.team.filter(b => b !== this && b.goal && !['crate', 'plates', 'boxes', 'ice', 'trash', 'serve'].includes(b.goal.tl.k)).map(b => b.goal.tl)) : new Set(), near = f => this.near(G, t => !taken.has(t) && f(t)), split = om.size && ![...om.keys()].some(k => this.map.has(k));
    const mineOk = t => !(t.item && t.item.from === this.i && G.t - t.item.at < 5);
    const passOrPut = () => { const e = t => t.k === 'counter' && !t.item; const p = split && near(t => e(t) && this.adj(t, om)); const g = p || near(e); if (g) { g.mark = true; } return g; };
    const parts = []; for (const w of world) if (w.t === 'plate') parts.push(...w.c); else parts.push(fin(w.t));
    if (h) {
      if (h.t === 'burnt') return near(t => t.k === 'trash') || passOrPut();
      if (S.wanted(G, h)) return near(t => t.k === 'serve');
      if (chill(G, h)) return near(t => t.k === 'ice') || passOrPut(); if (other(G, h)) return near(t => t.k === (h.box ? 'plates' : 'boxes')) || passOrPut();
      if (h.t !== 'plate' && !DRINK[h.t] && !S.isPart(h.t)) { const g = ING[h.t], k = g.cook ? 'stove' : g.chop ? 'board' : 'tarik'; if (near(t => t.k === k)) return near(t => t.k === k && !t.item) || (this.r() < .3 ? passOrPut() : null); return passOrPut(); }
      if (DRINK[h.t]) return passOrPut();
      if (h.t !== 'plate') return near(t => t.k === 'counter' && t.item && t.item.t === 'plate' && S.canAdd(G, t.item, h.t)) || near(t => t.k === 'plates') || passOrPut();
      for (const u of orders) { const c = RBY[u.dish].c; if (!h.c.every(z => c.includes(z)) || DRINK[c[0]]) continue; const miss = c.filter(z => !h.c.includes(z));
        for (const m of miss) { const g = near(t => (t.item && t.item.t === m && (t.k === 'counter' || t.done)) || (t.k === 'crate' && t.ing === m && ING[m].ready)); if (g) return g; } }
      if (h.c.length > 0 && !orders.some(u => h.c.every(z => RBY[u.dish].c.includes(z))) && this.r() < .02) return near(t => t.k === 'trash');
      return split || this.r() < .3 ? passOrPut() : null;
    }
    let g = near(t => t.item && mineOk(t) && (S.wanted(G, t.item) || chill(G, t.item) || other(G, t.item)) && (t.k === 'counter' || t.done)); if (g) return g;
    g = near(t => t.item && t.item.t === 'burnt'); if (g && near(t => t.k === 'trash')) return g;
    g = near(t => (t.k === 'board' || t.k === 'tarik') && t.item && !t.done); if (g) return g;
    const need = []; const pool = parts.slice(); for (const u of orders) for (const c of RBY[u.dish].c) { const j = pool.indexOf(c); if (j >= 0) pool.splice(j, 1); else need.push(c); }
    const done = near(t => t.item && mineOk(t) && S.isPart(t.item.t) && (t.done || t.k === 'counter') && orders.some(u => RBY[u.dish].c.includes(t.item.t)));
    const busy = o.hold && o.hold.t === 'plate' && done && S.canAdd(G, o.hold, done.tl.item.t) && !split;
    if (done && !busy) { const pl = near(t => t.k === 'counter' && t.item && t.item.t === 'plate' && mineOk(t) && S.canAdd(G, t.item, done.tl.item.t)); return pl || near(t => t.k === 'plates') || done; }
    g = near(t => t.k === 'counter' && t.item && mineOk(t) && t.item.t === 'plate' && t.item.c.length && orders.some(u => t.item.c.every(z => RBY[u.dish].c.includes(z)) && RBY[u.dish].c.some(z => !t.item.c.includes(z) && ING[RAW_OF[z]].ready && near(q => q.k === 'crate' && q.ing === z)))); if (g) return g;
    g = near(t => t.k === 'counter' && t.item && mineOk(t) && ING[t.item.t] && !ING[t.item.t].ready && near(q => q.k === (ING[t.item.t].cook ? 'stove' : ING[t.item.t].chop ? 'board' : 'tarik') && !q.item)); if (g) return g;
    for (const n of need) { const raw = RAW_OF[n]; const farReady = ING[raw].ready && split; if (ING[raw].ready && !farReady) continue; g = near(t => t.k === 'crate' && t.ing === raw); if (g) return g; }
    return null;
  }
  input(G) {
    const me = G.p[this.i], out = { x: 0, y: 0, act: false }; this.wait -= S.DT; this.age += S.DT; if (this.wait > 0) return out;
    if (!this.goal || this.age > 5) { this.goal = this.decide(G); this.age = 0; this.face = 0; if (!this.goal) { this.wait = .25; return out; } }
    const g = this.goal, map = bfs(G, me), cx = Math.floor(me.x / T), cy = Math.floor(me.y / T); const a = this.adj(g.tl, map); if (!a) { this.goal = null; this.wait = .2; return out; }
    const off = (a.fx ? (a.y + .5) * T - me.y : (a.x + .5) * T - me.x); if (cx === a.x && cy === a.y && !(this.face === 0 && Math.abs(off) > 12 && G.loc.id === 'feri' && !me.bump)) {
      if (this.face++ < 9) { out.x = a.fx; out.y = a.fy; return out; } this.face = 0;
      if (g.mark && me.hold) { me.hold.from = this.i; me.hold.at = G.t; }
      out.act = true; const tap = !me.hold && (g.tl.k === 'board' || g.tl.k === 'tarik') && g.tl.item && !g.tl.done; if (tap) { this.wait = .2; this.age = 0; } else { this.goal = null; this.wait = this.skill * (.7 + this.r() * .6); } return out;
    }
    this.face = 0; let n = a.k; if (cx !== a.x || cy !== a.y) while (map.get(n) !== cy * COLS + cx && map.get(n) !== -1) n = map.get(n);
    const dx = (n % COLS + .5) * T - me.x, dy = (Math.floor(n / COLS) + .5) * T - me.y; out.x = Math.abs(dx) > 5 ? Math.sign(dx) : 0; out.y = Math.abs(dy) > 5 ? Math.sign(dy) : 0; return out;
  }
}
// One person with two cooks: work with one until it acts or has nothing to do, then switch.
function solo(cfg, skill) {
  const G = S.newGame(S.baseCfg({ ...cfg, people: 1 })), r = S.rng(cfg.seed + 7), b = [new Bot(0, r, skill), new Bot(1, r, skill)]; let since = 0;
  while (!G.over) {
    const me = b[G.sel], had = !!me.goal, n = me.input(G), tap = n.act && me.goal; since += S.DT; for (const x of b) if (x !== me) x.wait -= S.DT;
    if (since > .5 && ((had && !me.goal && !tap) || (!me.goal && me.wait > 0))) { n.sw = true; since = 0; if (n.act) { S.step(G, [{ x: n.x, y: n.y, act: true }]); n.act = false; } }
    S.step(G, [n]); G.fx.length = 0;
  } return G;
}
function play(cfg, skill = .35, n = 2, people = 2) {
  if (people === 1) return solo(cfg, skill);
  if (people > 2) {
    const G = S.newGame(S.baseCfg({ ...cfg, people })), r = S.rng(cfg.seed + 7), b = G.p.map((_, i) => new Bot(i, r, skill)); for (const x of b) x.team = b;
    while (!G.over) { const inp = []; b.forEach((x, i) => { inp[S.whoOf(G, i)] = x.input(G); }); S.step(G, inp); G.p.forEach((_, i) => S.hint(G, i)); G.fx.length = 0; for (const p of G.p) if (!(p.x > 0 && p.x < COLS * T && p.y > 0 && p.y < ROWS * T)) throw Error('player out of bounds'); }
    return G;
  }
  const G = S.newGame(S.baseCfg(cfg)), r = S.rng(cfg.seed + 7), b = [new Bot(0, r, skill), new Bot(1, r, skill)], idle = { x: 0, y: 0, act: false }; let steps = 0;
  while (!G.over && steps < 60 * 400) { let inp = [n > 0 ? b[0].input(G) : idle, n > 1 ? b[1].input(G) : idle]; if (G.turn) inp.reverse(); S.step(G, inp); S.hint(G, 0); S.hint(G, 1); G.fx.length = 0; steps++;
    for (const p of G.p) if (!isFinite(p.x) || p.x < 0 || p.x > COLS * T || p.y < 0 || p.y > ROWS * T) throw Error('player out of bounds'); }
  if (!G.over) throw Error('night never ended ' + JSON.stringify(cfg)); return G;
}
if (process.argv[2] === 'career') {
  const people = +process.argv[3] || 2; for (const skill of people === 2 ? [.3, .8] : [.4]) { const s = S.newSave(); s.seed = 42; const line = [];
    let tries = 0; for (let n = 1; n <= 210 && tries < 400; n = s.night) { tries++; const o = S.nightOptions(s); if (n > 3 && o[0].loc === o[1].loc && o[0].event === o[1].event && o[0].perk === o[1].perk) throw Error('same options'); const G = play(S.nightCfg(s, o[n % o.length]), skill, 2, people), r = S.finishNight(s, G, 'x');
      line.push(`${n}:${o[n % o.length].loc.slice(0, 3)}/${G.evs.join('+')} ${'*'.repeat(r.stars)} ${r.beat === false ? 'LOST ' : ''}${G.served}/${G.total} RM${G.money} h${s.heat.toFixed(2)}`);
      for (;;) { const u = S.UPS.filter(u => (s.up[u.id] || 0) < u.max).sort((a, b) => a.cost(s.up[a.id] || 0) - b.cost(s.up[b.id] || 0))[0], c = u.cost(s.up[u.id] || 0); if (c > s.coins) break; s.coins -= c; s.up[u.id] = (s.up[u.id] || 0) + 1; } }
    console.log('\nskill delay', skill, '\n' + line.join('\n'), '\nupgrades', JSON.stringify(s.up), 'stars', s.stars, 'reached', s.night, 'tries', tries); }
  for (let d = 1; d <= 20; d++) { const c = S.dailyCfg('2026-12-' + (10 + d)); const G = play(c); console.log('daily', c.loc, c.event, c.menu.join(), G.served + '/' + G.total, 'RM' + G.money); }
  process.exit();
}
module.exports = { S, play };
if (process.argv[2] === 'swap') { // only person 0 plays: every action point must be theirs
  const G = S.newGame(S.baseCfg({ event: 'swap', night: 17, seed: 3, menu: ['teh', 'telur'] })), r = S.rng(2), b = [new Bot(0, r, .3), new Bot(1, r, .3)], idle = { x: 0, y: 0, act: false };
  while (!G.over) { const k = G.turn; S.step(G, [b[k].input(G), idle]); G.fx.length = 0; } console.log('person 0', G.p[0].st, 'person 1', G.p[1].st, 'ended swapped', G.turn);
} else if (require.main === module) {
  const avg = a => a.reduce((x, y) => x + y, 0) / a.length;
  const run = (o, sk, n) => { const gs = [...Array(12)].map((_, s) => play({ ...o, seed: s * 31 + 5, menu: S.pickMenu(S.rng(s + 1), o.night) }, sk, n)); return `${(avg(gs.map(g => g.served / g.total)) * 100).toFixed(0).padStart(3)}% of ${avg(gs.map(g => g.total)).toFixed(0)} RM${avg(gs.map(g => g.money)).toFixed(0)}`; };
  console.log('LOCATION    night | two cooks | slow pair | one cook');
  for (const l of S.LOCS) for (const night of [l.night, 24]) console.log(l.id.padEnd(10), String(night).padStart(5), '|', run({ loc: l.id, night }), '|', run({ loc: l.id, night }, .9), '|', run({ loc: l.id, night }, .35, 1));
  console.log('EVENTS at night 20, kampung'); for (const e of S.EVENTS) console.log(e.id.padEnd(8), run({ night: 20, event: e.id }));
}
