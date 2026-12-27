// What every person did in a level, and the achievements they earn for it. No DOM here, so it can be tested headless.
const newStats = () => ({ points: 0, serves: 0, catches: 0, taps: 0, burns: 0, drops: 0, made: {}, throws: 0, bins: 0, idle: 0, walk: 0, cats: 0, ghosts: 0, boos: 0, vips: 0 });
const made = (st, ...parts) => parts.reduce((n, t) => n + (st.made[t] || 0), 0);
const madeAll = st => made(st, ...Object.keys(st.made));
// n title, p picture, t line under the title, v value for one person, min smallest value that counts, par a good value, bad a teasing one.
const cooked = (n, part, verb, thing, par) => ({ n, p: 'f:' + part, v: st => made(st, part), t: k => `${verb} ${k} ${thing}`, min: 2, par });
const MEDALS = {
  best: { n: 'Paling Hebat', p: 'i:trophy', t: k => `${k} mata` },
  same: { n: 'Sama Hebat', p: 'i:date', t: k => `${k} mata` },
  lazy: { n: 'Paling Tak Function', p: 'i:lazy', t: k => `${k} mata je`, bad: 1 },
  work: { n: 'Pekerja Rajin', p: 'i:star', t: k => `${k} mata` },
  serve: { n: 'Paling Banyak Serve', p: 'i:smile', v: st => st.serves, t: k => `Serve ${k} customer`, min: 3, par: 9 },
  drink: { n: 'Tauke Air', p: 'f:teh', v: st => made(st, 'teh', 'dmilo', 'wkopi'), t: k => `Buat ${k} air`, min: 2, par: 5 },
  roti: cooked('Otai Roti Canai', 'roti', 'Tebar', 'keping roti', 4),
  egg: cooked('Otai Telur', 'fegg', 'Goreng', 'telur', 6),
  chicken: cooked('Otai Ayam Goreng', 'fayam', 'Goreng', 'ayam', 4),
  noodle: cooked('Otai Mee', 'fmee', 'Goreng', 'mee', 4),
  satay: cooked('Otai Satay', 'fsatay', 'Bakar', 'satay', 4),
  prawn: cooked('Otai Udang', 'fudang', 'Masak', 'udang', 4),
  beef: cooked('Otai Daging', 'fdaging', 'Bakar', 'daging', 4),
  chips: cooked('Otai Kentang', 'fkentang', 'Goreng', 'kentang', 4),
  fish: cooked('Otai Ikan', 'fdori', 'Goreng', 'ikan', 4),
  knife: { n: 'Otai Pisau', p: 'i:knife', v: st => made(st, 'ctimun', 'cais', 'cdurian', 'ccili', 'cikan', 'ctomato'), t: k => `Potong ${k} bahan`, min: 2, par: 6 },
  throw: { n: 'Otai Baling', p: 'i:throw', v: st => st.throws, t: k => `${k} balingan masuk`, min: 2, par: 5 },
  catch: { n: 'Tangan Gam', p: 'i:glove', v: st => st.catches, t: k => `Tangkap ${k} kali`, min: 2, par: 5 },
  vip: { n: 'Kesayangan VIP', p: 'i:critic', v: st => st.vips, t: k => `Serve ${k} pengkritik`, min: 1, par: 1.5 },
  cat: { n: 'Pawang Kucing', p: 'i:cat', v: st => st.cats, t: k => `Halau kucing ${k} kali`, min: 1, par: 3 },
  ghost: { n: 'Pawang Hantu', p: 'i:ghost', v: st => st.ghosts, t: k => `Halau hantu ${k} kali`, min: 1, par: 3 },
  walk: { n: 'Kaki Jalan', p: 'i:shoes', v: st => Math.round(st.walk * 3), t: k => `Jalan ${k} langkah`, min: 200, par: 600 },
  burn: { n: 'Kaki Hangus', p: 'f:burnt', v: st => st.burns, t: k => `Hanguskan ${k} makanan`, min: 1, par: 3, bad: 1 },
  drop: { n: 'Tangan Licin', p: 'i:drop', v: st => st.drops, t: k => `Terjatuh ${k} kali`, min: 2, par: 4, bad: 1 },
  bin: { n: 'Kaki Membazir', p: 'i:bin', v: st => st.bins, t: k => `Buang ${k} makanan`, min: 2, par: 4, bad: 1 },
  boo: { n: 'Penakut Hantu', p: 'i:ghost', v: st => st.boos, t: k => `Kena sergah ${k} kali`, min: 1, par: 3, bad: 1 },
  idle: { n: 'Patung Cendana', p: 'i:clock', v: st => Math.round(st.idle), t: k => `Berdiri je ${k} saat`, min: 25, par: 60, bad: 1 }
};
// One person who ran both cooks counts as one.
const joinStats = l => l.reduce((a, b) => { for (const k in b) if (k !== 'made') a[k] += b[k]; for (const t in b.made) a.made[t] = (a.made[t] || 0) + b.made[t]; return a; }, newStats());
// For each person: m, up to three [achievement, number] with the main one first, and s, [points, serves, things made].
function pickMedals(G, stars) {
  const all = G.solo ? [joinStats(G.p.map(p => p.st))] : G.p.map(p => p.st), pts = all.map(s => s.points), top = Math.max(...pts), low = Math.min(...pts), alone = all.length === 1;
  return all.map((st, i) => {
    const mine = Object.keys(MEDALS).filter(id => MEDALS[id].v).map(id => { const d = MEDALS[id], n = d.v(st); return { id, n, bad: d.bad, k: n / d.par, ok: n >= d.min && all.every((o, j) => j === i || d.v(o) < n || (!d.bad && id !== 'serve' && d.v(o) === n)) }; }).filter(x => x.ok).sort((a, b) => b.k - a.k);
    const good = mine.filter(x => !x.bad), first = n => pts.filter(p => p === n).length === 1; let main;
    if (alone) main = stars === 3 ? 'best' : stars === 0 ? 'lazy' : ''; else if (pts[i] === top) main = first(top) ? 'best' : 'same'; else if (pts[i] === low && first(low) && low < top * .7) main = 'lazy';
    const out = [main ? [main, pts[i]] : good.length ? [good[0].id, good[0].n] : ['work', pts[i]]]; let bad = main === 'lazy' ? 0 : 1;
    for (const x of mine) if (out.length < 3 && x.id !== out[0][0] && (!x.bad || bad-- > 0)) out.push([x.id, x.n]);
    return { m: out, s: [pts[i], st.serves, madeAll(st)] };
  });
}
