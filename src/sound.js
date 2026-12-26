// Music that changes with the city, kitchen background sounds, and who says what.
const SCALE = { major: [0, 2, 4, 7, 9], sad: [0, 3, 5, 7, 10], japan: [0, 2, 3, 7, 8], arab: [0, 1, 4, 5, 7], blues: [0, 3, 5, 6, 10], dream: [0, 2, 4, 6, 8], java: [0, 1, 3, 7, 8] };
const TUNE = { kk: ['major', 330, .2], taiping: ['major', 294, .22], ipoh: ['major', 349, .2], penang: ['major', 392, .19], kl: ['sad', 330, .18], klcc: ['sad', 294, .18], sg: ['major', 370, .18], bkk: ['sad', 370, .19], jkt: ['java', 330, .19], tokyo: ['japan', 330, .2], seoul: ['sad', 392, .2], ist: ['arab', 294, .19], cairo: ['arab', 330, .19], rome: ['major', 330, .17], paris: ['major', 370, .2], london: ['major', 294, .18], ny: ['blues', 294, .18], pole: ['dream', 440, .22], moon: ['dream', 330, .24], home: ['major', 330, .2] };
const MEL = [[0, 2, 3, 4, 3, 2, 1, 2], [0, 1, 2, 3, 4, 5, 4, 3], [4, 3, 1, 0, 2, 3, 2, 0], [1, 2, 1, 0, 2, 0, 1, 2], [5, 4, 3, 4, 2, 3, 1, 0]], BASS = [0, -3, 5, 7], SLOW = [0, 2, 4, 3, 2, 4, 5, 7, 6, 4, 3, 4, 2, 1, 0, 0];
let noiseBuf = null, amb = null;
const degree = (s, d) => s[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5);
function noise() { if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; }
// A short puff of filtered noise: knives, steam, drums.
function hiss(d, f, v, q, at, to) { if (!ac || save.mute) return; const t = at || ac.currentTime, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(); b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); b.Q.value = q || 1; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b); b.connect(g); g.connect(master); s.start(t, Math.random()); s.stop(t + d + .02); }
function music() {
  if (!ac || save.mute) return; ambience(); const play = G && !screenName && !paused, comicOn = screenName === 'comic';
  if (!save.music || document.hidden || (G && !play)) { musicT = ac.currentTime + .05; return; } if (musicT < ac.currentTime - .3) musicT = ac.currentTime + .05;
  const city = play ? G.c.city : CITIES[chapterOf(save.night)].id, [sc, root, tempo] = TUNE[city], s = SCALE[sc], rival = play && G.c.rival;
  while (musicT < ac.currentTime + .35) {
    const i = beat % 8, b = Math.floor(beat / 8) % 4;
    if (play) {
      const n = MEL[(b + Math.floor(beat / 32)) % 5][i]; if ((beat * 7 + b) % 5) tone(root * Math.pow(2, degree(s, n) / 12), .24, 'triangle', .055, 0, musicT);
      if (i % (rival ? 2 : 4) === 0) tone(root / 4 * Math.pow(2, BASS[b] / 12), .3, 'triangle', .13, 0, musicT); if (i % 4 === 2) hiss(.05, 6000, .03, 1, musicT); if (i % 4 === 0) tone(110, .12, 'sine', .14, 45, musicT); if (rival && i % 4 === 2) hiss(.1, 1800, .07, .8, musicT);
      musicT += NIGHT_LEN - G.t < 25 ? tempo * .75 : rival ? tempo * .86 : tempo;
    } else { // slow tune for stories and menus
      const n = SLOW[(beat + (Math.floor(beat / 16) % 2) * 3) % 16], v = comicOn ? .075 : .04; if (beat % 4 !== 3) { tone(root * Math.pow(2, degree(s, n) / 12), .9, 'sine', v, 0, musicT); tone(root * 2 * Math.pow(2, degree(s, n) / 12), .4, 'triangle', v * .25, 0, musicT); }
      if (beat % 4 === 0) [0, 2, 4].forEach((k, j) => tone(root / 2 * Math.pow(2, degree(s, k + [0, 1, 3, 2][Math.floor(beat / 4) % 4]) / 12), 1.6, 'sine', v * .6, 0, musicT + j * .06)); musicT += .4;
    } beat++;
  }
}
// Steady background: people talking, pans frying, rain. Three looping noises whose volume follows the game.
function ambience() {
  if (!amb) { const mk = (type, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise(); s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(master); s.start(); return g.gain; }; amb = { crowd: mk('bandpass', 420, 1.6), fry: mk('highpass', 4200, .5), rain: mk('lowpass', 1500, .3) }; }
  const on = G && !screenName && !document.hidden, t = ac.currentTime, set = (g, v) => g.setTargetAtTime(v, t, .25); let fry = 0; if (on) for (const r of G.grid) for (const x of r) if (x.k === 'stove' && x.item) fry++;
  set(amb.crowd, on ? G.cust.length * .008 * (.6 + Math.random()) : 0); set(amb.fry, on ? Math.min(.05, fry * .014) : 0); set(amb.rain, on && G.evs.includes('rain') ? .09 : 0);
}
setInterval(music, 120);

// Customers order, complain and say thanks; the cook who served them answers.
let said = new WeakMap(), oopsT = 0;
const custLook = c => c.reg != null ? REGS[c.reg].L : randLook(c.look);
function chatter() {
  for (const c of G.cust) {
    let s = said.get(c); if (!s) said.set(c, s = { n: 0, r: .92 + (c.look % 17) / 100, L: custLook(c) }); const p = c.pat / c.max, L = s.L;
    if (c.state === 'wait') {
      if (!s.n) { s.n = 1; if (Math.random() < .2) voice('hai', 0, save.look[c.seat % shown()]); voice('o-' + c.dish, 0, L, s.r); }
      else if (s.n < 2 && p < .5) { s.n = 2; voice('w-' + c.dish, 0, L, s.r) || voice('wait', 0, L, s.r); } else if (s.n < 3 && p < .24) { s.n = 3; voice('wait', 0, L, s.r); }
    } else if (c.state === 'out' && s.n < 9) { s.n = 9; if (c.happy) { voice('done', 1, L, s.r); setTimeout(() => { if (G && !screenName && Math.random() < .75) voice('reply', 1, save.look[c.id % shown()]); }, 1500); } else voice('gone', 1, L, s.r); }
  }
}
function shout(f) {
  const t = ac ? ac.currentTime : 0, any = save.look[Math.floor(Math.random() * shown())]; if (f.txt === 'Burnt') voice('burnt', 0, any); else if (t - oopsT < 6) return; else if (f.s === 'drop') { oopsT = t; voice('oops', 0, any); } else if (f.txt === 'Nice catch!') { oopsT = t; voice('nice', 0, any); }
}
