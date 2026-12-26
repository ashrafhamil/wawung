// The story, told as manga pages. Black and white with real screentone; the last panel turns to colour.
const RIVALS = [
  { n: 'Pak Mat', L: { hair: 0, skin: 1, shirtCol: '#5b8a4a', hairCol: '#8d8d99', stache: 1 }, t: 'Kids. Sell more than me, then talk.' },
  { n: 'Ah Seng', L: { hair: 0, skin: 0, shirtCol: '#4a7fb0', specs: 1 }, t: 'Rain is my best customer. And yours?' },
  { n: 'Auntie Foong', L: { hair: 4, skin: 0, shirtCol: '#c65b3f', hairCol: '#5a3a44' }, t: 'My coffee wakes the dead. Yours?' },
  { n: 'Uncle Wok', L: { hair: 0, skin: 1, shirtCol: '#e8743b', hat: 'wok', stache: 1 }, t: 'No fire, no flavour. Show me!' },
  { n: 'MegaMakan', L: { hair: 0, skin: 0, shirtCol: '#2b2f45', specs: 1, hat: 'cap' }, t: 'Datuk Zak sends his regards.' },
  { n: 'Datuk Zak', L: { hair: 0, skin: 1, shirtCol: '#1f1b33', hairCol: '#8d8d99', specs: 1, suit: 1 }, t: 'I own 900 kitchens. You own a kettle.' },
  { n: 'Madam Tan', L: { hair: 3, skin: 0, shirtCol: '#d9553f', specs: 1 }, t: 'My queue starts at 5 a.m.' },
  { n: 'Khun Noi', L: { hair: 1, skin: 1, shirtCol: '#8a3fa0', hat: 'flower' }, t: 'How spicy? Yes.' },
  { n: 'Bang Jago', L: { hair: 4, skin: 2, shirtCol: '#c9472f', stache: 1 }, t: 'I cook on a moving truck. Keep up!' },
  { n: 'Master Kenji', L: { hair: 0, skin: 0, shirtCol: '#2f3c78', hairCol: '#e0e0ea', hat: 'hachi', stache: 1 }, t: 'Fifty years. One knife. Begin.' },
  { n: 'Chef Hana', L: { hair: 1, skin: 0, shirtCol: '#ff9db8', hairCol: '#5a2f44' }, t: 'I will smile while I win.' },
  { n: 'Usta Emre', L: { hair: 0, skin: 1, shirtCol: '#1f8a9b', stache: 1, hat: 'fez' }, t: 'First we drink tea. Then you lose.' },
  { n: 'Madame Nour', L: { hair: 2, skin: 2, shirtCol: '#b5772e', scarf: '#f0d08a' }, t: 'My recipe is older than your country.' },
  { n: 'Nonna Pia', L: { hair: 3, skin: 0, shirtCol: '#3f8f55', hairCol: '#dcdce4', specs: 1 }, t: 'You are too thin. Fight, then eat!' },
  { n: 'Chef Luc', L: { hair: 0, skin: 0, shirtCol: '#f4f4f4', hat: 'chef', stache: 1 }, t: 'Plastic stools? In MY street?' },
  { n: 'Sir Cod', L: { hair: 0, skin: 0, shirtCol: '#33518f', hairCol: '#c98d3b', specs: 1 }, t: 'Terribly sorry. You are going to lose.' },
  { n: 'Datuk Zak', L: { hair: 0, skin: 1, shirtCol: '#1f1b33', hairCol: '#8d8d99', specs: 1, suit: 1 }, t: 'Cook like she is watching.' },
  { n: 'Captain Penguin', L: { k: 'penguin' }, t: '...Honk.' },
  { n: 'Robot Z-4K', L: { k: 'robot' }, t: 'LOVE NOT FOUND. BEGIN COOKING.' },
  { n: 'Zak', L: { hair: 0, skin: 1, shirtCol: '#5b8a4a', hairCol: '#8d8d99' }, t: 'One last time. Like when I was small.' }
];
ICON.robot = g => { line(g, 0, -12, 0, -18, 2, '#8b91ad'); circ(g, 0, -18, 2.500, '#e2323c'); rr(g, -14, -12, 28, 23, 5, '#c9d6e2'); rr(g, -10, -7, 20, 9, 3, '#231942'); circ(g, -5, -2.500, 2.500, '#59e0f0'); circ(g, 5, -2.500, 2.500, '#59e0f0'); for (const x of [-6, 0, 6]) line(g, x, 5, x, 8, 2, '#8b91ad'); };
const OPAH = { hair: 2, skin: 1, shirtCol: '#7a4fb0', scarf: '#f3e3f7', specs: 1 }, BOY = { hair: 4, skin: 1, shirtCol: '#5b8a4a' }, KID = { hair: 0, skin: 2, shirtCol: '#f59a23' }, UNCLE = { hair: 0, skin: 0, shirtCol: '#e0e4ea', hairCol: '#c9c9d2', specs: 1 }, MAK = { hair: 2, skin: 1, shirtCol: '#c65bb0', scarf: '#ffd59a' };
const ZAK = RIVALS[5].L, CAST = { opah: OPAH, boy: BOY, kid: KID, uncle: UNCLE, mak: MAK, zak: ZAK, kenji: RIVALS[9].L, nonna: RIVALS[13].L };

// Panel: bg, who [[actor, x 0-1, mood, size]], prop, cap (caption), say [[speaker number, text]], sfx, fx. Mood in capitals means a small full figure.
const pn = (bg, who, o) => Object.assign({ bg, who: who || [] }, o);
const STORY = {
  1: [[
    pn('kk', [], { cap: 'Kuala Kangsar, Perak. Long ago.', prop: 'stall', sm: [['opah', .3]] }),
    pn('sparkle', [['opah', .5, 'happy', 1.1]], { cap: 'Opah fed everyone. Paid or not.', v: 'eat' }),
    pn('dark', [], { prop: 'book', cap: 'Then one day, only her notebook was left.' }),
    pn('kk', [['a', .3, 'sad'], ['b', .72, 'calm']], { say: [[0, 'The last page is torn.'], [1, 'Then we find it.']], col: 1 })], [
    pn('kk', [], { prop: 'bike', cap: 'One kettle. One old bicycle.', sm: [['a', .2], ['b', .8]] }),
    pn('speed', [['kid', .5, 'happy']], { say: [[0, 'One teh tarik!']] }),
    pn('flash', [['a', .3, 'shock'], ['b', .72, 'shock']], { say: [[0, 'A customer!'], [1, 'A real one!']] }),
    pn('kk', [['a', .3, 'happy', 1.1], ['b', .7, 'happy', 1.1]], { cap: 'Wawung is open!', col: 1 })]],
  2: [[
    pn('taiping', [], { prop: 'bike', cap: 'Taiping. The town of rain.', fx: 'rain', sfx: 'ZAAA', sm: [['a', .22], ['b', .8]] }),
    pn('dark', [['a', .5, 'cry']], { fx: 'rain', say: [[0, 'Our tea is soup now.']] }),
    pn('sparkle', [['uncle', .5, 'cry']], { say: [[0, 'This taste... Opah?']] }),
    pn('taiping', [['uncle', .28, 'calm'], ['b', .74, 'shock']], { cap: '"She taught a hungry boy to cook."', say: [[0, 'He went to KL.']], col: 1 })]],
  3: [[
    pn('ipoh', [], { prop: 'stall', cap: 'Ipoh. A real table! Two stools!', sm: [['a', .2], ['b', .82]] }),
    pn('tone', [['a', .5, 'cry']], { say: [[0, 'My feet are crying.']] }),
    pn('sparkle', [['b', .5, 'smile']], { prop: 'glass', say: [[0, 'I saved you the best one.']] }),
    pn('ipoh', [['a', .3, 'blush', 1.1], ['b', .72, 'happy', 1.1]], { say: [[0, '...You always do.']], col: 1 })]],
  4: [[
    pn('penang', [], { crowd: 1, cap: 'Penang. The line never ends.' }),
    pn('speed', [['a', .3, 'angry'], ['b', .74, 'angry']], { say: [[0, 'EGG!'], [1, 'CATCH!']] }),
    pn('flash', [['a', .3, 'angry'], ['b', .72, 'angry']], { say: [[0, 'You forgot the salt!'], [1, 'YOU forgot!']] }),
    pn('penang', [], { cap: 'That night we shared one plate. No salt.', sm: [['a', .42], ['b', .58]], prop: 'heart', col: 1 })]],
  5: [[
    pn('kl', [], { prop: 'shop', cap: 'Kuala Lumpur. Our first shop.', sm: [['a', .2], ['b', .8]] }),
    pn('tone', [['a', .3, 'sad'], ['b', .74, 'happy']], { say: [[0, 'It leaks.'], [1, 'It is OURS.']] }),
    pn('dark', [['zak', .5, 'smirk', 1.2]], { say: [[0, 'Cute. I am buying this street.']] }),
    pn('klcc', [['a', .28, 'shock'], ['b', .74, 'angry']], { prop: 'tower', sfx: 'DOOM', cap: 'MegaMakan. 900 kitchens.', col: 1 })]],
  6: [[
    pn('klcc', [], { prop: 'tower', cap: 'KLCC. The very top.', sm: [['a', .2], ['b', .3]] }),
    pn('tone', [['zak', .5, 'smirk', 1.15]], { say: [[0, 'Food is numbers. Not love.']] }),
    pn('dark', [], { prop: 'page', cap: 'On his wall: one torn page.' }),
    pn('klcc', [['a', .27, 'shock'], ['zak', .75, 'angry']], { say: [[0, 'Opah’s writing!'], [1, 'Beat me first.']], col: 1 })]],
  7: [[
    pn('klcc', [['a', .3, 'happy'], ['b', .7, 'happy']], { cap: 'We won! But Zak was gone.' }),
    pn('dark', [], { prop: 'letter', note: 'Catch me around the world. Z.' }),
    pn('sky', [], { prop: 'plane', cap: 'So we bought two tickets.' }),
    pn('sg', [['a', .3, 'shock'], ['b', .72, 'happy']], { say: [[1, 'Singapore!']], prop: 'none', col: 1 })]],
  8: [[
    pn('bkk', [], { prop: 'stall', cap: 'Bangkok. Forty degrees.', sm: [['a', .2], ['b', .82]] }),
    pn('speed', [['a', .5, 'shock', 1.2]], { sfx: 'HOT!!' }),
    pn('tone', [['b', .28, 'happy'], ['a', .74, 'cry']], { say: [[0, 'You are crying!'], [1, 'It is love.']] }),
    pn('bkk', [['mak', .5, 'smile', 1.1]], { cap: 'A video call from home.', say: [[0, 'Have you two eaten?']], col: 1 })]],
  9: [[
    pn('jkt', [], { prop: 'lorry', cap: 'Jakarta. Five hours. Two kilometres.' }),
    pn('tone', [['a', .5, 'cry']], { say: [[0, 'We missed our opening!']] }),
    pn('flash', [['b', .5, 'smirk']], { say: [[0, 'Then open HERE.']] }),
    pn('jkt', [], { crowd: 1, cap: '300 plates sold. On the highway.', col: 1 })]],
  10: [[
    pn('tokyo', [], { prop: 'stall', cap: 'Tokyo. Nobody stopped.', sm: [['a', .2], ['b', .82]] }),
    pn('dark', [['kenji', .5, 'angry']], { say: [[0, 'Too loud. Too spicy.']] }),
    pn('sparkle', [['kenji', .5, 'cry', 1.1]], { say: [[0, '...Like my mother’s.']] }),
    pn('tokyo', [['a', .24, 'cry'], ['kenji', .52, 'smile'], ['b', .8, 'cry']], { say: [[1, 'One more bowl, please.']], col: 1 })]],
  11: [[
    pn('seoul', [], { prop: 'stall', cap: 'Seoul. First snow.', fx: 'snow', sm: [['a', .2], ['b', .82]] }),
    pn('tone', [['b', .5, 'cry']], { fx: 'snow', say: [[0, 'I can’t feel my hands.']] }),
    pn('sparkle', [['a', .5, 'smile']], { prop: 'gloves', say: [[0, 'Take mine.']] }),
    pn('seoul', [['a', .32, 'blush'], ['b', .68, 'blush']], { fx: 'snow', cap: 'One glove each. One hand held.', col: 1 })]],
  12: [[
    pn('ist', [], { prop: 'resto', cap: 'Istanbul. One year from home.' }),
    pn('dark', [['b', .5, 'sad']], { say: [[0, 'I miss my mother’s kitchen.']] }),
    pn('tone', [['a', .5, 'angry']], { say: [[0, 'Close your eyes.']] }),
    pn('ist', [['b', .34, 'cry', 1.1], ['a', .74, 'smile']], { say: [[0, 'It smells like home.']], col: 1 })]],
  13: [[
    pn('cairo', [], { prop: 'stall', cap: 'Cairo. The sand ate our stove.', sm: [['a', .2], ['b', .82]] }),
    pn('flash', [['a', .5, 'angry', 1.2]], { say: [[0, 'I QUIT!']] }),
    pn('tone', [['b', .5, 'calm']], { say: [[0, 'OK. Quit after dinner.']] }),
    pn('cairo', [['a', .3, 'blush'], ['b', .72, 'happy']], { say: [[0, '...What’s for dinner?']], col: 1 })]],
  14: [[
    pn('rome', [], { prop: 'resto', cap: 'Rome. Nonna tests everyone.' }),
    pn('speed', [['nonna', .5, 'angry']], { say: [[0, 'WHO taught you this?']] }),
    pn('sparkle', [['a', .3, 'sad'], ['b', .72, 'smile']], { say: [[1, 'Our Opah.']] }),
    pn('rome', [['nonna', .5, 'cry', 1.1]], { say: [[0, 'A boy came here once. He said that too.']], col: 1 })]],
  15: [[
    pn('paris', [], { prop: 'resto', cap: 'Paris. White cloths. Silver forks.' }),
    pn('dark', [['b', .5, 'sad']], { say: [[0, 'Is this still our wawung?']] }),
    pn('flash', [['a', .5, 'smirk']], { prop: 'stool', say: [[0, 'Bring the plastic stools.']] }),
    pn('paris', [], { crowd: 1, cap: 'That night Paris ate with its hands.', col: 1 })]],
  16: [[
    pn('london', [], { prop: 'resto', cap: 'London. A letter came.', fx: 'rain' }),
    pn('dark', [], { prop: 'letter', note: 'I closed it all. I forgot why I cook. Zak.' }),
    pn('tone', [['a', .3, 'angry'], ['b', .74, 'calm']], { say: [[0, 'Good!'], [1, 'Opah would feed him.']] }),
    pn('london', [['a', .5, 'calm', 1.1]], { fx: 'rain', say: [[0, '...I know. Pack the kettle.']], col: 1 })]],
  17: [[
    pn('ny', [['zak', .5, 'sad']], { cap: 'New York. 3 a.m.' }),
    pn('kk', [['boy', .3, 'cry'], ['opah', .72, 'smile']], { cap: 'Forty years ago.', say: [[1, 'Sit. Eat.']], v: 'eat' }),
    pn('dark', [['zak', .5, 'cry', 1.15]], { say: [[0, 'She never asked me to pay.']] }),
    pn('ny', [['zak', .25, 'smirk'], ['b', .74, 'angry']], { say: [[0, 'One more battle?'], [1, 'Always.']], col: 1 })]],
  18: [[
    pn('pole', [], { prop: 'plane', cap: 'We won the page! Then, the plane...', sfx: 'CRASH' }),
    pn('tone', [['a', .3, 'cry'], ['b', .72, 'shock']], { fx: 'snow', say: [[0, 'Where is the page?!']] }),
    pn('flash', [], { prop: 'thief', cap: 'Honk.' }),
    pn('pole', [['a', .3, 'angry', 1.1], ['b', .72, 'angry', 1.1]], { fx: 'snow', say: [[0, 'HEY!!']], col: 1 })]],
  19: [[
    pn('moon', [], { prop: 'rocket', cap: 'Don’t ask how the page got here.' }),
    pn('dark', [['a', .5, 'shock']], { say: [[0, 'I can see Perak!']] }),
    pn('dark', [['b', .5, 'sad']], { say: [[0, 'It looks so small.']] }),
    pn('moon', [], { cap: 'All this way, and we miss one little stall.', sm: [['a', .42], ['b', .58]], col: 1 })]],
  20: [[
    pn('home', [], { prop: 'bike', cap: 'Kuala Kangsar. Home.', sm: [['a', .2], ['b', .8]] }),
    pn('sparkle', [['zak', .5, 'cry']], { say: [[0, 'It was always yours.']] }),
    pn('dark', [], { prop: 'page', cap: 'Opah’s last page:', note: 'Never eat alone.' }),
    pn('home', [['a', .3, 'cry', 1.1], ['b', .7, 'cry', 1.1]], { col: 1 })]],
  end: [[
    pn('home', [], { crowd: 1, cap: 'Everyone came. From everywhere.', prop: 'stall' }),
    pn('tone', [['kid', .5, 'sad']], { say: [[0, 'I’m hungry. I have no money.']] }),
    pn('sparkle', [['b', .5, 'smile', 1.15]], { say: [[0, 'Sit. Eat.']], v: 'eat' }),
    pn('home', [['a', .22, 'happy'], ['zak', .5, 'happy'], ['b', .78, 'happy']], { cap: 'The end. Same time tomorrow?', col: 1 })]]
};
const bossPage = n => { const c = chapterOf(n), r = RIVALS[c]; return [[pn(CITIES[c].id, [[r.L, .5, 'smirk', 1.25]], { cap: r.n, say: [[0, r.t]] }), pn('speed', [['a', .3, 'angry', 1.2], ['b', .72, 'angry', 1.2]], { sfx: 'VS', col: 1 })]]; };

// Slanted panel shapes on a 900x470 page.
const SHAPES = {
  4: [[[[0, 0], [548, 0], [508, 226], [0, 226]], [[562, 0], [900, 0], [900, 226], [522, 226]], [[0, 240], [330, 240], [372, 470], [0, 470]], [[344, 240], [900, 240], [900, 470], [386, 470]]],
    [[[0, 0], [900, 0], [900, 196], [0, 226]], [[0, 240], [270, 231], [240, 470], [0, 470]], [[284, 230], [545, 222], [560, 470], [254, 470]], [[559, 221], [900, 210], [900, 470], [574, 470]]],
    [[[0, 0], [430, 0], [470, 250], [0, 218]], [[444, 0], [900, 0], [900, 190], [474, 190]], [[0, 232], [472, 265], [505, 470], [0, 470]], [[476, 204], [900, 204], [900, 470], [519, 470]]]],
  2: [[[[0, 0], [520, 0], [420, 470], [0, 470]], [[536, 0], [900, 0], [900, 470], [436, 470]]]]
};
const mixc = (c, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k) + 255 * k).toString(16).padStart(2, '0')).join('');

// A manga bust. Head centre at 0,0, head about 100 wide.
function bust(g, L, mood, bw) {
  if (L.k) { g.save(); g.translate(0, 20); g.scale(4.6, 4.6); g.lineWidth = 1; ICON[L.k](g); g.restore(); if (mood === 'cry') tears(g); return; }
  const skin = mixc(SKINS[L.skin], bw ? .72 : 0), hc = L.hairCol || (bw ? '#17121f' : '#2a1c22'), shirt = L.shirtCol || SHIRTS[L.shirt], scarf = L.scarf || (L.shirt === 1 ? '#ffd0dc' : '#f7ead0'), ink = COL.ink, st = (w, f) => { g.lineWidth = w; g.strokeStyle = f || ink; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const face = () => { g.beginPath(); g.moveTo(-43, -8); g.bezierCurveTo(-45, 26, -24, 51, 0, 53); g.bezierCurveTo(24, 51, 45, 26, 43, -8); g.bezierCurveTo(43, -62, -43, -62, -43, -8); };
  if (L.hair === 1) { g.fillStyle = hc; g.beginPath(); g.moveTo(-52, -10); g.bezierCurveTo(-58, -78, 58, -78, 52, -10); g.quadraticCurveTo(60, 60, 48, 112); g.lineTo(-48, 112); g.quadraticCurveTo(-60, 60, -52, -10); g.fill(); }
  if (L.hair === 3) { circ(g, 0, -66, 22, hc); g.beginPath(); g.arc(0, -66, 13, 3.6, 5.2); st(2.5, 'rgba(255,255,255,.35)'); }
  g.fillStyle = shirt; g.beginPath(); g.moveTo(-18, 52); g.quadraticCurveTo(-62, 60, -76, 100); g.lineTo(-84, 170); g.lineTo(84, 170); g.lineTo(76, 100); g.quadraticCurveTo(62, 60, 18, 52); g.fill(); st(4);
  if (L.hair !== 2) { g.fillStyle = skin; g.beginPath(); g.moveTo(-14, 40); g.lineTo(-16, 60); g.quadraticCurveTo(0, 74, 16, 60); g.lineTo(14, 40); g.fill(); st(3); for (const s of [-1, 1]) { ell(g, s * 44, 4, 8, 12, skin, s * .1); st(3); } }
  if (L.suit) { poly(g, [[-16, 60], [16, 60], [0, 120]], '#fff'); poly(g, [[-5, 72], [5, 72], [7, 118], [-7, 118]], '#e2323c'); g.beginPath(); g.moveTo(-18, 58); g.lineTo(0, 124); g.lineTo(18, 58); st(4, '#8b91ad'); }
  if (L.apron) { rr(g, -34, 84, 68, 90, 10, '#fff8f0'); g.beginPath(); g.roundRect(-34, 84, 68, 90, 10); st(3.5); g.beginPath(); g.moveTo(-28, 86); g.lineTo(-26, 60); g.moveTo(28, 86); g.lineTo(26, 60); st(4, '#fff8f0'); }
  if (L.hair === 2) { g.fillStyle = scarf; g.beginPath(); g.moveTo(-50, 0); g.bezierCurveTo(-58, -76, 58, -76, 50, 0); g.quadraticCurveTo(52, 44, 66, 88); g.quadraticCurveTo(0, 128, -66, 88); g.quadraticCurveTo(-52, 44, -50, 0); g.fill(); st(4); g.fillStyle = skin; g.beginPath(); g.ellipse(0, 4, 38, 45, 0, 0, TAU); g.fill(); st(3); g.beginPath(); g.moveTo(-30, 62); g.quadraticCurveTo(10, 76, 44, 60); g.moveTo(-36, 78); g.quadraticCurveTo(6, 96, 40, 80); st(2.5, 'rgba(35,25,66,.4)'); }
  else { g.fillStyle = skin; face(); g.fill(); st(4); }
  // eyes, brows, mouth
  const ey = 8, happy = mood === 'happy', calm = mood === 'calm', big = mood === 'shock';
  for (const s of [-1, 1]) {
    const x = s * 19; g.beginPath();
    if (happy) { g.arc(x, ey + 5, 10, Math.PI * 1.1, Math.PI * 1.9); st(5); } else if (calm) { g.arc(x, ey - 3, 10, .1 * Math.PI, .9 * Math.PI); st(4.5); }
    else {
      const h = big ? 16 : mood === 'smirk' || mood === 'angry' ? 10 : 14, w = big ? 12 : 10; ell(g, x, ey, w, h, '#fff'); st(2.5); ell(g, x, ey + 1, big ? 5 : w * .78, big ? 6 : h * .85, ink); if (!big) ell(g, x, ey + h * .4, w * .45, h * .3, bw ? '#8a8a96' : '#8a5a35');
      circ(g, x - 3, ey - h * .32, big ? 2 : 3.6, '#fff'); circ(g, x + 3, ey + h * .3, 1.8, '#fff'); g.beginPath(); g.moveTo(x - s * w * 1.05, ey - h * .5); g.quadraticCurveTo(x, ey - h * 1.25, x + s * w * 1.2, ey - h * .35); st(5);
    }
    const a = mood === 'angry' || mood === 'smirk' ? 7 : mood === 'sad' || mood === 'cry' ? -7 : 0, by = big ? -20 : -14; g.beginPath(); g.moveTo(x - s * 9, by + a); g.quadraticCurveTo(x, by - 4, x + s * 11, by - a * .6); st(4, L.hairCol && !bw ? hc : ink);
    if (['blush', 'happy', 'cry', 'smile'].includes(mood)) { if (!bw) ell(g, s * 29, 25, 9, 5, 'rgba(238,79,123,.4)'); for (const k of [-4, 0, 4]) line(g, s * 29 + k + 1.5, 21, s * 29 + k - 1.500, 27, 1.6, bw ? ink : '#d9486c'); }
  }
  g.beginPath(); g.moveTo(-1, 21); g.lineTo(2, 25); g.lineTo(-1, 26); st(2, 'rgba(35,25,66,.6)'); g.beginPath();
  if (happy) { g.moveTo(-14, 32); g.quadraticCurveTo(0, 36, 14, 32); g.quadraticCurveTo(10, 50, 0, 50); g.quadraticCurveTo(-10, 50, -14, 32); g.fillStyle = '#7a1f33'; g.fill(); st(3); ell(g, 0, 46, 6, 3, '#ff8aa0'); }
  else if (big) { g.ellipse(0, 40, 7, 9, 0, 0, TAU); g.fillStyle = '#7a1f33'; g.fill(); st(3); }
  else if (mood === 'angry') { g.moveTo(-13, 42); g.lineTo(-9, 33); g.lineTo(12, 33); g.lineTo(14, 42); g.closePath(); g.fillStyle = '#fff'; g.fill(); st(3); g.beginPath(); g.moveTo(-11, 38); g.lineTo(13, 38); st(2); }
  else if (mood === 'cry') { g.moveTo(-10, 40); g.quadraticCurveTo(-5, 34, 0, 38); g.quadraticCurveTo(5, 42, 10, 37); st(3.5); } else if (mood === 'sad') { g.arc(0, 44, 8, Math.PI * 1.15, Math.PI * 1.85); st(3.5); }
  else if (mood === 'smirk') { g.moveTo(-8, 38); g.quadraticCurveTo(6, 42, 15, 32); st(3.5); } else { g.arc(0, 32, 9, .2 * Math.PI, .8 * Math.PI); st(3.5); }
  if (L.stache) { g.fillStyle = hc; g.beginPath(); g.moveTo(0, 28); g.quadraticCurveTo(14, 24, 23, 34); g.quadraticCurveTo(10, 37, 0, 33); g.quadraticCurveTo(-10, 37, -23, 34); g.quadraticCurveTo(-14, 24, 0, 28); g.fill(); }
  if (L.specs) { for (const s of [-1, 1]) { g.beginPath(); g.roundRect(s * 19 - 15, -7, 30, 29, 10); st(3); } line(g, -4, 5, 4, 5, 3, ink); }
  if (mood === 'cry') tears(g); if (big) for (const [x, y] of [[-58, -46], [58, -50]]) { g.fillStyle = '#bfe6f2'; g.beginPath(); g.moveTo(x, y - 12); g.quadraticCurveTo(x + 9, y + 4, x, y + 7); g.quadraticCurveTo(x - 9, y + 4, x, y - 12); g.fill(); st(2); }
  // front hair
  g.fillStyle = hc; g.beginPath();
  if (L.hair === 0) { g.moveTo(-48, 6); g.bezierCurveTo(-62, -52, -30, -76, 4, -72); g.bezierCurveTo(44, -74, 58, -40, 48, 6); g.lineTo(39, -16); g.lineTo(32, -8); g.lineTo(24, -28); g.lineTo(10, -10); g.lineTo(4, -29); g.lineTo(-12, -9); g.lineTo(-18, -28); g.lineTo(-32, -8); g.lineTo(-38, -18); g.closePath(); g.fill(); st(3); }
  if (L.hair === 1 || L.hair === 3) { g.moveTo(-49, 14); g.bezierCurveTo(-60, -66, 60, -66, 49, 14); g.quadraticCurveTo(42, -10, 34, -20); g.quadraticCurveTo(10, -14, -12, -34); g.quadraticCurveTo(-34, -20, -49, 14); g.fill(); st(3); }
  if (L.hair === 4) for (let i = 0; i < 9; i++) { const t = Math.PI * (1.02 + i / 8 * .96); circ(g, Math.cos(t) * 40, -14 + Math.sin(t) * 38, 17, hc); }
  if (L.hair !== 2) { g.beginPath(); g.arc(-8, -22, 36, Math.PI * 1.2, Math.PI * 1.5); st(4, 'rgba(255,255,255,.4)'); }
  if (L.hat && L.hat !== 'none') { g.save(); g.translate(0, 0); g.scale(3.25, 3.25); drawHat(g, L.hat, -14); g.restore(); }
}
function tears(g) { for (const s of [-1, 1]) { g.fillStyle = '#dff5fc'; g.beginPath(); g.moveTo(s * 15, 20); g.quadraticCurveTo(s * 18, 34, s * 17, 50); g.lineTo(s * 27, 44); g.quadraticCurveTo(s * 28, 30, s * 25, 19); g.fill(); g.lineWidth = 2; g.strokeStyle = COL.ink; g.stroke(); } }

// Props, about 120 wide, standing on y = 0.
const PROP = {
  bike(g) { for (const x of [-46, 46]) { ring(g, x, -22, 21, 5, COL.ink); ring(g, x, -22, 21, 1.5, '#8b91ad'); for (let a = 0; a < 4; a++) line(g, x - Math.cos(a * .8) * 19, -22 - Math.sin(a * .8) * 19, x + Math.cos(a * .8) * 19, -22 + Math.sin(a * .8) * 19, 1.2, COL.ink); } line(g, -46, -22, -14, -52, 5, '#d8292b'); line(g, -14, -52, 34, -52, 5, '#d8292b'); line(g, 34, -52, 46, -22, 5, '#d8292b'); line(g, -14, -52, 6, -22, 5, '#d8292b'); line(g, 34, -52, 30, -70, 4, COL.ink); line(g, 22, -72, 38, -70, 5, COL.ink); rr(g, -76, -66, 50, 30, 4, '#c9935a'); g.save(); g.translate(-52, -84); g.scale(1.25, 1.25); ICON.kettle(g); g.restore(); line(g, -72, -66, -72, -128, 3, '#8a5a35'); poly(g, [[-116, -122], [-72, -152], [-20, -122]], COL.pink); poly(g, [[-90, -122], [-72, -152], [-50, -122]], '#fff'); },
  stall(g) { for (const x of [-62, 62]) box(g, x - 3, -112, 6, 112, '#8a5a35'); box(g, -72, -46, 144, 40, '#3aa59a'); rr(g, -78, -52, 156, 10, 3, '#f7ead0'); for (let i = 0; i < 6; i++) { box(g, -81 + i * 27, -124, 27, 18, i % 2 ? '#fff' : COL.pink); g.beginPath(); g.fillStyle = i % 2 ? '#fff' : COL.pink; g.arc(-67.5 + i * 27, -106, 13.5, 0, Math.PI); g.fill(); } g.save(); g.translate(-30, -68); ICON.kettle(g); g.restore(); g.save(); g.translate(28, -62); FOOD.teh(g); g.restore(); rr(g, -40, -146, 80, 20, 4, COL.blue); starAt(g, 0, -136, 7, COL.yellow); for (const x of [-100, 100]) { box(g, x - 12, -24, 24, 6, '#e2323c'); line(g, x - 9, -18, x - 12, 0, 4, '#e2323c'); line(g, x + 9, -18, x + 12, 0, 4, '#e2323c'); } },
  shop(g) { box(g, -80, -130, 160, 130, '#f2d8a0'); box(g, -86, -138, 172, 12, '#c65b3f'); for (const x of [-56, 0, 56]) { box(g, x - 13, -118, 26, 30, '#5a7f9a'); line(g, x, -118, x, -88, 2, '#fff'); } rr(g, -70, -80, 140, 22, 4, COL.blue); starAt(g, 0, -69, 8, COL.yellow); box(g, -66, -52, 80, 52, '#ffe9b0'); box(g, 26, -48, 34, 48, '#8a5a35'); circ(g, 54, -24, 2.5, COL.yellow); g.beginPath(); g.strokeStyle = COL.ink; g.lineWidth = 2; g.moveTo(60, -130); g.lineTo(52, -114); g.lineTo(62, -104); g.stroke(); },
  resto(g) { box(g, -100, -120, 200, 120, '#fff3dc'); poly(g, [[-110, -120], [0, -160], [110, -120]], '#3aa59a'); rr(g, -56, -112, 112, 24, 5, COL.ink); for (const x of [-34, 0, 34]) starAt(g, x, -100, 9, COL.yellow); for (const x of [-66, 66]) { box(g, x - 22, -78, 44, 48, '#ffd873'); line(g, x, -78, x, -30, 2.5, '#8a5a35'); line(g, x - 22, -54, x + 22, -54, 2.5, '#8a5a35'); } box(g, -22, -72, 44, 72, '#a33a4a'); circ(g, 14, -36, 3, COL.yellow); },
  tower(g) { poly(g, [[-48, 0], [-42, -170], [42, -170], [48, 0]], '#1f1b33'); for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) if ((x * 3 + y * 5) % 4) box(g, -34 + x * 15, -140 + y * 15, 9, 8, glow); rr(g, -62, -186, 124, 26, 4, '#d8292b'); text(g, 'MEGA', 0, -166, 21, '#fff'); },
  book(g) { g.save(); g.translate(0, -70); g.rotate(-.08); poly(g, [[-92, -48], [0, -36], [0, 62], [-92, 48]], '#fff8e6'); poly(g, [[92, -48], [0, -36], [0, 62], [58, 54], [66, 40], [74, 46], [92, 30]], '#f3e6c6'); for (let i = 0; i < 4; i++) line(g, -78, -26 + i * 17, -18, -18 + i * 17, 3, '#8a6a4f'); g.strokeStyle = COL.ink; g.lineWidth = 4; g.strokeRect(0, 0, 0, 0); line(g, 0, -36, 0, 62, 4, COL.ink); g.translate(46, 4); g.scale(1.5, 1.5); FOOD.teh(g); g.restore(); },
  page(g) { g.save(); g.translate(0, -72); g.rotate(.07); poly(g, [[-62, -58], [-44, -52], [-30, -60], [-10, -53], [12, -60], [34, -52], [62, -58], [62, 62], [-62, 62]], '#fff3cf'); g.strokeStyle = COL.ink; g.lineWidth = 4; g.stroke(); g.restore(); },
  letter(g) { g.save(); g.translate(0, -72); g.rotate(-.05); rr(g, -110, -58, 220, 124, 5, '#fff'); g.strokeStyle = COL.ink; g.lineWidth = 4; g.stroke(); circ(g, 88, 46, 15, '#e2323c'); g.restore(); },
  glass(g) { g.save(); g.translate(62, -34); g.scale(2.4, 2.4); FOOD.teh(g); g.restore(); for (const x of [50, 66]) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, -80); g.quadraticCurveTo(x - 10, -92, x, -104); g.stroke(); } },
  gloves(g) { for (const x of [48, 92]) { g.save(); g.translate(x, -34); g.scale(1.7, 1.7); ICON.glove(g); g.restore(); } }, heart(g) { heartAt(g, 0, -120, 20, COL.pink); }, stool(g) { g.save(); g.translate(74, -6); g.scale(1.3, 1.3); box(g, -24, -40, 48, 10, '#e2323c'); for (const s of [-1, 1]) line(g, s * 17, -30, s * 23, 0, 8, '#e2323c'); g.restore(); },
  plane(g) { g.save(); g.translate(0, -80); g.rotate(-.18); ell(g, 0, 0, 96, 20, '#fff'); poly(g, [[-88, -4], [-108, -44], [-86, -44], [-62, -10]], '#e2323c'); poly(g, [[-6, 6], [-52, 60], [-28, 60], [34, 8]], '#c9d6e2'); poly(g, [[0, -14], [-30, -44], [-14, -44], [28, -14]], '#c9d6e2'); for (let i = 0; i < 7; i++) circ(g, -36 + i * 16, -5, 4, '#2f5fa8'); g.restore(); },
  lorry(g) { rr(g, -98, -96, 130, 74, 4, COL.pink); rr(g, -88, -84, 110, 44, 3, '#fff'); g.save(); g.translate(-34, -62); g.scale(1.3, 1.3); drawPlate(g, ['rice', 'fegg', 'sambal']); g.restore(); rr(g, 36, -76, 54, 54, 8, '#59c3f0'); rr(g, 56, -68, 28, 22, 4, '#e6f9ff'); for (const x of [-66, -10, 62]) { circ(g, x, -14, 15, COL.ink); circ(g, x, -14, 6, '#8b91ad'); } },
  rocket(g) { g.save(); g.translate(0, -76); g.rotate(.2); poly(g, [[-18, 40], [-44, 66], [-18, 58]], '#e2323c'); poly(g, [[18, 40], [44, 66], [18, 58]], '#e2323c'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -88); g.quadraticCurveTo(38, -30, 20, 58); g.lineTo(-20, 58); g.quadraticCurveTo(-38, -30, 0, -88); g.fill(); circ(g, 0, -18, 14, '#59c3f0'); ring(g, 0, -18, 14, 4, '#8b91ad'); g.translate(0, 78); flameAt(g, 1.3); g.restore(); },
  thief(g) { g.save(); g.translate(0, -64); g.scale(3.6, 3.6); ICON.penguin(g); rr(g, 6, -3, 14, 17, 1, '#fff3cf'); g.strokeStyle = COL.ink; g.lineWidth = 1; g.stroke(); g.restore(); }, none() {}
};
function edged(g, w, h, fn, r, halo) { // paint with a dark outline all around
  const c = canvasOf(w, h, g.canvas.k), p = pen(c); fn(p); const s = canvasOf(w, h, c.k), q = s.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = COL.ink; q.fillRect(0, 0, s.width, s.height);
  if (halo) { const t = canvasOf(w, h, c.k), z = t.getContext('2d'); z.drawImage(c, 0, 0); z.globalCompositeOperation = 'source-in'; z.fillStyle = '#fff'; z.fillRect(0, 0, t.width, t.height); for (let a = 0; a < 16; a++) g.drawImage(t, Math.cos(a / 16 * TAU) * r * 2.6, Math.sin(a / 16 * TAU) * r * 2.6, c.width / c.k, c.height / c.k); }
  for (let a = 0; a < 12; a++) g.drawImage(s, Math.cos(a / 12 * TAU) * r, Math.sin(a / 12 * TAU) * r, c.width / c.k, c.height / c.k); g.drawImage(c, 0, 0, c.width / c.k, c.height / c.k);
}
function panelBg(g, id, w, h, seed, at) {
  const q = rng(seed), grad = (a, b) => { const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, a); s.addColorStop(1, b); g.fillStyle = s; g.fillRect(0, 0, w, h); };
  if (SCENE[id]) return cityArt(g, id, w, h, h * .8, Math.max(1.35, h / 165), at);
  if (id === 'dark') { grad('#0e0a1c', '#5a4d80'); return; } if (id === 'sky') { grad('#59a9e0', '#d6f1fb'); for (let i = 0; i < 5; i++) { const x = q() * w, y = h * (.3 + q() * .6); for (const [a, b, r] of [[-22, 0, 16], [0, -8, 22], [24, 0, 17]]) circ(g, x + a, y + b, r, '#fff'); } return; }
  if (id === 'tone') { grad('#b9aee0', '#f3eefb'); return; } g.fillStyle = id === 'sparkle' ? '#ffe6ee' : '#fff'; g.fillRect(0, 0, w, h);
  if (id === 'sparkle') { for (let i = 0; i < 16; i++) circ(g, q() * w, q() * h, 6 + q() * 26, ['rgba(255,120,160,.5)', 'rgba(255,255,255,.9)', 'rgba(240,150,190,.45)'][i % 3]); return; }
  const n = id === 'speed' ? 70 : 46; for (let i = 0; i < n; i++) { const a = i / n * TAU + q() * .06, r = Math.min(w, h) * (id === 'speed' ? .42 : .6) * (.85 + q() * .4), R = w + h, d = .008 + q() * (id === 'speed' ? .03 : .012); poly(g, [[w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r], [w / 2 + Math.cos(a - d) * R, h / 2 + Math.sin(a - d) * R], [w / 2 + Math.cos(a + d) * R, h / 2 + Math.sin(a + d) * R]], COL.ink); }
}
// Turn a colour picture into ink and dots, like printed manga.
function screentone(c) {
  const g = c.getContext('2d'), im = g.getImageData(0, 0, c.width, c.height), d = im.data, W = c.width, cell = Math.max(3.2, 2.5 * c.k), rt = Math.SQRT1_2 / cell;
  for (let y = 0, i = 0; y < c.height; y++) for (let x = 0; x < W; x++, i += 4) {
    const l = (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11) / 255; let v;
    if (l > .855) v = 255; else if (l < .2) v = 22; else { const u = (x + y) * rt, t = (x - y) * rt, a = u - Math.floor(u) - .5, b = t - Math.floor(t) - .5, e = (.86 - l) / .66, r = .5 * Math.sqrt(e) + .22 * e * e * e * e, k = (Math.sqrt(a * a + b * b) - r) * cell + .5; v = k <= 0 ? 22 : k >= 1 ? 255 : 22 + 233 * k; }
    d[i] = d[i + 1] = v; d[i + 2] = Math.min(255, v + 6);
  } g.putImageData(im, 0, 0);
}
const castLook = a => typeof a === 'object' ? a : a === 'a' || a === 'b' ? Object.assign({ apron: 1 }, save.look[a === 'a' ? 0 : 1]) : CAST[a];
function wrapText(g, s, max) { const out = []; let l = ''; for (const w of s.split(' ')) { if (l && g.measureText(l + ' ' + w).width > max) { out.push(l); l = w; } else l = l ? l + ' ' + w : w; } out.push(l); return out; }
function paintPanel(p, shape, seed) {
  const xs = shape.map(q => q[0]), ys = shape.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, pts = shape.map(q => [q[0] - x0, q[1] - y0]);
  const c = canvasOf(w + 6, h + 6), g = pen(c); g.translate(3, 3); const path = () => { g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
  // The real left and right edges of the slanted panel at a height.
  const edge = y => { const t = y / h, L = pts[0][0] + (pts[3][0] - pts[0][0]) * t, R = pts[1][0] + (pts[2][0] - pts[1][0]) * t; return [L, R]; };
  g.save(); path(); g.clip(); const place = SCENE[p.bg] && ['stall', 'shop', 'resto', 'lorry', 'bike', 'tower', 'plane', 'rocket'].includes(p.prop), px = place ? .67 : .5; panelBg(g, p.bg, w, h, seed, place ? .24 : 0); const [ml, mr] = edge(h * .7), mw = mr - ml, bw = !p.col;
  if (p.prop) { const s = Math.min(h / 185 * (['book', 'page', 'letter'].includes(p.prop) ? 1.05 : .92), mw / 236); edged(g, w, h, q => { q.translate(ml + mw * px, ['book', 'page', 'letter', 'plane', 'rocket'].includes(p.prop) ? h * .93 : p.who.length ? h : h * .95); q.scale(s, s); if (p.prop !== 'glass' && p.prop !== 'gloves' && p.prop !== 'stool') PROP[p.prop](q); }, 2); }
  if (p.crowd) for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const q = rng(seed * 31 + r * 9 + i)() * 1e6 | 0, L = r === 1 && i === 3 ? save.look[0] : r === 1 && i === 5 ? save.look[1] : p.bg === 'home' ? (RIVALS[(i + r * 9) % 20].L.k ? BOY : RIVALS[(i + r * 9) % 20].L) : randLook(q), s = h / 120; g.save(); g.translate(ml + mw * ((i + .5 + r * .3) / 9.2), h * (.86 + r * .16)); g.scale(s, s); g.drawImage(personSpr(L, 0, 0, L === save.look[0] || L === save.look[1], '', Math.max(1, s)), -30, -82, 60, 88); g.restore(); }
  for (let [a, x] of p.sm || []) { if (place && a !== 'opah') x = a === 'a' ? (w > 700 ? .5 : .43) : (w > 700 ? .83 : .91); else if (place) x = .5; const s = h / 118; g.save(); g.translate(ml + mw * x, h * .95); g.scale(s, s); g.drawImage(personSpr(a === 'opah' ? OPAH : castLook(a), 0, 0, true, '', Math.max(1, s)), -30, -82, 60, 88); g.restore(); }
  const spots = p.who.map(([a, x, mood, z]) => { const s = Math.min(h / 205, mw / (p.who.length * 135)) * (z || 1), X = ml + mw * x, Y = h - 82 * s; edged(g, w, h, q => { q.translate(X, Y); q.rotate(mood === 'smirk' || mood === 'blush' ? .06 : mood === 'sad' ? -.05 : 0); q.scale(s, s); bust(q, castLook(a), mood, bw); }, 1.6, p.bg === 'dark'); return [X, Y, s]; });
  if (['glass', 'gloves', 'stool'].includes(p.prop)) edged(g, w, h, q => { q.translate(ml + mw / 2, h * .98); q.scale(h / 210, h / 210); PROP[p.prop](q); }, 2);
  if (p.fx) { const q = rng(seed + 5); for (let i = 0; i < 46; i++) { const x = q() * w, y = q() * h; if (p.fx === 'rain') line(g, x, y, x - 6, y + 20, 1.8, '#eaf6fc'); else circ(g, x, y, 1.500 + q() * 3, '#fff'); } }
  g.restore(); if (bw) { const im = c; screentone(im); g.save(); g.globalCompositeOperation = 'destination-in'; path(); g.fillStyle = '#000'; g.fill(); g.restore(); }
  path(); g.lineWidth = 4.5; g.strokeStyle = COL.ink; g.lineJoin = 'miter'; g.stroke();
  // words go on last so they stay clean
  if (p.note) { g.font = '700 ' + Math.round(h / 12) + 'px "Segoe Print", ' + FONT; g.textAlign = 'center'; g.fillStyle = COL.ink; const ls = wrapText(g, p.note, p.prop === 'letter' ? Math.min(h * 1.05, mw * .78) : h * .62); ls.forEach((l, i) => g.fillText(l, ml + mw / 2, h * .93 - 68 * Math.min(h / 176, mw / 236) + (i - (ls.length - 1) / 2) * h / 8.500 + 8)); }
  if (p.sfx) { g.save(); g.translate(p.sfx === 'VS' ? ml + mw * .5 : ml + mw * (p.who.length ? .66 : .7), h * (p.sfx === 'VS' ? .2 : p.cap && p.who.length ? .34 : .26)); g.rotate(-.12); const z = Math.min(h * .27, mw / p.sfx.length * (p.sfx.length < 3 ? 1 : .78)); g.font = 'italic 900 ' + z + 'px "Segoe UI Black", ' + FONT; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = z * .26; g.strokeStyle = COL.ink; g.strokeText(p.sfx, 0, z * .35); g.lineWidth = z * .12; g.strokeStyle = '#fff'; g.strokeText(p.sfx, 0, z * .35); g.fillStyle = p.col ? '#e2323c' : COL.ink; g.fillText(p.sfx, 0, z * .35); g.restore(); }
  let top = 12;
  if (p.cap) { g.font = '700 17px ' + FONT; const ls = wrapText(g, p.cap, Math.max(150, mw * .62)), cw = Math.max(...ls.map(l => g.measureText(l).width)) + 22, L = edge(30)[0] + (pts[3][0] > pts[0][0] ? 16 : 8); rr(g, L, 9, cw, ls.length * 21 + 11, 2, COL.ink); g.textAlign = 'left'; g.fillStyle = '#fff'; ls.forEach((l, i) => g.fillText(l, L + 11, 31 + i * 21)); top = ls.length * 21 + 26; }
  (p.say || []).forEach(([i, s], n) => {
    g.font = '700 18px ' + FONT; const [X, Y, z] = spots[i], ls = wrapText(g, s, Math.max(90, Math.min(210, mw / p.say.length - 50))), bwid = Math.max(...ls.map(l => g.measureText(l).width)) / 2 + 20, bh = ls.length * 11 + 13, y = top + bh + n * 10, [L, R] = edge(y), side = p.who.length > 1 ? (X < ml + mw / 2 ? -1 : 1) : 0, bx = clamp(X + side * 14 + (p.who.length > 1 ? 0 : mw * .2), L + bwid + 8, Math.max(L + bwid + 8, R - bwid - 8)), tx = bx + clamp(X - bx, -bwid * .5, bwid * .5), ty = Math.max(y + bh + 8, Math.min(y + bh + 24, Y - 52 * z));
    const shape2 = () => { g.beginPath(); g.ellipse(bx, y, bwid, bh, 0, 0, TAU); }; g.lineJoin = 'round'; g.fillStyle = '#fff'; g.strokeStyle = COL.ink; g.lineWidth = 5; shape2(); g.stroke(); g.beginPath(); g.moveTo(tx - 9, y + bh * .8); g.lineTo(tx + (X > tx ? 8 : -8), ty); g.lineTo(tx + 9, y + bh * .8); g.stroke(); g.fill(); shape2(); g.fill(); g.textAlign = 'center'; g.fillStyle = COL.ink; ls.forEach((l, k) => g.fillText(l, bx, y + 6 + (k - (ls.length - 1) / 2) * 21));
  });
  return { c, x: x0 - 3, y: y0 - 3, w: w + 6, h: h + 6 };
}
