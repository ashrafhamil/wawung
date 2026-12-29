// All drawing. Every sprite is painted once into a small canvas, then reused.
const TAU = Math.PI * 2, OX = 38, OY = 158;
const FONT = 'Bahnschrift, "Segoe UI", "Trebuchet MS", sans-serif';
const COL = { ink: '#231942', paper: '#fff8f0', pink: '#ee4f7b', yellow: '#ffc233', leaf: '#3f9b4f', blue: '#2f5fa8', jade: '#7cc9ae' };
const SHIRTS = ['#2f7fd1', '#ee4f7b', '#f59a23', '#36a269', '#8b5bd6', '#d8433b'];
const SKINS = ['#f6d2b0', '#dda577', '#b97a4c', '#8a5534'];
const HAIRS = 5;
const cache = {};
// Everything is drawn in 960x540 units, but stored at the real screen resolution (RES pixels per unit).
let RES = 1;
function canvasOf(w, h, k) { const c = document.createElement('canvas'); c.k = k || RES; c.w = w; c.h = h; c.width = Math.ceil(w * c.k); c.height = Math.ceil(h * c.k); return c; }
function pen(c) { const g = c.getContext('2d'); g.setTransform(c.k, 0, 0, c.k, 0, 0); g.imageSmoothingQuality = 'high'; return g; }
// zoom: how much bigger than normal it will be shown. edge: width of the dark outline.
function spr(key, w, h, fn, zoom, edge) {
  zoom = zoom || 1; key += '@' + zoom; let c = cache[key]; if (c) return c;
  c = cache[key] = canvasOf(w, h, RES * zoom); let g = pen(c); g.translate(c.width / c.k / 2, c.height / c.k / 2); fn(g); if (!edge) return c;
  const sh = canvasOf(w, h, c.k), s = sh.getContext('2d'); s.drawImage(c, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = COL.ink; s.fillRect(0, 0, sh.width, sh.height);
  g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-over';
  for (let a = 0; a < 12; a++) g.drawImage(sh, Math.cos(a / 12 * TAU) * edge * c.k, Math.sin(a / 12 * TAU) * edge * c.k); return c;
}
const snap = v => Math.round(v * RES) / RES;
function slice(g, c, y, h) { const a = Math.round(y * c.k), b = Math.round(h * c.k); g.drawImage(c, 0, a, c.width, b, 0, a / c.k, c.width / c.k, b / c.k); }
function circ(g, x, y, r, f) { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
function ell(g, x, y, a, b, f, rot) { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, rot || 0, 0, TAU); g.fill(); }
function rr(g, x, y, w, h, r, f) { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function poly(g, pts, f) { g.fillStyle = f; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }
function line(g, x1, y1, x2, y2, w, s) { g.strokeStyle = s; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }
function dots(g, n, spread, r, f, seed) { const q = rng(seed); for (let i = 0; i < n; i++) circ(g, (q() - .5) * spread * 2, (q() - .5) * spread * 1.3, r, f); }
function text(g, s, x, y, size, f, align, weight) { g.font = (weight || 700) + ' ' + size + 'px ' + FONT; g.textAlign = align || 'center'; g.fillStyle = f; g.fillText(s, x, y); }

// Each drink has its own cup and colour, so orders can be told apart at a glance. done: pulled and ready to serve.
// Ready drinks steam when hot, and carry ice and a blue straw when cold.
function steam(g, y) { for (const x of [-4, 3]) { g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 4, y - 2, x, y - 4); g.quadraticCurveTo(x + 3, y - 5.5, x, y - 7); g.stroke(); } }
function iceCube(g, x, y, r) { g.save(); g.translate(x, y); g.rotate(r); rr(g, -4.5, -4.5, 9, 9, 2, '#8fd8f5'); rr(g, -3, -3, 5, 5, 1.5, '#effbff'); g.restore(); }
function iced(g, y) { line(g, 5, y + 2, 8, y - 7, 3.5, '#2f8fe0'); iceCube(g, -5, y - 1, .3); iceCube(g, 3, y - 2, -.35); }
// Teh: a clear mug with a handle, milky orange, a thin layer of froth inside the glass.
function tehMug(g, done, cold) {
  if (done && !cold) steam(g, -10);
  g.strokeStyle = '#a9cfe0'; g.lineWidth = 4; g.beginPath(); g.arc(9, 1, 6.5, -Math.PI / 2, Math.PI / 2); g.stroke(); rr(g, -12, -12, 21, 27, 4, '#e3f3fa'); rr(g, -9.5, -7, 16, 19.5, 3, done ? '#e07f3c' : '#a3300c');
  if (done) { rr(g, -9.5, -9, 16, 6, 2.5, '#f6d3a6'); circ(g, -5, -5, 1.3, '#fff0d8'); circ(g, 1, -6.5, 1.5, '#fff0d8'); } if (cold) iced(g, -9); line(g, -6, 0, -6, 9, 2, 'rgba(255,255,255,.55)');
}
// Choc malt: a tall green cup.
function maltCup(g, done, cold) {
  if (done && !cold) steam(g, -9); poly(g, [[-10, -7], [10, -7], [7, 15], [-7, 15]], '#1f9d4d'); poly(g, [[-9, 0], [9, 0], [8.6, 3], [-8.6, 3]], '#c9f27a'); poly(g, [[-8.2, 6], [8.2, 6], [7.8, 9], [-7.8, 9]], '#c9f27a');
  ell(g, 0, -7, 10, 4, '#167a3a'); ell(g, 0, -7, 8, 2.8, done ? '#9a6238' : '#3d1c0c'); if (done) { circ(g, -4, -7.5, 1.8, '#e8c9a4'); circ(g, -1, -6.3, 1.4, '#e8c9a4'); } if (cold) iced(g, -8);
}
// Kopi: a low white cup with a blue rim, on a saucer.
function kopiCup(g, done, cold) {
  if (done && !cold) steam(g, -9);
  ell(g, 0, 12, 17, 4.5, '#2f6fd0'); ell(g, 0, 11, 14, 3, '#fff'); g.strokeStyle = '#fff'; g.lineWidth = 3.5; g.beginPath(); g.arc(12, 0, 5, -Math.PI / 2, Math.PI / 2); g.stroke(); g.beginPath(); g.fillStyle = '#fff'; g.moveTo(-13, -6); g.lineTo(13, -6); g.quadraticCurveTo(12, 11, 5, 11); g.lineTo(-5, 11); g.quadraticCurveTo(-12, 11, -13, -6); g.fill();
  ell(g, 0, -6, 13, 5, '#2f6fd0'); ell(g, 0, -6, 11, 3.8, done ? '#ecd2ac' : '#1d0f0a'); if (done) ell(g, 0, -6, 5, 1.7, '#8a5a35'); for (const x of [-6, 0, 6]) circ(g, x, 3, 1.7, '#2f6fd0'); if (cold) iced(g, -8);
}
const FOOD = {
  iteh(g) { tehMug(g, true, true); }, imilo(g) { maltCup(g, true, true); }, ikopi(g) { kopiCup(g, true, true); }, icebox(g) { iceCube(g, -6, 5, .2); iceCube(g, 6, 4, -.25); iceCube(g, 0, -6, .5); },
  rice(g) { ell(g, 0, 3, 14, 10, '#d9dfe6'); ell(g, 0, 1, 13, 10, '#fff'); dots(g, 9, 8, 1.3, '#dfe5ea', 3); },
  sambal(g) { ell(g, 0, 4, 12, 7, '#8f1d17'); ell(g, 0, 2, 11, 7, '#cf3324'); dots(g, 6, 7, 1.5, '#f4b13d', 4); },
  kari(g) { ell(g, 0, 4, 14, 8, '#8a4a10'); ell(g, 0, 1, 12, 7, '#e08a1e'); circ(g, -4, 0, 2.5, '#f6b545'); circ(g, 5, 2, 2, '#b8341c'); },
  sirap(g) { rr(g, -7, -8, 14, 22, 4, '#ee4f7b'); rr(g, -4, -15, 8, 8, 2, '#fff'); rr(g, -7, -1, 14, 8, 0, '#ffd3e0'); },
  egg(g) { ell(g, 0, 1, 10, 13, '#c98f5e'); ell(g, -1, 0, 9, 12, '#eab88a'); ell(g, -3, -5, 3, 4, '#f8d9b9', .4); },
  fegg(g) { ell(g, -2, 2, 14, 10, '#fff'); circ(g, 7, -3, 7, '#fff'); ell(g, -2, 2, 14, 10, 'rgba(230,190,120,.18)'); circ(g, -1, 0, 6, '#ffb400'); circ(g, -3, -2, 1.8, '#ffe08a'); },
  ayam(g) { line(g, 5, 5, 13, 12, 5, '#f7efe0'); circ(g, 14, 13, 3, '#f7efe0'); ell(g, -3, -2, 12, 10, '#f4b6a6', .6); ell(g, -5, -4, 5, 3, '#fcd6ca', .6); },
  fayam(g) { line(g, 5, 5, 13, 12, 5, '#f7efe0'); circ(g, 14, 13, 3, '#f7efe0'); ell(g, -3, -2, 12, 10, '#a85518', .6); ell(g, -4, -3, 9, 7, '#d57d28', .6); dots(g, 6, 6, 1.4, '#8a3f0e', 8); },
  dough(g) { ell(g, 0, 3, 13, 10, '#dcc79e'); ell(g, 0, 1, 12, 9, '#f5e6c4'); ell(g, -4, -2, 4, 2.5, '#fffaf0'); },
  roti(g) { ell(g, 0, 2, 16, 11, '#c98d3b'); ell(g, 0, 0, 15, 10, '#efbf68'); g.strokeStyle = '#b87426'; g.lineWidth = 2; for (const r of [4, 8.5]) { g.beginPath(); g.ellipse(0, 0, r * 1.4, r * .85, 0, .4, 5.4); g.stroke(); } },
  mee(g) { noodles(g, '#f7e08a', '#dcbd52'); }, fmee(g) { noodles(g, '#d98a2b', '#9a5212'); circ(g, -6, -3, 2, COL.leaf); circ(g, 6, 2, 2, '#d8433b'); },
  satay(g) { sticks(g, '#f0a58f', '#d98470'); }, fsatay(g) { sticks(g, '#a5551c', '#6b300c'); },
  timun(g) { g.save(); g.rotate(-.6); rr(g, -15, -5, 30, 11, 6, '#2f7f3f'); rr(g, -13, -4, 26, 4, 3, '#58ad5c'); g.restore(); },
  ctimun(g) { for (const [x, y] of [[-7, 3], [6, 4], [0, -5]]) { circ(g, x, y, 7, '#3f9b4f'); circ(g, x, y, 5.5, '#d7f0b8'); circ(g, x, y, 1.5, '#a8d583'); } },
  ais(g) { poly(g, [[-12, -5], [0, -12], [12, -5], [12, 8], [0, 14], [-12, 8]], '#8fd4ec'); poly(g, [[-12, -5], [0, -12], [12, -5], [0, 2]], '#e6f9ff'); poly(g, [[0, 2], [12, -5], [12, 8], [0, 14]], '#b9e8f7'); },
  cais(g) { poly(g, [[-14, 9], [-6, -7], [0, -13], [7, -6], [14, 9]], '#dff5fc'); ell(g, 0, 9, 14, 5, '#c5e9f5'); dots(g, 8, 7, 1.6, '#fff', 5); },
  durian(g) { for (let a = 0; a < 12; a++) { const t = a / 12 * TAU; poly(g, [[Math.cos(t - .3) * 10, Math.sin(t - .3) * 9], [Math.cos(t) * 17, Math.sin(t) * 15], [Math.cos(t + .3) * 10, Math.sin(t + .3) * 9]], '#6d8a2a'); } ell(g, 0, 0, 12, 11, '#93ae3f'); dots(g, 7, 7, 1.8, '#5f7a22', 6); },
  cdurian(g) { ell(g, -5, 2, 8, 6, '#d8a21c', .5); ell(g, 5, 0, 9, 6, '#f7cf4d', -.4); ell(g, 3, -2, 4, 2, '#ffe996', -.4); },
  cili(g) { g.strokeStyle = '#d8292b'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-9, -7); g.quadraticCurveTo(1, 0, 10, 10); g.stroke(); line(g, -10, -9, -13, -13, 3, COL.leaf); },
  ccili(g) { for (const [x, y] of [[-7, 2], [0, -5], [7, 1], [-1, 6], [5, 8]]) { circ(g, x, y, 4, '#d8292b'); circ(g, x, y, 1.8, '#ffe0b0'); } },
  tea(g) { tehMug(g); }, teh(g) { tehMug(g, true); }, milo(g) { maltCup(g); }, dmilo(g) { maltCup(g, true); },
  kopi(g) { kopiCup(g); }, wkopi(g) { kopiCup(g, true); },
  gula(g) { ell(g, 0, 4, 12, 7, '#4b2413'); ell(g, 0, 1, 11, 6, '#8a4a1c'); ell(g, -3, -1, 4, 2, '#c98242'); },
  kuah(g) { ell(g, 0, 3, 16, 10, '#8c2f1c'); ell(g, 0, 0, 14, 8, '#f07a3a'); circ(g, -5, -1, 2, '#ffd08a'); circ(g, 4, 2, 2.5, '#ffd08a'); circ(g, 3, -4, 1.500, COL.leaf); },
  kacang(g) { ell(g, 0, 4, 12, 7, '#7a4a1c'); ell(g, 0, 2, 11, 6, '#c58a45'); dots(g, 7, 7, 1.5, '#f2d3a0', 9); },
  kimchi(g) { ell(g, 0, 3, 13, 9, '#b52a1c'); for (const [x, y, r] of [[-5, 0, .4], [4, -2, -.5], [2, 5, .2]]) ell(g, x, y, 7, 3, '#ff7a4a', r); ell(g, -2, 3, 5, 2, '#fff0d0', .5); },
  bun(g) { ell(g, 0, 7, 14, 5, '#c98d3b'); g.fillStyle = '#e8a94e'; g.beginPath(); g.ellipse(0, 4, 15, 14, 0, Math.PI, 0); g.fill(); for (const [x, y] of [[-6, -3], [0, -6], [6, -3], [-1, -1]]) ell(g, x, y, 1.6, 1, '#fff3d0'); },
  keju(g) { poly(g, [[-15, 2], [11, -9], [15, 0], [15, 10], [-15, 10]], '#f0a92c'); poly(g, [[-15, 2], [11, -9], [15, 0]], '#ffd95e'); circ(g, -5, 6, 2.2, '#d18a14'); circ(g, 7, 5, 2.8, '#d18a14'); },
  udang(g) { prawn(g, '#a9b8c9', '#7f91a6'); }, fudang(g) { prawn(g, '#ff8a5c', '#e0512b'); },
  daging(g) { ell(g, 0, 1, 14, 10, '#b8323a'); ell(g, -2, 0, 10, 6, '#dc5a5f'); line(g, -8, -2, 2, 3, 2, '#ffd9d0'); }, fdaging(g) { ell(g, 0, 3, 14, 9, '#4a2413'); ell(g, 0, 0, 14, 9, '#7c4122'); for (const x of [-6, 0, 6]) line(g, x - 2, -5, x + 2, 5, 2, '#4a2413'); },
  kentang(g) { ell(g, 0, 0, 13, 10, '#c99b5b', .3); for (const [x, y] of [[-5, -2], [4, 3], [5, -4]]) circ(g, x, y, 1.2, '#8a6534'); }, fkentang(g) { for (const [x, r] of [[-8, -.3], [-3, .1], [2, -.1], [7, .3]]) { g.save(); g.translate(x, 0); g.rotate(r); rr(g, -2.500, -12, 5, 22, 1, '#f7c843'); g.restore(); } rr(g, -11, 1, 22, 11, 2, '#e2323c'); },
  dori(g) { fish(g, '#b9c9d8', '#8ba0b5'); }, fdori(g) { ell(g, 0, 1, 15, 8, '#a8661c', -.2); ell(g, -1, -1, 13, 6, '#e6a33c', -.2); dots(g, 7, 8, 1.3, '#fff0c0', 11); },
  ikan(g) { fish(g, '#ff9270', '#d9603c'); }, cikan(g) { for (const [x, y] of [[-6, 3], [5, 3], [0, -4]]) { rr(g, x - 7, y - 4, 14, 8, 3, '#ff8a66'); line(g, x - 3, y - 3, x - 5, y + 3, 1.4, '#ffe0d2'); line(g, x + 2, y - 3, x, y + 3, 1.4, '#ffe0d2'); } },
  tomato(g) { circ(g, 0, 2, 12, '#e2323c'); circ(g, -4, -2, 3, '#ff8a80'); starAt(g, 0, -8, 6, COL.leaf); }, ctomato(g) { for (const [x, y] of [[-6, 3], [6, 3], [0, -5]]) { circ(g, x, y, 7, '#e2323c'); circ(g, x, y, 5, '#ff8a70'); circ(g, x - 2, y, 1.2, '#ffe9b0'); circ(g, x + 2, y, 1.2, '#ffe9b0'); } },
  burnt(g) { ell(g, 0, 2, 13, 9, '#1c1714'); dots(g, 7, 8, 2, '#46403a', 7); }
};
function prawn(g, a, b) { g.strokeStyle = b; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.arc(1, 2, 9, -2.6, 1.7); g.stroke(); g.strokeStyle = a; g.lineWidth = 7; g.beginPath(); g.arc(1, 2, 9, -2.6, 1.6); g.stroke(); poly(g, [[-2, 9], [-10, 6], [-9, 15]], b); circ(g, -7, -3, 1.500, COL.ink); }
function fish(g, a, b) { poly(g, [[8, 0], [17, -9], [17, 9]], b); ell(g, -2, 0, 13, 8, a); ell(g, -3, -3, 8, 3, 'rgba(255,255,255,.45)'); circ(g, -9, -1, 1.7, COL.ink); }
function noodles(g, a, b) { ell(g, 0, 3, 15, 9, b); g.strokeStyle = a; g.lineWidth = 2.4; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse((i % 3 - 1) * 5, (i % 2) * 5 - 1, 7, 4.5, i, 0, 5); g.stroke(); } }
function sticks(g, a, b) { for (const x of [-8, 0, 8]) { line(g, x - 2, 15, x + 2, -14, 2, '#e9cf9c'); line(g, x - .6, 5, x + 1.4, -9, 7, b); line(g, x - 1.2, 3, x + .6, -8, 4, a); } }
const PLACE = { rice: [-6, 1], roti: [-3, -1], fmee: [-3, 0], cais: [0, 0], fsatay: [-6, 0], fegg: [7, -4], sambal: [9, 6], kari: [9, 6], fayam: [5, 5], ctimun: [10, 3], sirap: [0, -4], cdurian: [8, 0], ccili: [-9, 6], gula: [2, 5], fudang: [6, 3], kuah: [0, 0], kacang: [0, 6], kimchi: [8, 5], cikan: [6, 0], ctomato: [8, 4], fdaging: [2, 2], bun: [-1, -1], keju: [4, 5], fkentang: [-8, 0], fdori: [6, 3] };
const LAYER = ['kuah', 'rice', 'roti', 'fmee', 'cais', 'fsatay', 'kimchi', 'fkentang', 'bun', 'fdori', 'fdaging', 'cikan', 'gula', 'keju', 'ctomato', 'fayam', 'fudang', 'fegg', 'kari', 'sambal', 'kacang', 'ctimun', 'cdurian', 'ccili', 'sirap'];
// An open brown takeaway box, with its lid up at the back.
function drawBox(g) { poly(g, [[-19, -8], [-15, -20], [15, -20], [19, -8]], '#b8793a'); poly(g, [[-15, -9.500], [-12, -17.500], [12, -17.500], [15, -9.500]], '#d99b58'); poly(g, [[-22, -8], [22, -8], [17, 19], [-17, 19]], '#c98a48'); poly(g, [[-18, -5], [18, -5], [15, 11], [-15, 11]], '#fff3dc'); rr(g, -17, 13, 34, 6, 2, '#a56a30'); }
function drawPlate(g, comps, box) {
  if (box) { drawBox(g); g.translate(0, 1); g.scale(.86, .78); }
  else { ell(g, 0, 4, 23, 16, '#a9b8c9'); ell(g, 0, 2, 23, 16, '#fff'); ell(g, 0, 2, 17, 11, '#dfe9f2'); if (!comps.includes('cais')) ell(g, 0, 2, 17, 10, '#4fa85a', -.12); }
  for (const k of LAYER) if (comps.includes(k)) {
    g.save(); g.translate(PLACE[k][0], PLACE[k][1]); g.scale(.72, .72);
    if (k === 'sirap') { poly(g, [[-9, 4], [0, -10], [9, 4], [4, 9], [0, 3], [-5, 10]], COL.pink); circ(g, 0, -10, 4, '#c22b55'); } else FOOD[k](g); g.restore();
  }
}
const itemSpr = (it, z) => it.t === 'plate' ? spr((it.box ? 'bx:' : 'pl:') + it.c.slice().sort(), 52, 44, g => drawPlate(g, it.c, it.box), z, 1.3) : spr(it.t, 40, 40, FOOD[it.t], z, 1.3);
const dishSpr = (id, z, box, cold) => itemSpr(RBY[id].drink ? { t: cold ? ICED[RBY[id].c[0]] : RBY[id].c[0] } : { t: 'plate', c: RBY[id].c, box }, z);
function put2(g, c, x, y, s) { const w = c.width / c.k * (s || 1), h = c.height / c.k * (s || 1); g.drawImage(c, snap(x - w / 2), snap(y - h / 2), w, h); }

function drawHat(g, id, y) {
  if (id === 'chef') { rr(g, -11, y - 8, 22, 9, 2, '#fff'); circ(g, -8, y - 12, 7, '#fff'); circ(g, 8, y - 12, 7, '#fff'); circ(g, 0, y - 15, 9, '#fff'); rr(g, -11, y - 3, 22, 3, 0, '#d5dde8'); }
  if (id === 'flower') { for (let a = 0; a < 5; a++) circ(g, 11 + Math.cos(a / 5 * TAU) * 5, y + 3 + Math.sin(a / 5 * TAU) * 5, 4, '#ee2f4f'); circ(g, 11, y + 3, 2.5, COL.yellow); }
  if (id === 'songkok') { poly(g, [[-13, y + 3], [-11, y - 11], [11, y - 11], [13, y + 3]], '#15121f'); ell(g, 0, y - 11, 11, 3, '#2d2740'); }
  if (id === 'cat') { for (const s of [-1, 1]) { poly(g, [[s * 3, y - 2], [s * 13, y + 4], [s * 13, y - 12]], '#3a3050'); poly(g, [[s * 6, y - 2], [s * 11, y + 1], [s * 11, y - 8]], '#ff9db8'); } }
  if (id === 'durian') { for (let i = 0; i < 7; i++) { const t = Math.PI + (i + .5) / 7 * Math.PI; poly(g, [[Math.cos(t - .25) * 13, y + 4 + Math.sin(t - .25) * 13], [Math.cos(t) * 21, y + 4 + Math.sin(t) * 20], [Math.cos(t + .25) * 13, y + 4 + Math.sin(t + .25) * 13]], '#6d8a2a'); } g.fillStyle = '#93ae3f'; g.beginPath(); g.arc(0, y + 5, 15, Math.PI, 0); g.fill(); }
  if (id === 'halo') { g.strokeStyle = '#ffe27a'; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, y - 11, 12, 4, 0, 0, TAU); g.stroke(); }
  if (id === 'caping') { poly(g, [[-22, y + 5], [0, y - 13], [22, y + 5]], '#e3bd6a'); ell(g, 0, y + 5, 22, 3.5, '#c99a3e'); for (const x of [-11, 0, 11]) line(g, 0, y - 11, x, y + 4, 1.2, '#b98632'); }
  if (id === 'phones') { g.strokeStyle = '#2b2440'; g.lineWidth = 4; g.beginPath(); g.arc(0, y + 12, 17, Math.PI, 0); g.stroke(); rr(g, -21, y + 7, 8, 13, 4, COL.pink); rr(g, 13, y + 7, 8, 13, 4, COL.pink); }
  if (id === 'saji') { g.fillStyle = '#ee4f7b'; g.beginPath(); g.arc(0, y + 5, 19, Math.PI, 0); g.fill(); for (let i = 0; i < 6; i++) poly(g, [[-19 + i * 6.4, y + 5], [-15.8 + i * 6.4, y - 3], [-12.6 + i * 6.4, y + 5]], i % 2 ? '#7cc9ae' : COL.yellow); circ(g, 0, y - 14, 3, COL.yellow); }
  if (id === 'wok') { rr(g, -25, y + 1, 50, 4, 2, '#8a5a35'); g.fillStyle = '#3d4157'; g.beginPath(); g.arc(0, y + 5, 19, Math.PI, 0); g.fill(); g.strokeStyle = '#8b91ad'; g.lineWidth = 2; g.beginPath(); g.arc(0, y + 5, 14, Math.PI * 1.15, Math.PI * 1.45); g.stroke(); }
  if (id === 'star') { starAt(g, 0, y - 7, 14, COL.yellow); starAt(g, 0, y - 7, 7, '#ffe9a6'); }
  if (id === 'cap') { g.fillStyle = '#e2323c'; g.beginPath(); g.arc(0, y + 5, 15.5, Math.PI, 0); g.fill(); rr(g, 2, y + 1, 22, 5, 2.5, '#a81e2b'); circ(g, 0, y - 10, 2, '#fff'); }
  if (id === 'bunny') for (const s of [-1, 1]) { ell(g, s * 7, y - 12, 5, 14, '#fff', s * .15); ell(g, s * 7, y - 11, 2.5, 10, '#ffb3c8', s * .15); }
  if (id === 'cowboy') { ell(g, 0, y + 3, 25, 5, '#8a5a2b'); g.fillStyle = '#a8713a'; g.beginPath(); g.moveTo(-13, y + 2); g.quadraticCurveTo(-13, y - 18, -4, y - 14); g.quadraticCurveTo(0, y - 11, 4, y - 14); g.quadraticCurveTo(13, y - 18, 13, y + 2); g.fill(); rr(g, -13, y - 2, 26, 4, 0, '#4a2f22'); }
  const rd = RIDERS.find(r => r.n === id), hc = rd ? rd.col : '#ffc233';
  if (id === 'helmet' || rd) { g.fillStyle = hc; g.beginPath(); g.arc(0, y + 9, 17.5, Math.PI, 0); g.fill(); rr(g, -17.500, y + 7, 7, 12, 3, hc); rr(g, 10.500, y + 7, 7, 12, 3, hc); rr(g, -3, y - 8, 6, 15, 2, rd ? '#fff' : '#e2323c'); }
  if (id === 'pirate') { g.fillStyle = '#1f1b33'; g.beginPath(); g.moveTo(-23, y + 4); g.quadraticCurveTo(-14, y - 8, -8, y - 12); g.quadraticCurveTo(0, y - 19, 8, y - 12); g.quadraticCurveTo(14, y - 8, 23, y + 4); g.quadraticCurveTo(0, y - 3, -23, y + 4); g.fill(); circ(g, 0, y - 7, 4, '#fff'); circ(g, -1.500, y - 7.500, 1, '#1f1b33'); circ(g, 1.500, y - 7.500, 1, '#1f1b33'); }
  if (id === 'unicorn') { poly(g, [[-5, y], [0, y - 23], [5, y]], '#ffe27a'); line(g, -3, y - 5, 4, y - 8, 1.6, '#e8849a'); line(g, -2, y - 11, 2.5, y - 14, 1.6, '#e8849a'); circ(g, -11, y + 1, 5, '#ff9db8'); circ(g, 11, y + 1, 5, '#8fd4ec'); }
  if (id === 'hachi') { rr(g, -14.500, y + 3, 29, 5, 1, '#fff'); circ(g, 0, y + 5.500, 2.3, '#e2323c'); poly(g, [[13, y + 4], [24, y - 2], [22, y + 6]], '#fff'); }
  if (id === 'fez') { poly(g, [[-11, y + 3], [-8, y - 13], [8, y - 13], [11, y + 3]], '#c2202e'); line(g, 0, y - 13, 12, y - 9, 1.6, COL.yellow); line(g, 12, y - 9, 12, y - 1, 2.4, COL.yellow); }
  if (id === 'beret') { ell(g, 3, y, 18, 8, '#c2202e', -.15); line(g, 3, y - 7, 5, y - 12, 2.5, '#c2202e'); }
  if (id === 'ushanka') { rr(g, -16, y - 8, 32, 13, 6, '#8a6a4f'); rr(g, -16, y - 2, 32, 9, 4, '#e9dcc8'); ell(g, -15, y + 13, 5, 9, '#e9dcc8'); ell(g, 15, y + 13, 5, 9, '#e9dcc8'); }
  if (id === 'astro') { g.strokeStyle = '#e6edf3'; g.lineWidth = 4; g.beginPath(); g.arc(0, y + 11, 20, 0, TAU); g.stroke(); g.fillStyle = 'rgba(140,210,245,.28)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(0, y + 11, 15, Math.PI * 1.15, Math.PI * 1.4); g.stroke(); }
  if (id === 'tengkolok') { poly(g, [[-15, y + 5], [-13, y - 6], [2, y - 23], [6, y - 9], [15, y - 7], [15, y + 5]], '#f0b429'); line(g, -13, y + 2, 14, y - 3, 3, '#c98218'); line(g, -10, y - 5, 5, y - 12, 2.5, '#c98218'); starAt(g, 0, y - 1, 4, '#fff3c4'); }
  if (id === 'crown') { poly(g, [[-12, y + 2], [-13, y - 13], [-6, y - 6], [0, y - 16], [6, y - 6], [13, y - 13], [12, y + 2]], COL.yellow); circ(g, 0, y - 4, 2.5, COL.pink); circ(g, -8, y - 3, 1.8, '#3fb4d8'); circ(g, 8, y - 3, 1.8, '#3fb4d8'); }
}
// Feet at (0,0). face: 0 front, 1 back, 2 right, 3 left
function paintPerson(g, L, face, stepN, apron, mood) {
  const shirt = L.shirtCol || SHIRTS[L.shirt], skin = SKINS[L.skin], hc = L.hairCol || '#2a1c22', tud = L.hair === 2, scarf = L.scarf || (L.shirt === 1 ? '#ffd0dc' : '#f7ead0');
  const s = face === 3 ? -1 : 1, look = face === 2 ? 4 : face === 3 ? -4 : 0;
  rr(g, -9, -7 - (stepN === 1 ? 3 : 0), 7, 8, 3, '#2b2440'); rr(g, 2, -7 - (stepN === 2 ? 3 : 0), 7, 8, 3, '#2b2440');
  if (L.hair === 1 && face !== 1) rr(g, -14, -38, 28, 24, 9, hc); 
  rr(g, -12, -26, 24, 22, 8, shirt); circ(g, -12, -15, 4.5, skin); circ(g, 12, -15, 4.5, skin);
  if (apron && face !== 1) { rr(g, -8 + look * .6, -21, 16, 17, 4, '#fff8f0'); rr(g, -5 + look * .6, -13, 10, 5, 2, '#d9cfc6'); }
  if (apron && face === 1) { line(g, -11, -14, 11, -14, 2.5, '#fff8f0'); }
  const hy = -36;
  if (tud) { circ(g, 0, hy, 15.5, scarf); poly(g, [[-13, hy + 5], [13, hy + 5], [9, -17], [-9, -17]], scarf); if (face !== 1) { ell(g, look, hy + 1, 10, 10.5, skin); line(g, -7, -20, 7, -22, 1.5, 'rgba(0,0,0,.12)'); } }
  else {
    circ(g, 0, hy, 14, face === 1 ? hc : skin);
    if (face === 1 && L.hair === 1) rr(g, -14, hy, 28, 21, 8, hc);
    if (face !== 1) { g.fillStyle = hc; g.beginPath(); g.arc(0, hy, 14.5, Math.PI * (face === 2 ? .85 : 1), Math.PI * (face === 3 ? 2.15 : 2)); g.quadraticCurveTo(look, hy - 7, -14.5, hy); g.fill(); }
    if (L.hair === 3) circ(g, -s * (look ? 8 : 0), hy - 16, 7, hc);
    if (L.hair === 4) for (let i = 0; i < 6; i++) circ(g, -12 + i * 4.8, hy - 9 - Math.sin(i / 5 * Math.PI) * 6, 5.5, hc);
  }
  if (face !== 1) {
    const ex = look * 1.1, sad = mood === 'sad';
    circ(g, ex - 5, hy + 1, 2, COL.ink); circ(g, ex + 5, hy + 1, 2, COL.ink); circ(g, ex - 8, hy + 5, 2.4, 'rgba(238,79,123,.35)'); circ(g, ex + 8, hy + 5, 2.4, 'rgba(238,79,123,.35)');
    g.strokeStyle = COL.ink; g.lineWidth = 1.7; g.beginPath(); if (sad) g.arc(ex, hy + 9, 3, Math.PI * 1.15, Math.PI * 1.85); else g.arc(ex, hy + 4, 3.4, .15 * Math.PI, .85 * Math.PI); g.stroke();
  }
  if (L.hat) drawHat(g, L.hat, hy - 11);
}
function personSpr(L, face, stepN, apron, mood, z) {
  return spr('p' + [L.hair, L.skin, L.shirt, L.shirtCol, L.hairCol, L.scarf, L.hat, face, stepN, apron ? 1 : 0, mood], 60, 88, g => { g.translate(0, 38); paintPerson(g, L, face, stepN, apron, mood); }, z, 1.3);
}
const faceOf = p => Math.abs(p.fx) > Math.abs(p.fy) ? (p.fx > 0 ? 2 : 3) : p.fy < 0 ? 1 : 0;
function randLook(n) { const q = rng(n), pickc = a => a[Math.floor(q() * a.length)]; return { hair: Math.floor(q() * 5), skin: Math.floor(q() * 4), shirt: 9, shirtCol: pickc(['#5b8def', '#e8743b', '#6bb35a', '#c65bb0', '#d9b53a', '#4aa9a4']), hairCol: pickc(['#2a1c22', '#4a2f22', '#1f2030']), scarf: pickc(['#b7e0d2', '#ffd59a', '#cbb8f2', '#f7a8b8']) }; }

function starAt(g, x, y, r, f) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .46 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } g.lineJoin = 'round'; poly(g, p, f); g.strokeStyle = f; g.lineWidth = r * .18; g.stroke(); }
function heartAt(g, x, y, r, f) { circ(g, x - r * .48, y - r * .25, r * .55, f); circ(g, x + r * .48, y - r * .25, r * .55, f); poly(g, [[x - r * .98, y], [x + r * .98, y], [x, y + r]], f); }
function flameAt(g, s) { g.fillStyle = '#f0562b'; g.beginPath(); g.moveTo(0, -17 * s); g.bezierCurveTo(16 * s, -3 * s, 14 * s, 16 * s, 0, 16 * s); g.bezierCurveTo(-14 * s, 16 * s, -15 * s, 1 * s, -6 * s, -6 * s); g.quadraticCurveTo(-2 * s, -9 * s, 0, -17 * s); g.fill(); ell(g, 0, 8 * s, 6 * s, 8 * s, COL.yellow); }
function arrow(g, x1, y1, x2, y2, w, f) { const a = Math.atan2(y2 - y1, x2 - x1), h = w * 2; line(g, x1, y1, x2 - Math.cos(a) * h, y2 - Math.sin(a) * h, w, f); poly(g, [[x2, y2], [x2 - Math.cos(a - .6) * h * 1.6, y2 - Math.sin(a - .6) * h * 1.6], [x2 - Math.cos(a + .6) * h * 1.6, y2 - Math.sin(a + .6) * h * 1.6]], f); }
const ring = (g, x, y, r, w, f, a, b) => { g.strokeStyle = f; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, r, a || 0, b == null ? TAU : b); g.stroke(); };
const note = (g, f) => { ell(g, -8, 11, 6, 4.5, f, -.3); ell(g, 9, 8, 6, 4.5, f, -.3); line(g, -3, 10, -3, -11, 3, f); line(g, 14, 7, 14, -14, 3, f); poly(g, [[-4.500, -13], [15.500, -16], [15.500, -9], [-4.500, -6]], f); };
// Pictures used instead of words. 40x40, centred.
const ICON = {
  rider(g) { g.save(); g.translate(0, 24); g.scale(1.05, 1.05); paintPerson(g, { hair: 0, skin: 1, shirtCol: RIDERS[0].col, hat: RIDERS[0].n }, 0, 0, false, ''); g.restore(); }, box(g) { g.scale(.85, .85); drawBox(g); }, cold(g) { FOOD.icebox(g); },
  calm(g) { circ(g, -1, 0, 14, '#ffe08a'); ell(g, -5, -4, 3, 3, '#f2c65a'); circ(g, 4, 5, 3.5, '#f2c65a'); circ(g, 5, -6, 2, '#f2c65a'); },
  rain(g) { circ(g, -7, -5, 8, '#dce8f5'); circ(g, 5, -8, 10, '#dce8f5'); rr(g, -15, -7, 31, 10, 5, '#dce8f5'); for (const x of [-9, 0, 9]) line(g, x + 1, 8, x - 2, 15, 3.5, '#59c3f0'); },
  cat(g) { poly(g, [[-14, -2], [-12, -17], [-2, -9]], '#e88a2d'); poly(g, [[14, -2], [12, -17], [2, -9]], '#e88a2d'); ell(g, 0, 2, 15, 13, '#f7ad55'); circ(g, -6, 0, 2.3, COL.ink); circ(g, 6, 0, 2.3, COL.ink); ell(g, 0, 5, 2.5, 1.8, COL.pink); for (const s of [-1, 1]) { line(g, s * 7, 6, s * 15, 4, 1.2, COL.ink); line(g, s * 7, 8, s * 15, 9, 1.2, COL.ink); } },
  dark(g) { circ(g, 0, -4, 12, '#8d86ad'); rr(g, -5, 7, 10, 9, 3, '#55507a'); line(g, -13, -15, 13, 14, 4, '#e2323c'); },
  bola(g) { circ(g, 0, 0, 15, '#fff'); const p = [...Array(5)].map((_, i) => [Math.cos(i / 5 * TAU - 1.57) * 6, Math.sin(i / 5 * TAU - 1.57) * 6]); poly(g, p, COL.ink); for (const [x, y] of p) { line(g, x, y, x * 2.2, y * 2.2, 1.8, COL.ink); circ(g, x * 2.2, y * 2.2, 2.6, COL.ink); } },
  date(g) { heartAt(g, -4, -3, 11, COL.pink); heartAt(g, 8, 6, 7.5, '#ff9db8'); },
  ghost(g) { g.fillStyle = '#f3f0ff'; g.beginPath(); g.arc(0, -3, 13, Math.PI, 0); g.lineTo(13, 15); g.lineTo(6.5, 10); g.lineTo(0, 15); g.lineTo(-6.5, 10); g.lineTo(-13, 15); g.fill(); circ(g, -5, -3, 2.4, COL.ink); circ(g, 5, -3, 2.4, COL.ink); ell(g, 0, 4, 2.2, 3, COL.ink); },
  swap(g) { arrow(g, -14, -6, 15, -6, 5, '#59c3f0'); arrow(g, 14, 7, -15, 7, 5, COL.pink); },
  gang(g) { ring(g, -10, 8, 6, 3.5, '#4d4870'); ring(g, 10, 8, 6, 3.5, '#4d4870'); poly(g, [[-13, 1], [-6, -4], [8, -3], [12, 3], [2, 9], [-6, 8]], '#e2323c'); line(g, 10, 7, 5, -11, 3, '#8b91ad'); line(g, 5, -11, 0, -12, 3, '#8b91ad'); rr(g, -14, -6, 12, 4, 2, '#4d4870'); },
  critic(g) { starAt(g, 0, 0, 16, COL.yellow); text(g, '4x', 0, 5, 13, COL.ink); },
  music(g) { note(g, '#8b5bd6'); },
  tips(g) { ICON.coin(g); },
  feet(g) { ICON.shoes(g); }, noburn(g) { flameAt(g, .85); line(g, -13, -13, 13, 13, 4, '#2f5fa8'); },
  sign(g) { line(g, 0, 0, 0, 16, 4, '#8a5a35'); rr(g, -16, -14, 32, 19, 4, COL.blue); starAt(g, 0, -4, 7, COL.yellow); },
  shoes(g) { poly(g, [[-10, -9], [0, -9], [3, 0], [14, 4], [15, 11], [-11, 11]], '#36a269'); rr(g, -12, 9, 28, 4, 2, '#fff'); line(g, -17, -5, -13, -5, 2.5, '#59c3f0'); line(g, -18, 3, -14, 3, 2.5, '#59c3f0'); },
  fire(g) { flameAt(g, 1); }, flame(g) { flameAt(g, 1); },
  fan(g) { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; ell(g, Math.cos(a) * 9, Math.sin(a) * 9, 9, 4.5, '#59c3f0', a); } circ(g, 0, 0, 4, '#fff'); },
  stove(g) { rr(g, -15, -13, 30, 27, 5, '#4b4f66'); circ(g, 0, 0, 10, '#171927'); ring(g, 0, 0, 7.500, 3, '#ff8a2a'); },
  pan(g) { line(g, 6, 5, 16, 14, 5, '#8a5a35'); circ(g, -3, -3, 13, '#4b4f66'); circ(g, -3, -3, 9.5, '#2b2e42'); ell(g, -3, -3, 6, 5, '#fff'); circ(g, -3, -3, 2.5, COL.yellow); },
  glove(g) { rr(g, -9, -14, 19, 23, 9, '#e2323c'); ell(g, -11, 1, 5, 7, '#e2323c', -.5); rr(g, -9, 8, 19, 7, 2, '#fff'); },
  auto(g) { rr(g, -14, -15, 28, 8, 3, '#8b91ad'); rr(g, -14, -15, 7, 30, 3, '#8b91ad'); rr(g, -14, 11, 28, 5, 2, '#8b91ad'); g.save(); g.translate(4, 2); g.scale(.6, .6); FOOD.teh(g); g.restore(); },
  coin(g) { circ(g, 0, 0, 14, '#e09a12'); circ(g, 0, 0, 11, COL.yellow); text(g, 'RM', 0, 4.5, 12, '#8a5a00'); },
  star(g) { starAt(g, 0, 1, 15, COL.yellow); }, star0(g) { starAt(g, 0, 1, 15, '#8a7fa8'); }, heart(g) { heartAt(g, 0, -2, 14, COL.pink); }, heart0(g) { heartAt(g, 0, -2, 14, '#b3a8c6'); },
  tick(g) { circ(g, 0, 0, 14, '#3fae5a'); line(g, -6, 1, -1, 6, 4, '#fff'); line(g, -1, 6, 7, -5, 4, '#fff'); }, cross(g) { circ(g, 0, 0, 14, '#e2323c'); line(g, -5, -5, 5, 5, 4, '#fff'); line(g, 5, -5, -5, 5, 4, '#fff'); },
  tap(g) { ring(g, -2, -7, 8, 2.5, '#59c3f0', Math.PI, TAU); rr(g, -5, -8, 6, 18, 3, '#ffe0c2'); rr(g, -5, 1, 17, 14, 5, '#ffe0c2'); },
  throw(g) { g.strokeStyle = COL.yellow; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 10); g.quadraticCurveTo(-3, -17, 9, -1); g.stroke(); poly(g, [[15, 10], [15, -8], [1, 4]], COL.yellow); },
  bin(g) { rr(g, -10, -7, 20, 22, 3, '#8b91ad'); rr(g, -14, -12, 28, 5, 2, '#b7bdd3'); for (const x of [-4, 4]) line(g, x, -1, x, 10, 2.5, '#4b4f66'); },
  knife(g) { poly(g, [[-15, 1], [5, -9], [8, 0], [5, 4]], '#e6edf3'); line(g, 7, -2, 15, -5, 6, '#8a5a35'); }, pull(g) { ICON.tap(g); },
  smile(g) { circ(g, 0, 0, 14, COL.yellow); circ(g, -5, -3, 2, COL.ink); circ(g, 5, -3, 2, COL.ink); ring(g, 0, 1, 6.5, 2.5, COL.ink, .3, 2.85); }, sad(g) { circ(g, 0, 0, 14, '#a9b6e8'); circ(g, -5, -3, 2, COL.ink); circ(g, 5, -3, 2, COL.ink); ring(g, 0, 10, 5.5, 2.5, COL.ink, 3.6, 5.8); },
  gift(g) { rr(g, -14, -4, 28, 19, 3, COL.pink); rr(g, -16, -9, 32, 8, 3, '#ff7da0'); rr(g, -3, -9, 6, 24, 0, COL.yellow); ell(g, -6, -13, 6, 3.500, COL.yellow, .5); ell(g, 6, -13, 6, 3.500, COL.yellow, -.5); },
  trophy(g) { ring(g, 0, -7, 13, 3.5, '#e09a12', -.4, 3.54); poly(g, [[-10, -15], [10, -15], [7, 2], [-7, 2]], COL.yellow); line(g, 0, 2, 0, 10, 5, '#e09a12'); rr(g, -9, 9, 18, 6, 2, '#8a5a35'); },
  lock(g) { ring(g, 0, -4, 7.500, 4, '#d9ccf5', Math.PI, TAU); rr(g, -11, -4, 22, 18, 4, '#d9ccf5'); circ(g, 0, 4, 3, COL.ink); },
  keys(g) { rr(g, -18, -11, 36, 22, 4, '#54407c'); for (let y = 0; y < 2; y++) for (let x = 0; x < 5; x++) rr(g, -15 + x * 6.2, -8 + y * 6, 4.6, 4.4, 1, '#fff'); rr(g, -8, 4, 16, 4, 1, '#ffc233'); },
  stick(g) { circ(g, 0, 0, 17, '#54407c'); circ(g, 0, 0, 13, '#fff'); circ(g, 4, -4, 8, '#ffc233'); }, touch(g) { ICON.stick(g); },
  mouse(g) { rr(g, -10, -16, 20, 32, 10, '#54407c'); rr(g, -8, -14, 16, 28, 8, '#fff'); g.save(); g.beginPath(); g.rect(-8, -14, 8, 11); g.clip(); rr(g, -8, -14, 16, 28, 8, '#ffc233'); g.restore(); rr(g, -8, -4, 16, 2, 0, '#54407c'); rr(g, -1, -14, 2, 11, 0, '#54407c'); },
  pad(g) { circ(g, -11, 4, 8, '#54407c'); circ(g, 11, 4, 8, '#54407c'); rr(g, -17, -10, 34, 17, 8, '#54407c'); rr(g, -13, -3, 9, 3, 1, '#fff'); rr(g, -10, -6, 3, 9, 1, '#fff'); circ(g, 6, -1, 2.3, '#ffc233'); circ(g, 12, -1, 2.3, '#ee4f7b'); circ(g, 9, -4.5, 2.3, '#fff'); circ(g, 9, 2.5, 2.3, '#fff'); },
  gear(g) { for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * Math.PI / 4); rr(g, -4, -15, 8, 30, 2, '#8b91ad'); g.restore(); } circ(g, 0, 0, 11, '#8b91ad'); circ(g, 0, 0, 5, '#fff'); },
  book(g) { rr(g, -15, -12, 15, 24, 2, '#fff'); rr(g, 0, -12, 15, 24, 2, '#e6edf3'); rr(g, -16, 10, 32, 4, 2, COL.pink); for (const y of [-6, 0]) { line(g, -11, y, -4, y, 2, '#b7bdd3'); line(g, 4, y, 11, y, 2, '#b7bdd3'); } },
  home(g) { rr(g, -10, -3, 20, 17, 2, '#fff'); poly(g, [[-16, -1], [0, -16], [16, -1]], COL.pink); rr(g, -3.500, 4, 7, 10, 1, '#8a5a35'); },
  day(g) { rr(g, -14, -12, 28, 27, 4, '#fff'); rr(g, -14, -12, 28, 9, 4, '#e2323c'); line(g, -7, -15, -7, -9, 3, COL.ink); line(g, 7, -15, 7, -9, 3, COL.ink); starAt(g, 0, 6, 7, COL.yellow); },
  dice(g) { rr(g, -13, -13, 26, 26, 6, '#fff'); for (const [x, y] of [[-6, -6], [6, -6], [0, 0], [-6, 6], [6, 6]]) circ(g, x, y, 2.6, COL.ink); },
  again(g) { ring(g, 0, 1, 10, 4.5, '#2f7fd1', -.6, 4); poly(g, [[-13, -11], [2, -13], [-4, 1]], '#2f7fd1'); },
  tide(g) { ICON.pantai(g); }, home0(g) { ICON.home(g); }, kampung(g) { ICON.home(g); }, pasar(g) { ICON.throw(g); }, sushi(g) { ICON.belt(g); },
  silang(g) { for (const a of [0, 1.57]) { g.save(); g.rotate(a); arrow(g, -4, 0, 16, 0, 5, '#59c3f0'); arrow(g, 4, 0, -16, 0, 5, '#59c3f0'); g.restore(); } },
  pulau(g) { ell(g, 0, 10, 17, 6, '#59c3f0'); ell(g, 0, 7, 12, 5, '#f2dca6'); line(g, 0, 6, 3, -9, 3, '#8a5a35'); for (const r of [.3, 1.1, 2.4, 3.2]) ell(g, 3 + Math.cos(r) * 7, -10 + Math.sin(r) * 3, 8, 3, COL.leaf, r); },
  ais(g) { for (let i = 0; i < 3; i++) { g.save(); g.rotate(i * Math.PI / 3); line(g, 0, -15, 0, 15, 3, '#9fe0f5'); for (const s of [-1, 1]) { line(g, 0, s * 9, -4, s * 13, 2.5, '#9fe0f5'); line(g, 0, s * 9, 4, s * 13, 2.5, '#9fe0f5'); } g.restore(); } },
  wind(g) { for (const [y, w] of [[-8, 12], [0, 16], [8, 9]]) { line(g, -15, y, w - 6, y, 3.5, '#9fe0f5'); ring(g, w - 6, y - 4, 4, 3.5, '#9fe0f5', -1.8, 1.57); } },
  sale(g) { circ(g, 0, 0, 15, '#e2323c'); text(g, '%', 0, 7, 20, '#fff'); }, quake(g) { rr(g, -16, 2, 32, 12, 2, '#a8713a'); poly(g, [[-3, 2], [3, 6], [-1, 9], [3, 14], [-4, 14], [-5, 8], [-8, 2]], COL.ink); line(g, -13, -5, -8, -12, 3, COL.yellow); line(g, 0, -5, 0, -14, 3, COL.yellow); line(g, 13, -5, 8, -12, 3, COL.yellow); },
  kettle(g) { ring(g, 0, -7, 9, 3, '#8b91ad', Math.PI, TAU); ell(g, 0, 4, 13, 11, '#c9d6e2'); poly(g, [[10, 2], [18, -7], [19, -4], [12, 8]], '#c9d6e2'); ell(g, 0, -6, 6, 2.5, '#8b91ad'); }, jar(g) { rr(g, -11, -10, 22, 25, 6, '#bfe6f2'); rr(g, -9, -15, 18, 5, 2, '#8a5a35'); for (const [x, y] of [[-4, 9], [4, 9], [0, 3]]) circ(g, x, y, 4, COL.yellow); }, shield(g) { g.fillStyle = '#2f7fd1'; g.beginPath(); g.moveTo(0, -16); g.lineTo(14, -10); g.quadraticCurveTo(14, 9, 0, 16); g.quadraticCurveTo(-14, 9, -14, -10); g.fill(); heartAt(g, 0, -1, 7, '#fff'); },
  lantern(g) { line(g, 0, -17, 0, -11, 2, COL.ink); ell(g, 0, 1, 12, 11, '#e2323c'); ell(g, 0, 1, 5, 11, '#ff7a5c'); rr(g, -6, -12, 12, 4, 1, COL.yellow); rr(g, -6, 10, 12, 4, 1, COL.yellow); line(g, 0, 14, 0, 18, 2, COL.yellow); },
  plant(g) { for (const [x, r] of [[-7, -.7], [7, .7], [0, 0]]) ell(g, x, -6, 5, 11, x ? '#3f9b4f' : '#58ad5c', r); poly(g, [[-9, 3], [9, 3], [6, 16], [-6, 16]], '#c65b3f'); rr(g, -10, 1, 20, 4, 1, '#a34428'); },
  radio(g) { line(g, 6, -8, 13, -17, 2, '#8b91ad'); rr(g, -16, -8, 32, 21, 4, '#a8713a'); circ(g, -6, 2, 7, '#4a2f22'); circ(g, -6, 2, 3, '#8a5a35'); rr(g, 4, -3, 9, 5, 1, '#ffe9b0'); circ(g, 8, 7, 2.5, COL.yellow); },
  flags(g) { g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-17, -10); g.quadraticCurveTo(0, 0, 17, -10); g.stroke(); for (const [x, y, c] of [[-12, -7, COL.pink], [-4, -4, COL.yellow], [4, -4, COL.jade], [12, -7, '#59c3f0']]) poly(g, [[x - 4, y], [x + 4, y], [x, y + 13]], c); },
  fish(g) { rr(g, -16, -12, 32, 26, 4, '#59c3f0'); rr(g, -16, -12, 32, 5, 2, '#d6f1fb'); ell(g, -3, 2, 6, 4, '#ff8a2a'); poly(g, [[2, 2], [8, -2], [8, 6]], '#ff8a2a'); circ(g, -6, 1, 1, COL.ink); line(g, 11, 13, 10, 3, 2, COL.leaf); },
  clock(g) { rr(g, -8, -17, 16, 33, 3, '#6b3f22'); circ(g, 0, -8, 6, '#fff3d0'); line(g, 0, -8, 0, -12, 1.4, COL.ink); line(g, 0, -8, 3, -7, 1.4, COL.ink); rr(g, -5, 1, 10, 12, 1, '#3a2112'); circ(g, 0, 8, 3, COL.yellow); },
  neon(g) { rr(g, -17, -11, 34, 22, 5, '#231942'); g.shadowColor = '#ff5c9a'; g.shadowBlur = 8; heartAt(g, -7, -1, 6, '#ff5c9a'); heartAt(g, 7, -1, 6, '#59e0f0'); g.shadowBlur = 0; },
  gold(g) { ell(g, 0, 7, 12, 10, COL.yellow); circ(g, 0, -5, 9, '#ffd95e'); poly(g, [[-9, -7], [-8, -16], [-2, -12]], COL.yellow); poly(g, [[9, -7], [8, -16], [2, -12]], COL.yellow); line(g, 10, 4, 14, -8, 5, COL.yellow); circ(g, -3, -5, 1.3, COL.ink); circ(g, 3, -5, 1.3, COL.ink); rr(g, -7, 2, 14, 3, 1, '#e2323c'); circ(g, 0, 9, 4, '#fff3c4'); },
  oyen(g) { ICON.cat(g); }, ayam(g) { ell(g, 1, 4, 12, 10, '#fff'); circ(g, -7, -5, 7, '#fff'); poly(g, [[-13, -5], [-19, -3], [-13, -1]], '#f59a23'); circ(g, -9, -6, 1.5, COL.ink); for (const x of [-9, -6, -3]) circ(g, x, -12, 2.6, '#e2323c'); poly(g, [[10, 2], [18, -8], [15, 7]], '#e6edf3'); line(g, -1, 13, -1, 17, 2, '#f59a23'); line(g, 5, 13, 5, 17, 2, '#f59a23'); },
  monyet(g) { for (const s of [-1, 1]) { circ(g, s * 13, 0, 5, '#8a5a35'); circ(g, s * 13, 0, 2.5, '#f2cfa0'); } circ(g, 0, 0, 13, '#8a5a35'); ell(g, 0, 4, 9, 7.5, '#f2cfa0'); ell(g, -4, -3, 4, 5, '#f2cfa0'); ell(g, 4, -3, 4, 5, '#f2cfa0'); circ(g, -4, -2, 1.7, COL.ink); circ(g, 4, -2, 1.7, COL.ink); ring(g, 0, 4, 4, 1.6, COL.ink, .3, 2.8); },
  penguin(g) { ell(g, 0, 0, 12, 16, '#2b3150'); ell(g, 0, 4, 8, 11, '#fff'); ell(g, -12, 3, 3, 8, '#2b3150', .3); ell(g, 12, 3, 3, 8, '#2b3150', -.3); circ(g, -4, -6, 1.8, '#fff'); circ(g, 4, -6, 1.8, '#fff'); circ(g, -4, -6, 1.1, COL.ink); circ(g, 4, -6, 1.1, COL.ink); poly(g, [[-3, -3], [3, -3], [0, 2]], '#f59a23'); ell(g, -5, 16, 4, 2, '#f59a23'); ell(g, 5, 16, 4, 2, '#f59a23'); },
  tapir(g) { ell(g, 3, 1, 13, 9, '#fff'); ell(g, -8, 0, 8, 8, '#2f3245'); ell(g, -15, 4, 3.5, 6, '#2f3245', .5); circ(g, -10, -2, 1.4, '#fff'); ell(g, -6, -8, 3, 3.5, '#2f3245'); for (const x of [-7, -2, 7, 12]) rr(g, x - 2, 6, 4.5, 10, 1.500, '#2f3245'); },
  naga(g) { poly(g, [[4, 2], [17, -13], [14, 5]], '#f59a23'); ell(g, 3, 7, 11, 8, '#36a269'); circ(g, -5, -4, 10, '#4fc283'); poly(g, [[-9, -12], [-7, -18], [-4, -13]], COL.yellow); poly(g, [[-2, -13], [2, -18], [3, -11]], COL.yellow); circ(g, -8, -5, 2, COL.ink); circ(g, 0, -5, 2, COL.ink); ell(g, -5, 1, 5, 2.5, '#a9f0c8'); },
  bkopi(g) { g.scale(1.05, 1.05); FOOD.wkopi(g); }, bais(g) { FOOD.ais(g); }, bapi(g) { flameAt(g, 1); starAt(g, 10, -10, 5, COL.yellow); }, bpan(g) { ICON.pan(g); starAt(g, 10, -11, 6, COL.yellow); }, bduit(g) { ell(g, 0, 2, 16, 12, COL.yellow); ell(g, 0, 1, 11, 7, '#fff3c4'); text(g, 'x2', 0, 6, 13, '#8a5a00'); }, bheart(g) { rr(g, -15, -10, 30, 21, 3, '#fff'); line(g, -14, -9, 0, 2, 1.8, '#d3a5b5'); line(g, 14, -9, 0, 2, 1.8, '#d3a5b5'); heartAt(g, 0, 1, 7, COL.pink); },
  lazy(g) { circ(g, -2, 3, 13, COL.yellow); line(g, -9, 1, -4, 1, 2, COL.ink); line(g, 1, 1, 6, 1, 2, COL.ink); ell(g, -1, 9, 3, 2.5, COL.ink); text(g, 'z', 10, -4, 13, '#2f7fd1'); text(g, 'z', 15, -11, 10, '#2f7fd1'); },
  drop(g) { drawPlate(g, []); }, share(g) { arrow(g, 0, 6, 0, -17, 5, '#2f7fd1'); g.strokeStyle = '#2f7fd1'; g.lineWidth = 4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-8, -3); g.lineTo(-13, -3); g.lineTo(-13, 14); g.lineTo(13, 14); g.lineTo(13, -3); g.lineTo(8, -3); g.stroke(); },
  next(g) { arrow(g, -14, 0, 15, 0, 6, '#2f7fd1'); }, vs(g) { poly(g, [[4, -18], [-10, 3], [-1, 3], [-5, 18], [11, -5], [2, -5]], COL.yellow); },
  sound(g) { poly(g, [[-15, -5], [-8, -5], [1, -13], [1, 13], [-8, 5], [-15, 5]], '#8b91ad'); ring(g, 2, 0, 7, 3, '#8b91ad', -.8, .8); ring(g, 2, 0, 13, 3, '#8b91ad', -.8, .8); },
  pantai(g) { circ(g, 6, -6, 8, COL.yellow); for (const [y, f] of [[3, '#59c3f0'], [10, '#2f7fd1']]) { g.fillStyle = f; g.beginPath(); g.moveTo(-17, y); for (let i = 0; i < 3; i++) g.quadraticCurveTo(-17 + i * 11.4 + 5.7, y - 11, -17 + (i + 1) * 11.4, y); g.lineTo(17, y + 6); g.lineTo(-17, y + 6); g.fill(); } },
  feri(g) { rr(g, -9, -8, 18, 9, 2, '#fff'); rr(g, -3, -15, 6, 8, 1, '#e2323c'); for (const x of [-5, 0, 5]) circ(g, x, -3, 1.6, '#2f5fa8'); poly(g, [[-17, 1], [17, 1], [11, 12], [-11, 12]], '#f0a02c'); line(g, -14, 15, 14, 15, 3, '#59c3f0'); },
  belt(g) { rr(g, -16, -9, 32, 18, 5, '#515a72'); for (const x of [-9, 0, 9]) { line(g, x - 2, -4, x + 2, 0, 3, '#fff'); line(g, x + 2, 0, x - 2, 4, 3, '#fff'); } },
  kl(g) { for (const x of [-7, 7]) { poly(g, [[x - 5, 15], [x - 4, -5], [x, -17], [x + 4, -5], [x + 5, 15]], '#c9c2ee'); line(g, x, -3, x, 11, 1.6, '#6d61a8'); } line(g, -5, 1, 5, 1, 3, '#c9c2ee'); },
  back(g) { arrow(g, 14, 0, -15, 0, 6, '#2f7fd1'); },
  shirt(g) { poly(g, [[-8, -13], [8, -13], [17, -5], [11, 2], [9, 0], [9, 14], [-9, 14], [-9, 0], [-11, 2], [-17, -5]], '#59c3f0'); ell(g, 0, -13, 5, 3.500, '#fff8f0'); },
  hair(g) { circ(g, 0, 3, 11, '#f6d2b0'); g.fillStyle = '#4a2f22'; g.beginPath(); g.arc(0, 1, 13.5, Math.PI * .92, Math.PI * 2.08); g.quadraticCurveTo(2, -6, -13, 5); g.fill(); },
  skin(g) { circ(g, 0, 0, 14, '#8a5534'); g.fillStyle = '#f6d2b0'; g.beginPath(); g.arc(0, 0, 14, Math.PI / 2, Math.PI * 1.5); g.fill(); },
  hat(g) { drawHat(g, 'chef', 11); }, two(g) { ICON.trophy(g); }
};
const iconSpr = (id, z) => spr('ic' + id, 40, 40, ICON[id], z, 1.3);
const hatSpr = (id, z) => spr('hat' + id, 60, 60, g => { g.translate(0, 48); paintPerson(g, { hair: 0, skin: 1, shirt: 9, shirtCol: '#7cc9ae', hat: id }, 0, 0, false, ''); }, z, 1.3);

const REGS = [
  { name: 'Mak Cik Ros', L: { hair: 2, skin: 1, shirt: 9, shirtCol: '#8b3fa0', scarf: '#d7a8ea' }, s: ['“I ran a stall on this very spot in 1987. The ghost was ruder then.”', '“My husband used to throw me the eggs. He never once missed. I never told him I was impressed.”', '“I kept his old spatula for thirty years. Tonight I am leaving it on your counter. Use it well.”'] },
  { name: 'Abang Din', L: { hair: 0, skin: 2, shirt: 9, shirtCol: '#2d8f5a' }, s: ['“I deliver food all day. Yours is the only one I open before it arrives. Tell nobody.”', '“I am saving up to propose. The ring is hidden in my rice cooker.”', '“They said yes! They also cooked the rice first. The ring is fine. Slightly fragrant.”'] },
  { name: 'Uncle Lim', L: { hair: 0, skin: 0, shirt: 9, shirtCol: '#e0e4ea', hairCol: '#c9c9d2' }, s: ['“My doctor says no more fried food. So I changed doctor.”', '“I play chess in the park with a man called Raju. Forty years. He cheats. I let him.”', '“Raju moved away. He sent a postcard with one chess move on it. I have been smiling for a week.”'] },
  { name: 'Kak Yati', L: { hair: 1, skin: 1, shirt: 9, shirtCol: '#e8743b' }, s: ['“Night shift nurse. This is breakfast. Do not judge me.”', '“A patient asked for your nasi. I said it is against the rules. Then I put it in my bag.”', '“He went home today. He says he will marry whoever makes the sambal. I said there is a queue.”'] },
  { name: 'Little Mei', L: { hair: 3, skin: 0, shirt: 9, shirtCol: '#ffd23f' }, s: ['“I have RM2 and a very nice leaf. What can I get?”', '“Teacher asked what I want to be. I said the person who throws the chicken.”', '“I drew you both. You are the tall one. You are the other tall one. There is also a dinosaur.”'] },
  { name: 'Mr Raju', L: { hair: 4, skin: 3, shirt: 9, shirtCol: '#5b8def', hairCol: '#8d8d99' }, s: ['“Retired train driver. I have never been late to dinner.”', '“I had a chess partner once. Terrible player. Best friend I ever had.”', '“I heard a certain old man eats here on Tuesdays. Save me the seat beside him.”'] },
  { name: 'DJ Kucai', L: { hair: 4, skin: 1, shirt: 9, shirtCol: '#1f1b33', hairCol: '#2fc4b2' }, s: ['“I sampled your chopping board. It is on my new track. You owe me nothing.”', '“The song got nine plays. Eight were my mother. Who was the ninth?”', '“It was the ghost. The ghost has been leaving comments. Kind ones, actually.”'] },
  { name: 'The Quiet One', L: { hair: 1, skin: 0, shirt: 9, shirtCol: '#6d6a85', hairCol: '#15121f' }, s: ['They eat, nod once, and leave exact change folded into a paper crane.', 'Tonight there were two cranes, tied together with red thread.', '“You two argue about salt,” they say at last. “Then you taste from the same spoon. That is the whole recipe.”'] }
];

function scenery(g, id) {
  cityArt(g, id, 960, 540, 158, 1);
  g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1.5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(i * 160, 38); g.quadraticCurveTo(i * 160 + 80, 62, i * 160 + 160, 38); g.stroke(); for (let k = 1; k < 5; k++) { const t = k / 5; circ(g, (i + t) * 160, 40 + 4 * t * (1 - t) * 12, 3.2, ['#ffd873', '#ff9db8', '#9ff0d4'][(i + k) % 3]); } }
}
function counterTile(g, x, y, S, front) { rr(g, x, y, T, T, 5, S.side); rr(g, x, y, T, T - (front ? 9 : 4), 5, S.top); g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(x + 5, y + 3, T - 10, 3); }
function paintBoard(G) {
  const c = canvasOf(960, 540), g = pen(c), S = SCENE[G.c.city]; scenery(g, G.c.city);
  g.save(); g.translate(OX, OY); rr(g, -8, -4, COLS * T + 16, ROWS * T + 14, 10, 'rgba(0,0,0,.35)');
  for (const row of G.grid) for (const t of row) {
    const x = t.x * T, y = t.y * T, m = x + T / 2, n = y + T / 2; g.fillStyle = (t.x + t.y) % 2 ? S.a : S.b;
    if (t.k === 'floor' || t.k === 'belt') { g.fillRect(x, y, T + .7, T + .7); if (['kampung', 'kl', 'ais'].includes(G.loc.id)) { g.fillStyle = 'rgba(255,255,255,.2)'; poly(g, [[m, n - 7], [m + 7, n], [m, n + 7], [m - 7, n]], 'rgba(255,255,255,.22)'); } continue; }
    if (t.k === 'water') { g.fillStyle = (t.x + t.y) % 2 ? '#dcc083' : '#d5b877'; g.fillRect(x, y, T + .7, T + .7); continue; }
    const below = G.grid[t.y + 1] && G.grid[t.y + 1][t.x]; counterTile(g, x, y, S, !below || walkable(G, below));
    if (t.k === 'serve') { rr(g, x, y + 8, T, 26, 0, '#fff8f0'); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? COL.pink : '#fff8f0'; g.fillRect(x + i * 13, y + 8, 13, 26); } g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(x, y + 31, T, 3); }
    if (t.k === 'stove') { rr(g, x + 4, y + 3, 44, 40, 6, '#2f3245'); circ(g, m, y + 23, 17, '#171927'); g.strokeStyle = '#ff8a2a'; g.lineWidth = 3; g.setLineDash([4, 5]); g.beginPath(); g.arc(m, y + 23, 15, 0, TAU); g.stroke(); g.setLineDash([]); circ(g, m, y + 22, 13, '#4b4f66'); line(g, m + 11, y + 32, m + 20, y + 40, 5, '#8a5a35'); }
    if (t.k === 'board') { rr(g, x + 5, y + 7, 42, 32, 5, '#e8bd7c'); rr(g, x + 5, y + 34, 42, 5, 3, '#b98645'); poly(g, [[x + 36, y + 10], [x + 43, y + 10], [x + 43, y + 26], [x + 38, y + 26]], '#e6edf3'); rr(g, x + 37, y + 26, 6, 11, 2, '#3a2a3f'); }
    if (t.k === 'tarik') { rr(g, x + 4, y + 5, 44, 36, 8, '#dbe6ee'); rr(g, x + 7, y + 8, 38, 30, 6, '#a9bccb'); circ(g, x + 40, y + 13, 5, '#f4f8fb'); circ(g, x + 40, y + 13, 3, '#8a3f14'); }
    if (t.k === 'plates') { for (let i = 0; i < 4; i++) { ell(g, m, y + 32 - i * 5, 19, 11, '#9fb0c2'); ell(g, m, y + 30 - i * 5, 19, 11, '#fff'); } ell(g, m, y + 15, 12, 6.5, '#4fa85a'); }
    if (t.k === 'boxes') { for (let i = 0; i < 3; i++) { rr(g, m - 19, y + 30 - i * 9, 38, 11, 2, '#a56a30'); rr(g, m - 19, y + 28 - i * 9, 38, 10, 2, '#d99b58'); } rr(g, m - 19, y + 4, 38, 9, 2, '#e8b679'); rr(g, m - 4, y + 4, 8, 9, 0, '#fff3dc'); }
    if (t.k === 'ice') { rr(g, x + 4, y + 4, 44, 40, 6, '#1f6fb8'); rr(g, x + 8, y + 8, 36, 27, 4, '#c9efff'); put2(g, itemSpr({ t: 'icebox' }), m, y + 21); }
    if (t.k === 'trash') { rr(g, x + 10, y + 8, 32, 36, 5, '#4d5a5e'); ell(g, m, y + 12, 17, 9, '#6e7f84'); ell(g, m, y + 12, 12, 6, '#20282b'); }
    if (t.k === 'crate') { rr(g, x + 4, y + 2, 44, 42, 4, '#7d4c25'); rr(g, x + 7, y + 5, 38, 36, 3, '#c9935a'); g.fillStyle = 'rgba(80,40,10,.25)'; g.fillRect(x + 7, y + 16, 38, 2); g.fillRect(x + 7, y + 28, 38, 2); put2(g, itemSpr({ t: t.ing }), m, y + 23, 1); }
  }
  g.restore(); const D = save.decor, has = id => D.includes(id), at = (id, x, y, z) => put2(g, iconSpr(id, z), x, y, z);
  if (has('lantern')) for (const x of [118, 322, 638, 842]) at('lantern', x, 58, .85); if (has('flags')) for (let x = 60; x < 960; x += 120) at('flags', x, 166, 1.1);
  if (has('neon')) at('neon', 34, 96, 1.5); if (has('plant')) at('plant', 64, OY + 12, 1.2); if (has('radio')) at('radio', 896, OY + 14, 1.05); if (has('fish')) at('fish', 64, OY + 334, 1.1); if (has('clock')) at('clock', 896, OY + 328, 1.2); if (has('gold')) at('gold', 480, OY + 12, 1.1);
  return c;
}
const beltSpr = t => spr('belt' + t.bx + t.by, T * 2, T * 2, g => { g.rotate(Math.atan2(t.by, t.bx)); g.fillStyle = '#515a72'; g.fillRect(-T, -T, T * 2, T * 2); for (let i = -2; i < 2; i++) { g.strokeStyle = '#8c98b5'; g.lineWidth = 5; g.beginPath(); g.moveTo(i * 26 + 8, -11); g.lineTo(i * 26 + 18, 0); g.lineTo(i * 26 + 8, 11); g.stroke(); } });
const bubble = (id, vip, box, cold) => spr('bub' + id + vip + (box || '') + (cold ? 'c' : ''), 136, 60, g => {
  const bg = vip ? '#ffdf80' : box ? RIDERS[box - 1].col : cold ? '#a9e2fb' : '#fff';
  rr(g, -66, -29, 132, 54, 10, 'rgba(0,0,0,.25)'); poly(g, [[-8, 20], [8, 20], [0, 30]], bg); rr(g, -66, -30, 132, 52, 10, bg); rr(g, -14, -25, 76, 34, 7, vip ? '#e6b94a' : box ? '#fff3dc' : cold ? '#effbff' : '#c3d3e6'); put2(g, dishSpr(id, 1, !!box, cold), -40, -6);
  const c = RBY[id].drink ? [RAW_OF[RBY[id].c[0]], ...cold ? ['icebox'] : []] : RBY[id].c, w = c.length > 3 ? 18 : 24; c.forEach((k, i) => put2(g, itemSpr({ t: k }, .66), 24 + (i - (c.length - 1) / 2) * w, -8, .66));
});
const bagSpr = n => spr('bag' + n, 40, 44, g => { const b = RIDERS[n - 1]; rr(g, -15, -13, 30, 28, 4, b.col); rr(g, -15, -13, 30, 8, 4, 'rgba(0,0,0,.18)'); circ(g, 0, 4, 8, '#fff'); text(g, b.n[0], 0, 9, 13, b.col); }, 1, 1.3);
const ghostSpr = () => spr('ghost', 60, 64, g => { g.globalAlpha = .88; g.fillStyle = '#f3f0ff'; g.beginPath(); g.arc(0, -8, 18, Math.PI, 0); g.lineTo(18, 20); for (let i = 0; i < 4; i++) g.quadraticCurveTo(18 - i * 9 - 4.5, i % 2 ? 14 : 28, 18 - (i + 1) * 9, 20); g.fill(); circ(g, -6, -8, 3, COL.ink); circ(g, 6, -8, 3, COL.ink); ell(g, 0, 1, 3, 4, COL.ink); circ(g, -11, -2, 3, 'rgba(238,79,123,.4)'); circ(g, 11, -2, 3, 'rgba(238,79,123,.4)'); }, 1, 1.3);
const catSpr = f => spr('cat' + f, 56, 44, g => { if (f) g.scale(-1, 1); g.strokeStyle = '#e88a2d'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-13, 6); g.quadraticCurveTo(-26, 0, -20, -13); g.stroke(); ell(g, -2, 7, 15, 9, '#f29c3d'); for (const x of [-11, -4, 5, 10]) rr(g, x, 12, 5, 8, 2, '#e88a2d'); poly(g, [[5, -4], [7, -16], [13, -8]], '#e88a2d'); poly(g, [[14, -8], [21, -16], [22, -3]], '#e88a2d'); circ(g, 13, -1, 10, '#f7ad55'); circ(g, 10, -2, 1.7, COL.ink); circ(g, 17, -2, 1.7, COL.ink); circ(g, 14, 2, 1.3, COL.pink); }, 1, 1.3);
const lightSpr = () => spr('light', 260, 260, g => { const h = g.createRadialGradient(0, 0, 30, 0, 0, 130); h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = h; g.fillRect(-130, -130, 260, 260); });

let boardCv = null, boardKey = '', darkCv = null, backKey = '', hudCv = null, hudKey = '';
// The still picture sits on its own canvas underneath and is only copied when it changes.
function setBack(key, c) { if (key === backKey) return; backKey = key; const b = document.getElementById('bg'); b.getContext('2d').drawImage(c, 0, 0, b.width, b.height); }
// Call after RES changes: every stored picture has to be painted again.
function dropPictures() { for (const k in cache) delete cache[k]; boardKey = backKey = hudKey = ''; hudCv = null; }
const label = (s, col, outline) => { const k = 'lb' + s + col + outline; if (cache[k + '@1']) return cache[k + '@1']; const f = (outline ? '700 14px ' : '600 13px ') + FONT, m = canvasOf(1, 1).getContext('2d'); m.font = f; const w = Math.ceil(m.measureText(s).width) + 14;
  return spr(k, w, 20, g => { if (outline) { g.font = f; g.textAlign = 'center'; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = COL.ink; g.strokeText(s, 0, 5); text(g, s, 0, 5, 14, '#fff'); } else { rr(g, -w / 2, -10, w, 19, 9, col); text(g, s, 0, 4, 13, '#fff', 'center', 600); } }); };
function bar(g, x, y, w, f, c) { rr(g, x - w / 2, y, w, 7, 3.5, 'rgba(35,25,66,.75)'); if (f > 0) rr(g, x - w / 2 + 1, y + 1, Math.max(5, (w - 2) * Math.min(1, f)), 5, 2.5, c); }
function paintHud(g, G, left) {
  g.fillStyle = COL.ink; g.fillRect(0, 0, 960, 37); const ic = (id, x) => put2(g, iconSpr(id, .65), x, 18, .65);
  ic('coin', 22); text(g, G.money, 40, 25, 21, COL.yellow, 'left'); ic('smile', 132); text(g, G.served, 150, 25, 20, '#fff', 'left'); ic('sad', 206); text(g, G.lost, 224, 25, 20, '#fff', 'left');
  rr(g, 330, 11, 300, 14, 7, '#463a70'); rr(g, 330, 11, Math.max(14, 300 * left / NIGHT_LEN), 14, 7, left < 20 ? COL.pink : COL.jade);
  if (G.c.rival) { const r = rivalScore(G), up = G.served > r, L = RIVALS[chapterOf(G.c.night)].L; if (G.combo) { ic('heart', 660); text(g, 'x' + (1 + Math.min(20, G.combo) * .1).toFixed(1), 678, 25, 18, '#ff9db8', 'left'); } rr(g, 772, 4, 178, 30, 15, up ? '#2f8a4c' : '#a3214a'); ic('smile', 792); text(g, G.served, 812, 26, 21, '#fff', 'left'); ic('vs', 860); text(g, r, 904, 26, 21, '#fff', 'right'); g.save(); g.beginPath(); g.arc(929, 19, 15, 0, TAU); g.clip(); circ(g, 929, 19, 15, '#fff'); if (L.k) put2(g, iconSpr(L.k, .8), 929, 20, .8); else { g.translate(929, 48); g.scale(.75, .75); paintPerson(g, L, 0, 0, false, up ? 'sad' : ''); } g.restore(); return; }
  if (G.combo) { ic('heart', 884); text(g, 'x' + (1 + Math.min(20, G.combo) * .1).toFixed(1), 946, 26, 22, '#ff9db8', 'right'); } else if (!G.c.daily) text(g, 'Level ' + G.c.night, 946, 25, 18, '#b9aee0', 'right');
}
function drawGame(g, G, V) {
  const key = G.c.seed + G.loc.id + G.c.people + G.c.city + G.version + G.c.stoves + G.c.box + G.c.ice + save.decor; if (key !== boardKey) { boardCv = paintBoard(G); boardKey = key; }
  setBack(key, boardCv); g.clearRect(0, 0, 960, 540); const now = V.now;
  for (const u of G.cust) {
    const wait = u.state !== 'out', look = u.reg != null ? REGS[u.reg].L : u.L || (u.L = u.box ? { ...randLook(u.look), hat: RIDERS[u.box - 1].n, shirtCol: RIDERS[u.box - 1].col } : randLook(u.look)), f = u.pat / u.max;
    const mv = u.state !== 'wait', face = u.state === 'out' ? (u.vx > 0 ? 2 : 3) : u.state === 'in' ? (u.sx > u.x ? 2 : 3) : 0;
    put2(g, personSpr(look, face, mv ? 1 + Math.floor(now * 8) % 2 : 0, false, u.state === 'out' ? (u.happy ? '' : 'sad') : f < .3 ? 'sad' : ''), u.x, 130 + (f < .25 && u.state === 'wait' ? Math.sin(now * 40) * 1.5 : 0));
    if (u.state === 'wait') { if (u.box) put2(g, bagSpr(u.box), u.x + 32, 122); put2(g, bubble(u.dish, u.vip, u.box, u.cold), u.x, 72); bar(g, u.x, 85, 116, f, f > .5 ? '#3fae5a' : f > .25 ? '#f59a23' : '#e2323c'); }
  }
  slice(g, boardCv, OY - 4, T + 4);
  for (const u of G.cust) if (u.reg != null && u.state === 'wait') put2(g, iconSpr('heart', .5), u.x + 19, 104, .5);
  g.save(); g.translate(snap(OX), snap(OY));
  if (G.loc.id === 'feri' || G.loc.id === 'sushi') for (const row of G.grid) for (const t of row) if (t.k === 'belt') { const o = V.belt % 26, s = beltSpr(t); g.drawImage(s, (26 - t.bx * o) * s.k, (26 - t.by * o) * s.k, T * s.k, T * s.k, t.x * T, t.y * T, T + .7, T + .7); }
  if (G.loc.id === 'pantai') { const ph = G.t % 28, h = ph > 14 && ph <= 17 ? (ph - 14) / 3 * .45 : ph > 17 ? 1 : 0; if (h) { g.globalAlpha = h; g.fillStyle = '#1b8fb5'; g.fillRect(6 * T, T, 5 * T, 5 * T); g.globalAlpha = Math.min(1, h + .1); for (let i = 0; i < 10; i++) { const y = T + 14 + i * 25, x = 6 * T + ((i * 67 + now * 26) % 210); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x, y, 34, 3); } g.globalAlpha = 1; } }
  if (hasEv(G, 'rain')) { g.fillStyle = 'rgba(120,180,220,.35)'; for (const [x, y] of [[190, 130], [430, 260], [640, 110], [720, 270], [300, 280]]) { g.beginPath(); g.ellipse(x, y, 34, 12, 0, 0, TAU); g.fill(); } }
  for (const row of G.grid) for (const t of row) if (t.item && !walkable(G, t)) {
    const x = (t.x + .5) * T, y = t.y * T + 22; put2(g, itemSpr(t.item), x, y + (t.k === 'stove' && !t.done ? Math.sin(now * 22) : 0));
    if (t.k === 'stove') {
      if (!t.done) bar(g, x, y + 20, 42, t.prog / ING[t.item.t].time, '#ffc233');
      else if (t.item.t !== 'burnt') { const b = G.c.perk === 'noburn' ? 0 : t.prog / (11 * G.c.burn); if (b < .5 || Math.floor(now * 7) % 2) { circ(g, x + 17, y - 14, 9, b > .5 ? '#e2323c' : '#3fae5a'); text(g, b > .5 ? '!' : '✓', x + 17, y - 9, 14, '#fff'); } }
      else { circ(g, x, y - 16 - (now * 20 % 12), 5, 'rgba(60,60,70,.5)'); circ(g, x + 6, y - 12 - (now * 26 % 14), 4, 'rgba(60,60,70,.4)'); }
    } else if ((t.k === 'board' || t.k === 'tarik') && !t.done) bar(g, x, y + 20, 42, t.prog / tapsNeeded(G, t), '#59c3f0');
  }
  for (const f of G.floor) { if (f.t > 10 && Math.floor(now * 8) % 2) continue; ell(g, f.x, f.y + 11, 14, 5, 'rgba(0,0,0,.2)'); put2(g, itemSpr(f.it), f.x, f.y); }
  if (V.playing) for (let i = 0; i < G.p.length; i++) { if (G.solo && i !== G.sel) continue; const p = G.p[i], tg = findTarget(G, i), t = tg.tile; if (t) { g.strokeStyle = V.cols[i]; g.lineWidth = 3; g.beginPath(); g.roundRect(t.x * T + 2, t.y * T + 2, T - 4, T - 4, 6); g.stroke(); } }
  const drawCook = i => {
    const p = G.p[i], face = faceOf(p), wob = p.shake > 0 ? Math.sin(now * 60) * 3 : 0, x = p.x + wob, y = p.y + 14, step = p.moving ? 1 + Math.floor(p.walk * 9) % 2 : 0;
    ell(g, x, y, 15, 6, 'rgba(0,0,0,.25)'); g.strokeStyle = V.cols[i]; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y, 17, 7, 0, 0, TAU); g.stroke();
    const held = () => p.hold && put2(g, itemSpr(p.hold), x + p.fx * 15, y - 17 + (face === 1 ? -8 : 2));
    if (face === 1) held(); put2(g, personSpr(V.looks[i], face, step, true, p.stun > 0 ? 'sad' : ''), x, y - 38 + (step ? -1.5 : 0)); if (face !== 1) held();
    if (p.stun > 0) for (let k = 0; k < 3; k++) circ(g, x + Math.cos(now * 6 + k * 2.1) * 16, y - 56 + Math.sin(now * 6 + k * 2.1) * 5, 3, COL.yellow);
  };
  if (save.pet) {
    const b = V.pet || (V.pet = { x: 440, y: 180 }), q = G.p[save.pet === 'oyen' ? 1 : 0], tx = q.x - 34, ty = q.y + 10, d = Math.hypot(tx - b.x, ty - b.y), m = d > 26 && V.playing;
    if (m) { const v = Math.min(3, d * .04); b.x += (tx - b.x) / d * v; b.y += (ty - b.y) / d * v; } ell(g, b.x, b.y + 13, 11, 4, 'rgba(0,0,0,.2)'); put2(g, iconSpr(save.pet, .8), b.x, b.y - (m ? Math.abs(Math.sin(now * 11)) * 5 : 0), .8);
  }
  for (const i of G.p.map((_, i) => i).sort((a, b) => G.p[a].y - G.p[b].y || a - b)) drawCook(i);
  if (V.playing && V.mouse >= 0 && mouse.x != null) { const o = mouse.order, m = o && o.tile ? { x: (o.tile.x + .5) * T, y: (o.tile.y + .5) * T } : o && o.floor || mouse; ring(g, m.x, m.y, o ? 13 : 9, 3.5, '#fff'); ring(g, m.x, m.y, o ? 13 : 9, 2, V.cols[cookOf(G, V.mouse)]); }
  for (const f of G.fly) { const k = f.t / f.life, h = Math.sin(k * Math.PI) * 34; ell(g, f.x, f.y + 12, 10, 4, 'rgba(0,0,0,.22)'); g.save(); g.translate(f.x, f.y - h); g.rotate(f.it.t === 'plate' ? 0 : k * 6); { const c = itemSpr(f.it), w = c.width / c.k, q = c.height / c.k; g.drawImage(c, -w / 2, -q / 2, w, q); } g.restore(); }
  if (G.cat) { const c = G.cat; put2(g, catSpr((c.vx || 1) < 0 ? 1 : 0), c.x, c.y + (Math.floor(now * 9) % 2 ? -2 : 0)); if (c.it) put2(g, itemSpr(c.it), c.x + (c.vx > 0 ? 22 : -22), c.y + 3, .65); }
  g.restore();
  if (G.dark) {
    if (!darkCv) darkCv = canvasOf(480, 270, 1); const d = darkCv.getContext('2d'), L = lightSpr(); d.globalCompositeOperation = 'copy'; d.fillStyle = 'rgba(14,8,44,.94)'; d.fillRect(0, 0, 480, 270); d.globalCompositeOperation = 'destination-out';
    const lit = (x, y, r) => d.drawImage(L, (x + OX - r) / 2, (y + OY - r) / 2, r, r); for (const p of G.p) lit(p.x, p.y, 125); for (const row of G.grid) for (const t of row) if (t.k === 'stove') lit((t.x + .5) * T, (t.y + .5) * T, 52); d.fillRect(0, 0, 480, 70); g.drawImage(darkCv, 0, 0, 960, 540);
  }
  if (G.ghost) { const k = G.ghost; g.globalAlpha = k.out ? Math.max(0, 1 - k.out) : 1; put2(g, ghostSpr(), k.x + OX, k.y + OY - 16 + Math.sin(now * 3) * 5); g.globalAlpha = 1; }
  if (hasEv(G, 'rain')) { g.strokeStyle = 'rgba(190,220,255,.4)'; g.lineWidth = 1.5; g.beginPath(); for (let i = 0; i < 36; i++) { const x = (i * 137 + now * -160) % 1000, y = (i * 91 + now * 620) % 560, xx = x < 0 ? x + 1000 : x; g.moveTo(xx, y); g.lineTo(xx - 5, y + 15); } g.stroke(); }
  if (V.playing) for (let i = 0; i < G.p.length; i++) {
    if (G.solo && i !== G.sel) continue; const p = G.p[i], x = p.x + OX, y = p.y + OY, nm = V.names[whoOf(G, i)]; if (G.solo) { const v = y - 62 - (V.looks[i].hat !== 'none' ? 12 : 0) + Math.sin(now * 5) * 3; poly(g, [[x - 11, v - 12], [x + 11, v - 12], [x, v + 3]], '#fff'); poly(g, [[x - 7, v - 10], [x + 7, v - 10], [x, v]], V.cols[i]); } else put2(g, label(nm, '', true), Math.round(x), Math.round(y - 58 - (V.looks[i].hat !== 'none' ? 12 : 0)));
    const h = V.hints && hint(G, i); if (h) { const tap = h === 'tap' || h === 'pull', by = y - 34 - (tap ? Math.abs(Math.sin(now * 9)) * 6 : 0), bx = x < 900 ? x + 36 : x - 36; circ(g, bx, by, 17, '#fff'); ring(g, bx, by, 17, 3, V.cols[i]); put2(g, iconSpr(h, .72), bx, by, .72); }
  }
  for (const o of V.pops) { g.globalAlpha = Math.min(1, o.life * 2); if (o.icon) put2(g, iconSpr(o.icon, 1), o.x, o.y); else if (o.heart) { circ(g, o.x - 4, o.y, 5, COL.pink); circ(g, o.x + 4, o.y, 5, COL.pink); poly(g, [[o.x - 8.5, o.y + 2], [o.x + 8.5, o.y + 2], [o.x, o.y + 12]], COL.pink); } else { g.lineWidth = 4; g.strokeStyle = COL.ink; g.lineJoin = 'round'; g.font = '700 ' + (o.size || 17) + 'px ' + FONT; g.textAlign = 'center'; g.strokeText(o.txt, o.x, o.y); text(g, o.txt, o.x, o.y, o.size || 17, o.col || '#fff'); } g.globalAlpha = 1; }
  const left = Math.max(0, NIGHT_LEN - G.t), hk = [G.money, G.served, G.lost, Math.ceil(left), G.combo, G.c.night, G.c.daily].join();
  if (hk !== hudKey || !hudCv) { hudKey = hk; hudCv = hudCv || canvasOf(960, 36); paintHud(pen(hudCv), G, left); }
  g.drawImage(hudCv, 0, 0, hudCv.width / RES, hudCv.height / RES);
  if (G.wind) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < 12; i++) { const x = ((i * 173 + now * G.wind * 9) % 1000 + 1000) % 1000, y = 170 + i * 29; g.moveTo(x, y); g.lineTo(x + G.wind * .7, y); } g.stroke(); }
  if (G.warn) { g.font = '700 22px ' + FONT; const w = g.measureText(G.warn).width + 34; rr(g, 480 - w / 2, 212, w, 36, 18, COL.pink); text(g, G.warn, 480, 238, 22, '#fff'); }
}
