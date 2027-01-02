// Synchronisatie met Firebase (optioneel).
// Zonder configuratie in firebase-config.js blijft de app volledig lokaal werken.
import cfg from './firebase-config.js';

const T = window.TS;
const $ = id => document.getElementById(id);
const DEV_KEY = 'training-dev';
let dev = localStorage.getItem(DEV_KEY);
if (!dev) { dev = Math.random().toString(36).slice(2, 10); try { localStorage.setItem(DEV_KEY, dev); } catch (e) {} }

const ui = { state: T.demo ? 'demo' : cfg ? 'loading' : 'off', user: null, msg: '', last: null, choice: null };
function draw() {
  const card = $('syncCard'); if (!card) return;
  const st = $('syncStatus'), btn = $('syncBtn'), out = $('syncOut'), ch = $('syncChoice');
  out.hidden = true; ch.hidden = true; btn.hidden = false;
  if (ui.state === 'demo') {
    st.textContent = 'Synchroniseren staat stil zolang je testdata toont.'; btn.hidden = true;
  } else if (ui.state === 'off') {
    st.textContent = 'Nog niet ingesteld. De app bewaart alles alleen op dit toestel.';
    btn.hidden = true;
  } else if (ui.state === 'loading') {
    st.textContent = 'Bezig met laden…'; btn.hidden = true;
  } else if (!ui.user) {
    st.textContent = ui.msg || 'Meld je aan om je trainingen op al je toestellen te zien. Zonder aanmelden blijft alles op dit toestel.';
    btn.textContent = 'Aanmelden met Google'; btn.dataset.a = 'in';
  } else {
    st.textContent = `Aangemeld als ${ui.user.email || ui.user.displayName || 'gebruiker'}.` +
      (ui.last ? ` Laatst gesynchroniseerd om ${ui.last.toLocaleTimeString('nl-BE', { hour: '2-digit', minute: '2-digit' })}.` : '') +
      (ui.msg ? ' ' + ui.msg : '');
    btn.textContent = 'Afmelden'; btn.dataset.a = 'out';
    if (ui.choice) {
      ch.hidden = false;
      $('syncChoiceTxt').textContent = `Er staan al gegevens in je account (laatst gewijzigd ${fmt(ui.choice.remote._t)}). Op dit toestel staan ook gegevens (laatst gewijzigd ${fmt(T.get()._t)}). Welke wil je houden?`;
    }
  }
  const dot = $('syncDot'); if (dot) { dot.hidden = !ui.user; dot.classList.toggle('off', !navigator.onLine); dot.title = navigator.onLine ? 'Gesynchroniseerd met je account' : 'Offline: wijzigingen worden later gesynchroniseerd'; }
}
const fmt = t => t ? new Date(t).toLocaleString('nl-BE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : 'onbekend';
T.onSettings = draw;
draw();

if (cfg && !T.demo) start().catch(err => { console.error(err); ui.state = 'ready'; ui.msg = 'Synchronisatie kon niet starten.'; draw(); });

async function start() {
  const { initializeApp } = await import('./vendor/firebase/firebase-app.js');
  const A = await import('./vendor/firebase/firebase-auth.js');
  const F = await import('./vendor/firebase/firebase-firestore.js');
  const app = initializeApp(cfg);
  const auth = A.initializeAuth(app, { persistence: [A.indexedDBLocalPersistence, A.browserLocalPersistence], popupRedirectResolver: A.browserPopupRedirectResolver });
  const db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  let ref = null, unsub = null, timer = null, applying = false;

  const local = () => T.get();
  const hasData = s => (s.weeks && s.weeks.some(Boolean)) || Object.keys(s.checks || {}).length > 0 || (s.tpls || []).some(t => t.days.some(L => L.length));
  const snapshot = () => { const s = JSON.parse(JSON.stringify(local())); delete s._synced; return s; };

  async function push() {
    if (!ref || ui.choice) return;
    const s = snapshot();
    await F.setDoc(ref, { s: JSON.stringify(s), _t: s._t || Date.now(), dev, at: F.serverTimestamp() });
    T.mark(s._t); ui.last = new Date(); ui.msg = ''; draw();
  }
  T.push = () => { if (!ref || applying) return; clearTimeout(timer); timer = setTimeout(() => push().catch(e => { console.error(e); ui.msg = 'Opslaan in je account mislukte; we proberen het opnieuw bij de volgende wijziging.'; draw(); }), 1200); };

  function useRemote(r) { applying = true; T.replace(JSON.parse(r.s), r._t); applying = false; ui.last = new Date(); }

  async function onUser(u) {
    ui.user = u; ui.state = 'ready'; ui.choice = null;
    if (unsub) { unsub(); unsub = null; } ref = null;
    if (!u) { draw(); return; }
    ref = F.doc(db, 'users', u.uid);
    const snap = await F.getDoc(ref);
    const L = local();
    if (!snap.exists()) { await push(); }
    else {
      const r = snap.data();
      if (r._t === L._t) { ui.last = new Date(); }
      else if (!hasData(L)) useRemote(r);                          // niets op dit toestel
      else if (L._synced === r._t) await push();                 // alleen hier gewijzigd sinds vorige sync
      else if (L._synced && r._t > L._synced && (L._t || 0) <= L._synced) useRemote(r);
      else ui.choice = { remote: r };                            // beide kanten gewijzigd: laat kiezen
    }
    draw();
    unsub = F.onSnapshot(ref, d => {
      if (!d.exists() || d.metadata.hasPendingWrites || ui.choice) return;
      const r = d.data();
      if (r.dev !== dev && r._t > (local()._t || 0)) { useRemote(r); draw(); }
    });
  }
  A.onAuthStateChanged(auth, u => onUser(u).catch(e => { console.error(e); ui.msg = 'Je gegevens konden niet geladen worden.'; draw(); }));
  A.getRedirectResult(auth).catch(() => {});

  $('syncBtn').addEventListener('click', async () => {
    if ($('syncBtn').dataset.a === 'out') { await A.signOut(auth); ui.last = null; draw(); return; }
    const p = new A.GoogleAuthProvider();
    try { await A.signInWithPopup(auth, p); }
    catch (e) {
      if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) { try { await A.signInWithRedirect(auth, p); return; } catch (e2) { e = e2; } }
      if (e.code !== 'auth/popup-closed-by-user') { ui.msg = e.code === 'auth/unauthorized-domain' ? 'Dit adres is nog niet toegelaten in Firebase (Authentication → Settings → Authorized domains).' : 'Aanmelden mislukte (' + (e.code || 'fout') + ').'; draw(); }
    }
  });
  $('syncUseRemote').addEventListener('click', () => { const r = ui.choice?.remote; ui.choice = null; if (r) useRemote(r); draw(); });
  $('syncUseLocal').addEventListener('click', () => { ui.choice = null; push().catch(console.error); draw(); });
  addEventListener('online', draw); addEventListener('offline', draw);
}
