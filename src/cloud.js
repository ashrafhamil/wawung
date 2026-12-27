// ---- Saving to a Google account. Without signing in, everything stays on this device ----
// CLOUD: the public settings of the Firebase project. The rules there let every person reach only their own save.
// The key is meant to be public. The rules are in firestore.rules.
let CLOUD = { apiKey: 'AIzaSyAjQScxkuZkmCGWBI-JXIqKjDLhYILfRJs', authDomain: 'wawung-64cdd.firebaseapp.com', projectId: 'wawung-64cdd', appId: '1:367001129906:web:4cbaf7ac41a72d7e72caab' };
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', LINK = 'wawung-cloud', OLD = 'wawung-before-cloud';
// What belongs to the device and not to the person
const LOCAL = ['keys', 'ctrl', 'people', 'mute', 'music', 'voice', 'hints', 'lefty'];
// tie: { uid, at (time of the cloud save this device last matched), sum (the save as it was then) }
let api = null, apiWait = null, user = null, cloudNote = '', cloudBusy = false, rival = null, pushT = 0, pulled = false, tie = null; try { tie = JSON.parse(localStorage.getItem(LINK)); } catch (e) {}
const canCloud = () => !!CLOUD && location.protocol !== 'file:';
const setTie = t => { tie = t; try { if (t) localStorage.setItem(LINK, JSON.stringify(t)); else localStorage.removeItem(LINK); } catch (e) {} };
function cloudSave() { const s = Object.assign({}, ownSave()); for (const k of LOCAL) delete s[k]; return JSON.stringify(s); }

// The Google part is only downloaded by people who open the settings or have signed in before.
let connect = async () => {
  const [A, U, F] = await Promise.all(['app', 'auth', 'firestore-lite'].map(n => import(SDK + n + '.js'))), app = A.initializeApp(CLOUD), auth = U.getAuth(app), db = F.getFirestore(app), at = uid => F.doc(db, 'saves', uid);
  return {
    watch: fn => U.onAuthStateChanged(auth, u => fn(u && { uid: u.uid, email: u.email || '' })),
    signIn: () => { const p = new U.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return U.signInWithPopup(auth, p); }, signOut: () => U.signOut(auth),
    read: async uid => { const d = await F.getDoc(at(uid)); return d.exists() ? d.data() : null; },
    // Refuses when another device has saved since this one last looked.
    write: (uid, o, seen) => F.runTransaction(db, async t => { const d = await t.get(at(uid)); if ((d.exists() ? d.data().at : 0) !== seen) return false; t.set(at(uid), o); return true; })
  };
};
function wake() {
  if (!canCloud() || api) return Promise.resolve(api); if (apiWait) return apiWait;
  return apiWait = connect().then(a => { api = a; a.watch(u => { const was = user && user.uid; user = u; if (u && u.uid !== was) { pulled = false; pull(); } cloudChanged(); }); cloudChanged(); return a; }).catch(() => { apiWait = null; cloudNote = 'Cannot reach Google. Check the internet.'; cloudChanged(); return null; });
}
const cloudChanged = () => { if (screenName === 'settings' && !rebind) showSettings(); };
const readSave = o => { try { const s = JSON.parse(o.save); return s && s.v === 1 && s.night >= 1 ? s : null; } catch (e) { return null; } };
const isNew = s => s.night === 1 && !s.served && !s.coins;

async function pull() {
  if (!api || !user || room || cloudBusy) return; cloudBusy = true; const uid = user.uid; let again = false;
  try {
    const o = await api.read(uid); if (!user || user.uid !== uid) return; cloudNote = ''; const theirs = o && readSave(o), mine = cloudSave(), known = tie && tie.uid === uid;
    if (!theirs || (!known && isNew(theirs))) { setTie({ uid, at: o ? o.at : 0, sum: '' }); again = true; } else if (o.save === mine || (known && tie.at === o.at)) { setTie({ uid, at: o.at, sum: o.save }); again = o.save !== mine; }
    else if (isNew(ownSave()) || (known && tie.sum === mine)) rival = { uid, o, sure: true }; else rival = { uid, o };
    pulled = !rival; settle();
  } catch (e) { cloudNote = 'Not synced yet. Check the internet.'; } finally { cloudBusy = false; cloudChanged(); }
  if (again) push();
}
// Take the cloud save, or ask which one to keep. Only between levels.
function settle() {
  if (user && !pulled && !rival && !cloudBusy) pull();
  if (!rival || room || !['title', 'settings', 'map'].includes(screenName)) return false; if (!user || user.uid !== rival.uid) { rival = null; return false; }
  if (rival.sure) { takeCloud(); return true; } askSave(); return true;
}
function keepOld() { try { localStorage.setItem(OLD, JSON.stringify(save)); } catch (e) {} }
function takeCloud() {
  const { uid, o } = rival, s = readSave(o), here = {}; for (const k of LOCAL) here[k] = save[k]; rival = null; keepOld(); const n = Object.assign(newSave(), s); n.lv = s.lv; upgradeSave(n); save = Object.assign(n, here); pulled = true; V.pet = null; setTie({ uid, at: o.at, sum: cloudSave() }); persist(); showTitle();
}
function askSave() {
  const s = readSave(rival.o), box = (k, t, x) => `<button data-a="${k}" class="pickme"><strong>${t}</strong><b>Level ${+x.night}</b><span>${icon('star', 24)}${+x.stars || 0} ${icon('coin', 24)}${+x.coins || 0} ${icon('trophy', 24)}${Object.keys(x.medals || {}).length}</span></button>`;
  show('which', `<div class="panel"><header><h2>Which progress do you want to keep?</h2></header><div class="two">${box('here', 'This device', save)}${box('there', 'Google account', s)}</div></div>`, { there: takeCloud, here: () => { const { uid, o } = rival; rival = null; try { localStorage.setItem(OLD, o.save); } catch (e) {} pulled = true; setTie({ uid, at: o.at, sum: '' }); showTitle(); push(); } }, 400);
}

const queuePush = () => { if (user && pulled) { clearTimeout(pushT); pushT = setTimeout(push, 2500); } };
async function push() {
  clearTimeout(pushT); if (!api || !user || !pulled || !tie || tie.uid !== user.uid || rival) return; if (cloudBusy) { pushT = setTimeout(push, 2500); return; }
  const text = cloudSave(), uid = user.uid; if (text === tie.sum) return; cloudBusy = true; const o = { save: text, at: Date.now() }; let clash = false;
  try { if (await api.write(uid, o, tie.at)) { setTie({ uid, at: o.at, sum: text }); cloudNote = ''; } else clash = true; } catch (e) { cloudNote = 'Not synced yet. Check the internet.'; } finally { cloudBusy = false; }
  if (clash) { pulled = false; pull(); }
}
function cloudRow() {
  if (room) return ''; if (!canCloud()) return '<p class="cloud"><span>Your progress is saved on this device only.</span></p>';
  if (user) return `<div class="cloud"><span>${icon('tick', 24)} Saved to ${esc(user.email)}${cloudNote ? '. ' + cloudNote : ''}</span><button data-a="gout">Sign out</button></div>`;
  return `<div class="cloud"><span>${cloudNote || 'Your progress is saved on this device only. Sign in to keep your levels and achievements.'}</span><button data-a="gin" ${api ? '' : 'disabled'}>Sign in with Google</button></div>`;
}
const cloudActs = {
  gin() { if (!api) return; cloudNote = ''; api.signIn().catch(e => { const c = String(e && e.code); cloudNote = /popup-closed|cancelled/.test(c) ? '' : /blocked/.test(c) ? 'Allow pop-ups for this page, then try again.' : 'Could not sign in. Try again.'; cloudChanged(); }); },
  async gout() { await push(); if (api) await api.signOut(); setTie(null); rival = null; pulled = false; cloudChanged(); }
};
document.addEventListener('visibilitychange', () => { if (document.hidden) push(); else if (user && !pulled && !rival) pull(); });
addEventListener('online', () => { if (user) { if (pulled) push(); else pull(); } else if (tie) wake(); });
if (tie) wake();
