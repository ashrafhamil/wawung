// ---- Achievements after a level, and the picture to share ----
const SITE = 'ashrafhamil.github.io/wawung', PW = 1080, PH = 1350;
// feat: what the end screen and the picture show. { night, city, daily, stars, served, total, money, cooks: [{ name, look, m, s }] }
let feat = null, posterAt = 0, posterFile = null, posterBack = null;
const makeFeat = (o, aw) => Object.assign({}, o, { cooks: aw.map((a, i) => ({ name: nameOf(i), look: { ...save.look[i] }, m: a.m, s: a.s })) });
// Checks what the first player's device reported.
function cleanAwards(l, pts) {
  return pts.map((p, i) => { const a = list(l)[i] || {}, m = list(a.m).filter(x => Array.isArray(x) && Object.hasOwn(MEDALS, x[0])).slice(0, 3).map(x => [x[0], int(x[1], 0, 1e6)]); return { m: m.length ? m : [['work', p]], s: [0, 1, 2].map(k => int(list(a.s)[k], -1e6, 1e6)) }; });
}
// Achievements stay with the people on this device, never with the others in a room.
function earn(cooks) {
  const s = isGuest() ? room.mine : save, own = room ? [room.me] : cooks.map((_, i) => i); s.medals = s.medals || {};
  for (const i of own) if (cooks[i]) for (const [id] of cooks[i].m) s.medals[id] = (s.medals[id] || 0) + 1; persist();
}
const medalPic = (id, h) => { const [k, v] = MEDALS[id].p.split(':'); return pic(k, v, h); };
const medalRow = (c, i, n, win) => { const [id, k] = c.m[0], d = MEDALS[id]; return `<div class="score c${i} ${win ? 'win' : ''}">${pic('p', i, n > 2 ? 56 : 84)}<div><small>${esc(c.name)}</small><strong>${d.n}</strong><span>${medalPic(id, 24)}${d.t(k)}</span></div><em>${c.s[0]}</em></div>`; };
const medalRows = top => `<div class="whos n${feat.cooks.length}">${feat.cooks.map((c, i) => medalRow(c, i, feat.cooks.length, top.includes(i))).join('')}</div>`;
const shareButton = () => `<button data-a="poster" class="shr">${icon('share', 24)}Share</button>`;

function showPoster(i, back) {
  if (back) posterBack = back; posterAt = i; posterFile = null; const many = feat.cooks.length > 1;
  show('poster', `<div class="panel wide"><div class="pos"><div class="view"></div><div class="side"><h2>${many ? 'Whose picture?' : 'Your picture'}</h2>${many ? feat.cooks.map((c, k) => `<button data-a="who:${k}" class="${k === i ? 'on' : ''}" aria-pressed="${k === i}">${esc(c.name)}</button>`).join('') : ''}<span class="gap"></span>
    <button class="main" data-main data-a="send" disabled>Share</button><button data-a="keep" disabled>Save picture</button><button data-back data-a="back">Back</button></div></div></div>`, {
    who: k => { showPoster(+k); refocus('who:' + k); }, send: (...x) => sendPoster(x[x.length - 1]), keep: () => keepPoster(), back: () => { posterFile = null; posterBack(); }
  });
  const c = paintPoster(feat, i); c.setAttribute('role', 'img'); c.setAttribute('aria-label', feat.cooks[i].name + ', ' + MEDALS[feat.cooks[i].m[0][0]].n); ui.querySelector('.view').append(c);
  // The file has to be ready before the tap, or phones refuse to open the share sheet.
  c.toBlob(b => { if (!b || screenName !== 'poster' || posterAt !== i || !c.isConnected) return; posterFile = new File([b], 'wawung.jpg', { type: 'image/jpeg' }); ui.querySelectorAll('.side [disabled]').forEach(n => { n.disabled = false; }); if (!canSend()) { const n = ui.querySelector('[data-a=send]'); n.textContent = 'Copy picture'; if (!window.ClipboardItem) n.remove(); } }, 'image/jpeg', .92);
}
const canSend = () => !!(posterFile && navigator.canShare && navigator.canShare({ files: [posterFile] }));
function sendPoster(b) {
  if (!posterFile) return; if (canSend()) { navigator.share({ files: [posterFile], title: 'Wawung', text: 'Jom main Wawung! https://' + SITE + '/' }).catch(e => { if (e.name !== 'AbortError') keepPoster(); }); return; }
  // Clipboards only take PNG.
  try { const png = new Promise(r => ui.querySelector('.view canvas').toBlob(r, 'image/png')); navigator.clipboard.write([new ClipboardItem({ 'image/png': png })]).then(() => { b.textContent = 'Copied'; }, keepPoster); } catch (e) { keepPoster(); }
}
function keepPoster() { if (!posterFile) return; const a = document.createElement('a'), u = URL.createObjectURL(posterFile); a.href = u; a.download = 'wawung.jpg'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }

// Largest size at which the words fit.
function fitText(g, s, x, y, size, max, f, align, edge) {
  g.font = '700 ' + size + 'px ' + FONT; const w = g.measureText(s).width; if (w > max) size = Math.floor(size * max / w); g.lineJoin = 'round';
  if (edge) { g.font = '700 ' + size + 'px ' + FONT; g.textAlign = align || 'center'; g.strokeStyle = COL.ink; g.lineWidth = edge; g.strokeText(s, x, y); } text(g, s, x, y, size, f, align);
}
function badge(g, id, x, y, r) {
  const [k, v] = MEDALS[id].p.split(':'), bad = MEDALS[id].bad; circ(g, x, y + r * .07, r * 1.08, COL.ink); circ(g, x, y, r, bad ? '#8b91ad' : '#e09a12'); circ(g, x, y, r * .86, bad ? '#d5dde8' : COL.yellow); circ(g, x, y, r * .7, '#fff8f0');
  g.save(); g.translate(x, y); g.scale(r / 27, r / 27); (k === 'f' ? FOOD : ICON)[v](g); g.restore();
}
function paintPoster(o, who) {
  const c = canvasOf(PW, PH, 1), g = pen(c), me = o.cooks[who], [id, n] = me.m[0], D = MEDALS[id], bad = D.bad, others = o.cooks.map((x, i) => [x, i]).filter(x => x[1] !== who), team = V.cols[who], mid = PW / 2;
  cityArt(g, o.city, PW, PH, 760, 3.4);
  // Light rays behind the cook
  const glowCol = bad ? '190,200,225' : '255,214,102'; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; poly(g, [[mid, 470], [mid + Math.cos(a - .08) * 1300, 470 + Math.sin(a - .08) * 1300], [mid + Math.cos(a + .08) * 1300, 470 + Math.sin(a + .08) * 1300]], `rgba(${glowCol},.16)`); }
  const h = g.createRadialGradient(mid, 470, 60, mid, 470, 470); h.addColorStop(0, `rgba(${glowCol},.75)`); h.addColorStop(1, `rgba(${glowCol},0)`); g.fillStyle = h; g.fillRect(0, 0, PW, PH);
  const top = g.createLinearGradient(0, 0, 0, 230); top.addColorStop(0, 'rgba(35,25,66,.85)'); top.addColorStop(1, 'rgba(35,25,66,0)'); g.fillStyle = top; g.fillRect(0, 0, PW, 230);
  // The cook
  g.save(); g.translate(mid - 450, 0); edged(g, 900, 1000, p => { p.translate(450, 440); p.scale(3.4, 3.4); bust(p, Object.assign({ apron: 1 }, me.look), id === 'lazy' ? 'cry' : bad ? 'shock' : id === 'work' ? 'smile' : 'happy'); }, 6, true); g.restore();
  // Name of the game, level and stars
  rr(g, 40, 40, 300, 96, 18, '#1d3f7a'); rr(g, 40, 36, 300, 94, 18, COL.blue); g.strokeStyle = '#fff8f0'; g.lineWidth = 4; g.beginPath(); g.roundRect(50, 46, 280, 74, 11); g.stroke(); text(g, 'Wawung', 190, 101, 52, COL.yellow);
  text(g, o.daily ? 'Daily' : 'Level ' + o.night, PW - 44, 84, 50, '#fff', 'right'); fitText(g, CITIES.find(x => x.id === o.city).name, PW - 44, 128, 34, 340, '#ffe9b0', 'right');
  for (let i = 0; i < 3; i++) starAt(g, PW - 200 + i * 68, 176, 30, i < o.stars ? COL.yellow : 'rgba(255,255,255,.35)');
  // Dark floor for the words
  const y0 = others.length ? 730 : 800, f = g.createLinearGradient(0, y0 - 90, 0, y0 + 90); f.addColorStop(0, 'rgba(35,25,66,0)'); f.addColorStop(1, 'rgba(35,25,66,.97)'); g.fillStyle = f; g.fillRect(0, y0 - 90, PW, 180); g.fillStyle = 'rgba(35,25,66,.97)'; g.fillRect(0, y0 + 89, PW, PH - y0);
  // Main achievement
  const R = bad ? ['#8b91ad', '#5f6685'] : [COL.yellow, '#b97d00']; poly(g, [[36, y0 + 34], [150, y0 + 34], [150, y0 + 176], [36, y0 + 176], [74, y0 + 105]], R[1]); poly(g, [[PW - 36, y0 + 34], [PW - 150, y0 + 34], [PW - 150, y0 + 176], [PW - 36, y0 + 176], [PW - 74, y0 + 105]], R[1]);
  rr(g, 96, y0 + 8, PW - 192, 148, 20, COL.ink); rr(g, 96, y0, PW - 192, 148, 20, R[0]); badge(g, id, 190, y0 + 72, 88); fitText(g, D.n, 618, y0 + 72, 72, 640, COL.ink); fitText(g, D.t(n), 618, y0 + 124, 40, 640, COL.ink);
  fitText(g, me.name, mid, y0 - 22, 76, 900, '#fff', 'center', 18);
  // The rest
  let y = y0 + 196; const more = me.m.slice(1), w = more.length > 1 ? 482 : 640;
  if (more.length) { more.forEach(([k, v], i) => { const x = more.length > 1 ? 44 + i * 510 : mid - 320; rr(g, x, y, w, 116, 18, '#3b2a68'); badge(g, k, x + 62, y + 56, 42); fitText(g, MEDALS[k].n, x + 120, y + 52, 36, w - 140, '#fff', 'left'); fitText(g, MEDALS[k].t(v), x + 120, y + 92, 28, w - 140, '#ffe08a', 'left'); }); y += 140; }
  [['Mata', me.s[0]], ['Serve', me.s[1]], ['Masak', me.s[2]]].forEach(([t, v], i) => { const x = mid + (i - 1) * 320; text(g, v, x, y + 58, 66, '#fff'); text(g, t, x, y + 94, 28, '#b9a7dc'); }); y += 124;
  if (others.length) { const cw = (PW - 88 - (others.length - 1) * 16) / others.length; others.forEach(([o2, i], k) => { const x = 44 + k * (cw + 16), d = MEDALS[o2.m[0][0]]; rr(g, x, y, cw, 104, 16, V.cols[i]); g.save(); g.beginPath(); g.rect(x, y - 30, 100, 134); g.clip(); g.translate(x + 54, y + 118); g.scale(1.9, 1.9); paintPerson(g, o2.look, 0, 0, true, ''); g.restore(); fitText(g, o2.name, x + 106, y + 44, 32, cw - 120, '#fff', 'left'); fitText(g, d.n, x + 106, y + 82, 28, cw - 120, '#fff', 'left'); }); }
  text(g, SITE, mid, PH - 26, 32, COL.yellow); g.fillStyle = team; g.fillRect(0, PH - 10, PW, 10); return c;
}

// Everything earned so far
function showMedals() {
  const m = save.medals, ids = Object.keys(MEDALS), got = ids.filter(id => m[id] > 0).length;
  show('medals', `<div class="panel wide"><header><h2>Achievements</h2><span class="tot">${icon('trophy', 28)}${got} / ${ids.length}</span><button class="main" data-main data-back data-a="back">Close</button></header><div class="grid five">${ids.map(id => `<div class="rec ${m[id] > 0 ? '' : 'off'}">${m[id] > 0 ? medalPic(id, 34) : icon('lock', 26)}<p><strong>${MEDALS[id].n}</strong>${m[id] > 0 ? '<br>x' + (+m[id]) : ''}</p></div>`).join('')}</div></div>`, { back: showTitle });
}
