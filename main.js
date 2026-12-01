/* BetterDay prototype — interactions, timers, boot */

/* Defaults for sheet steppers */
Object.assign(F, { addSteps: 1500, logType: 'Strength', logMin: 30, logTime: 20 });

/* ---------- Timers (workout / reading) ---------- */
let T = null;
const elapsed = () => (T ? (T.acc + (T.running ? Date.now() - T.start : 0)) / 1000 : 0);
setInterval(() => {
  if (!T || !T.running) return;
  const t = document.getElementById('tm-time');
  if (t) t.textContent = mmss(elapsed());
  const rp = document.querySelector('.tm-ring .rp');
  if (rp) {
    let f;
    if (T.kind === 'workout') f = elapsed() / (S.workoutGoal * 60);
    else { const h = habit(T.id); f = h ? (h.value * 60 + elapsed()) / (h.goal * 60) : 0; }
    const C = +rp.dataset.c; rp.style.opacity = 1; rp.setAttribute('stroke-dashoffset', C * (1 - clamp(f, 0, 1)));
  }
}, 250);

/* ---------- Habit mutations ---------- */
let dcTimer = null;
function afterChange(h, wasDone) {
  const nowDone = isDone(h);
  if (!wasDone && nowDone) { S.completed = S.completed.filter(x => x !== h.id).concat(h.id); }
  if (wasDone && !nowDone) { S.completed = S.completed.filter(x => x !== h.id); }
  const all = S.habits.length && S.habits.every(isDone);
  if (all && !S.dayCompleteShown) {
    S.dayCompleteShown = true; S.streak += 1;
    clearTimeout(dcTimer);
    dcTimer = setTimeout(() => { if (S.habits.every(isDone) && S.dayCompleteShown && cur().n !== 'dayComplete') go('dayComplete', {}, 'fade'); }, 1300);
  } else if (!all && S.dayCompleteShown) { S.dayCompleteShown = false; S.streak = Math.max(0, S.streak - 1); }
}
const kindFor = n => ({ water: 'dark', walk: 'walk', workout: 'mid', timed: 'mid', week: 'mid' }[n] || 'home');
function addValue(id, amount, label) {
  const h = habit(id); if (!h) return;
  const s = snap(), was = isDone(h);
  h.value = Math.max(0, h.value + amount);
  if (id === 'water' && amount > 0) { h.log = h.log || []; for (let i = 0; i < amount; i++) h.log.unshift(nowHM()); }
  if (id === 'walk' && amount > 0) { h.hours = h.hours || HOURS.slice(); h.hours[h.hours.length - 1] += amount; }
  afterChange(h, was);
  const k = kindFor(cur().n);
  toast(!was && isDone(h) ? `${esc(hname(h))} completed` : label, { kind: k, undo: s });
  render();
}
function removeHabit(id, how) {
  const h = habit(id); if (!h) return;
  const s = snap(), nm = hname(h);
  S.habits = S.habits.filter(x => x.id !== id);
  S.completed = S.completed.filter(x => x !== id);
  if (S.newHabit === id) S.newHabit = null;
  if (S.habits.length && S.habits.every(isDone) && !S.dayCompleteShown) { S.dayCompleteShown = true; S.streak += 1; }
  ui.dialog = null; F.edit = null;
  reset('home', {}, 'pop');
  toast(`${esc(nm)} ${how === 'archive' ? 'archived' : 'removed from today'}`, { undo: s });
  render();
}
function addHabitNow(id, opts = {}) {
  const d = Object.assign({ goal: H[id].goal, repeat: 'Every day', remind: true, time: '21:15' }, opts);
  const days = d.repeat === 'Weekdays' ? [1, 1, 1, 1, 1, 0, 0] : d.repeat === 'Weekends' ? [0, 0, 0, 0, 0, 1, 1] : [1, 1, 1, 1, 1, 1, 1];
  S.habits.push({ id, goal: d.goal, value: 0, days, remind: d.remind, time: d.time });
  S.newHabit = id;
  if (S.dayCompleteShown) { S.dayCompleteShown = false; S.streak = Math.max(0, S.streak - 1); }
}
const FLOW = ['addChoose', 'addGoal', 'addRemind', 'addReview'];
function exitFlow() { while (stack.length > 1 && FLOW.includes(cur().n)) stack.pop(); anim = 'pop'; closeOverlays(); render(); }
const validEmail = e => /^\S+@\S+\.\S+$/.test(e.trim());

function firstDayState(sel = ['water', 'walk', 'workout', 'read'], goals = {}) {
  S.habits = sel.map(id => ({ id, goal: goals[id] ?? H[id].goal, value: 0, log: [], hours: id === 'walk' ? HOURS.map(() => 0) : undefined, days: [1, 1, 1, 1, 1, 1, 1], remind: true, time: { water: '10:00', walk: '12:30', workout: '18:00', read: '21:30' }[id] || '21:15' }));
  Object.assign(S, { authed: true, onboarded: true, firstDay: true, streak: 0, readStreak: 0, completed: [], dayCompleteShown: false, newHabit: null });
}

/* ---------- Actions ---------- */
const A = {
  back, go: v => go(v), replace: v => replace(v, {}, 'push'), backTo: v => { const i = stack.map(s => s.n).lastIndexOf(v); i >= 0 ? backTo(v) : go(v, {}, 'pop'); },
  tab: v => reset(v, {}, 'fade'),
  closeOverlay: () => { closeOverlays(); render(); },
  undo: () => { if (ui.toast && ui.toast.undo) { S = JSON.parse(ui.toast.undo); clearTimeout(dcTimer); ui.toast = null; render(); } },
  toastMsg: v => { toast(esc(v), { kind: kindFor(cur().n), icon: false }); render(); },
  sheet: v => { if (v === 'logTime') F.logTime = cur().p.id === 'read' ? 20 : H[cur().p.id].unit === 'h' ? 1 : H[cur().p.id].goal; if (v === 'addSteps') F.addSteps = 1500; if (v === 'logSession') { F.logMin = 30; F.logType = F.workoutType === 'Other' ? 'Strength' : F.workoutType; } openSheet(v); },
  dialog: v => openDialog(v),

  /* launch & auth */
  openApp: () => { stack = [{ n: 'launcher' }]; go('splash', {}, 'zoom'); },
  oauth: v => openSheet('oauth', { provider: v }),
  oauthContinue: () => { F.ob = { sel: ['water', 'walk', 'workout', 'read'], goals: {}, daily: true, evening: true, health: true }; closeOverlays(); go('obHabits'); },
  oauthOther: () => { closeOverlays(); go('signup'); },
  toggleTerms: () => { F.signup.terms = !F.signup.terms; delete F.signup.errs.terms; render(); },
  signupSubmit: () => {
    const f = F.signup, e = {};
    if (!f.name.trim()) e.name = 'Enter your first name.';
    if (!validEmail(f.email)) e.email = 'Enter a valid email address.';
    if (f.pass.length < 8) e.pass = 'Use at least 8 characters.';
    if (!f.terms) e.terms = 1;
    f.errs = e;
    if (Object.keys(e).length) return render();
    S.user = { name: f.name.trim(), email: f.email.trim() };
    F.ob = { sel: ['water', 'walk', 'workout', 'read'], goals: {}, daily: true, evening: true, health: true };
    go('obHabits');
  },
  signinSubmit: () => {
    const f = F.signin;
    if (!validEmail(f.email)) f.err = 'Enter the email you signed up with.';
    else if (f.pass.length < 8) f.err = "That password doesn't match this email.";
    else { f.err = ''; seedReturning(S); S.user.email = f.email.trim(); f.pass = ''; reset('home', {}, 'fade'); return; }
    render();
  },
  sendReset: () => { if (!validEmail(F.forgot.email)) { toast('Enter a valid email address', { icon: false, kind: 'home' }); return render(); } go('checkEmail'); },

  /* onboarding */
  obToggle: v => { const s = F.ob.sel; F.ob.sel = s.includes(v) ? s.filter(x => x !== v) : OB_HABITS.filter(x => x === v || s.includes(x)); render(); },
  obNext: v => go(v === '2' ? 'obGoals' : 'obReminders'),
  obSkip: v => { if (v === '1') { if (!F.ob.sel.length) F.ob.sel = ['water', 'walk', 'workout', 'read']; go('obGoals'); } else if (v === '2') go('obReminders'); else A.obFinish('0'); },
  obGoal: v => { const [id, d] = v.split(':'), m = H[id], g = F.ob.goals[id] ?? m.goal; F.ob.goals[id] = clamp(g + (d === '+' ? m.step : -m.step), m.min, m.max); render(); },
  obToggleOpt: v => { F.ob[v] = !F.ob[v]; render(); },
  obFinish: v => {
    firstDayState(F.ob.sel, F.ob.goals);
    Object.assign(S.notif, { allow: v === '1', daily: F.ob.daily, evening: F.ob.evening });
    S.health.connected = F.ob.health;
    go('allSet');
  },
  goHome: () => reset('home', {}, 'fade'),

  /* home */
  openHabit: v => ({ water: () => go('water'), walk: () => go('walk'), workout: () => go('workout') }[v] || (() => go('timed', { id: v })))(),
  toggleDone: v => {
    const h = habit(v); if (!h) return;
    const s = snap(), was = isDone(h);
    if (!was) { h.prev = h.value; h.value = h.goal; if (v === 'water') { h.log = h.log || []; h.log.unshift(nowHM()); } }
    else h.value = h.prev != null && h.prev < h.goal ? h.prev : 0;
    afterChange(h, was);
    if (!was) toast(`${esc(hname(h))} completed`, { undo: s });
    render();
  },
  daySummary: v => openSheet('daySummary', { day: v }),
  seeWeek: () => { closeOverlays(); cur().n === 'week' ? render() : go('week'); },
  weekNav: v => { F.weekOffset = Math.min(0, F.weekOffset + +v); render(); },

  /* habit editing */
  options: () => { const t = cur(); A.editHabit(t.p.id || t.n); },
  editHabit: v => { const h = habit(v); if (!h) return; F.edit = { id: v, name: hname(h), goal: h.goal, days: (h.days || [1, 1, 1, 1, 1, 1, 1]).slice(), remind: h.remind !== false, time: h.time || '10:00' }; go('editHabit'); },
  editGoal: v => { const e = F.edit, m = H[e.id]; e.goal = clamp(e.goal + +v, m.min, m.max); render(); },
  editDay: v => { F.edit.days[+v] = F.edit.days[+v] ? 0 : 1; render(); },
  editRemind: () => { F.edit.remind = !F.edit.remind; render(); },
  editSave: () => {
    const e = F.edit, h = habit(e.id); if (!h) return back();
    const nm = e.name.trim();
    h.name = nm && nm !== H[e.id].name ? nm : undefined;
    const was = isDone(h); h.goal = e.goal; h.days = e.days; h.remind = e.remind; h.time = e.time;
    afterChange(h, was); back(); toast('Changes saved', { kind: kindFor(cur().n) }); render();
  },
  archiveHabit: () => removeHabit(F.edit.id, 'archive'),
  deleteHabit: () => removeHabit(F.edit.id, 'delete'),

  /* water */
  water: v => {
    const h = habit('water');
    if (+v > 0) addValue('water', 1, '+1 glass logged');
    else if (h.value > 0) { const was = isDone(h); h.value -= 1; (h.log || []).shift(); afterChange(h, was); render(); }
  },

  /* walk & Apple Health */
  sync: () => {
    if (!S.health.connected) return openModal('health');
    if (ui.syncing) return;
    ui.syncing = true; render();
    setTimeout(() => { ui.syncing = false; S.health.synced = 'just now'; const n = 120 + Math.round(Math.random() * 330); addValue('walk', n, `Synced · +${fmt(n)} steps`); }, 1100);
  },
  healthModal: () => openModal('health'),
  healthConnect: () => { S.health.connected = true; S.health.synced = 'just now'; closeOverlays(); toast('Apple Health connected', { kind: kindFor(cur().n) }); render(); },
  healthDisconnect: () => { S.health.connected = false; toast('Apple Health disconnected', { icon: false }); render(); },
  health: v => { S.health[v] = !S.health[v]; render(); },
  addStepsN: v => { F.addSteps = clamp(F.addSteps + +v, 500, 20000); render(); },
  addStepsSave: () => { const n = F.addSteps; closeOverlays(); addValue('walk', n, `+${fmt(n)} steps added`); },

  /* workout */
  wType: v => { F.workoutType = v; render(); },
  wGoal: v => { S.workoutGoal = clamp(S.workoutGoal + +v, 5, 120); render(); },
  wStart: () => { T = { kind: 'workout', type: F.workoutType, acc: 0, start: Date.now(), running: true }; go('workoutLive', {}, 'push'); },
  tPause: () => { if (!T) return; if (T.running) { T.acc += Date.now() - T.start; T.running = false; } else { T.start = Date.now(); T.running = true; } render(); },
  ff: () => { if (T) { T.acc += 5 * 60 * 1000; render(); } },
  wFinish: () => { const secs = Math.round(elapsed()), type = T ? T.type : 'Strength'; T = null; F.note = ''; replace('workoutDone', { secs, type, goal: S.workoutGoal }, 'fade'); },
  wDone: () => {
    const p = cur().p, mins = p.secs >= 30 ? Math.max(1, Math.round(p.secs / 60)) : 0;
    const h = habit('workout'); const s = snap(), was = h ? isDone(h) : false;
    if (h && mins) { h.value += mins; afterChange(h, was); }
    if (h && isDone(h)) { reset('home', {}, 'fade'); toast(was ? `+${mins} min logged` : 'Workout completed', { undo: s }); }
    else { backTo('workout'); if (mins) toast(`+${mins} min logged`, { kind: 'mid', undo: s }); }
    render();
  },
  logType: v => { F.logType = v; render(); },
  logMin: v => { F.logMin = clamp(F.logMin + +v, 5, 180); render(); },
  logSave: () => { closeOverlays(); addValue('workout', F.logMin, `+${F.logMin} min logged`); },

  /* read & timed habits */
  timedAdd: v => { const id = cur().p.id; addValue(id, +v, `+${v} ${H[id].unit === 'h' ? 'h' : 'min'} logged`); },
  logTimeN: v => { F.logTime = Math.max(1, F.logTime + +v); render(); },
  logTimeSet: v => { F.logTime = +v; render(); },
  logTimeSave: () => { const id = cur().p.id, n = F.logTime; closeOverlays(); addValue(id, n, `+${n} ${H[id].unit === 'h' ? 'h' : 'min'} logged`); },
  tStart: v => { T = { kind: 'timed', id: v, acc: 0, start: Date.now(), running: true }; go('timer', { id: v }, 'push'); },
  tFinish: () => { const secs = elapsed(), id = T ? T.id : cur().p.id; T = null; const mins = secs >= 30 ? Math.max(1, Math.round(secs / 60)) : 0; back(); if (mins) addValue(id, mins, `+${mins} min logged`); },

  /* add habit flow */
  addHabit: () => { F.draft = { id: null, goal: 10, repeat: 'Every day', remind: true, time: '21:15' }; go('addChoose'); },
  startAdd: v => { if (habit(v)) return A.openHabit(v); F.draft = { id: v, goal: H[v].goal, repeat: 'Every day', remind: true, time: '21:15' }; go('addGoal'); },
  addPick: v => { F.draft.id = v; F.draft.goal = H[v].goal; render(); },
  addStep: v => go(v),
  addReuse: () => { if (habit('meditate')) return A.toastMsg('Meditate is already in your day'); F.draft = { id: 'meditate', goal: 10, repeat: 'Weekdays', remind: true, time: '21:15' }; go('addReview'); },
  draftGoal: v => { F.draft.goal = +v; render(); },
  draftRepeat: v => { F.draft.repeat = v; render(); },
  draftRemind: () => { F.draft.remind = !F.draft.remind; render(); },
  draftTime: v => { F.draft.time = v; render(); },
  exitAdd: exitFlow,
  addSave: () => {
    const d = F.draft; if (habit(d.id)) return A.toastMsg(`${H[d.id].name} is already in your day`);
    const s = snap(); addHabitNow(d.id, d);
    reset('home', {}, 'fade');
    toast(`${H[d.id].name} added to today`, { kind: 'top', undo: s });
    render();
  },
  quickAdd: v => {
    if (habit(v)) return A.toastMsg(`${H[v].name} is already in your day`);
    const s = snap(); addHabitNow(v);
    if (cur().n === 'suggestions') { reset('home', {}, 'fade'); toast(`${H[v].name} added to today`, { kind: 'top', undo: s }); }
    else toast(`${H[v].name} added to today`, { undo: s });
    render();
  },

  /* explore & search */
  filter: v => { F.filter = v; render(); },
  joinProgram: () => { const s = snap(); S.joined = true; if (!habit('water')) addHabitNow('water'); toast('You joined Hydration reset', { kind: cur().n === 'program' ? 'mid' : 'home', undo: s }); render(); },
  leaveProgram: () => { S.joined = false; toast('You left the program', { icon: false, kind: 'mid' }); render(); },
  recent: v => { F.search = v; render(); },
  recentDel: v => { S.recent.splice(+v, 1); render(); },

  /* profile & settings */
  editProfile: () => { F.profile = { name: S.user.name, email: S.user.email }; go('editProfile'); },
  profileSave: () => {
    const p = F.profile;
    if (!p.name.trim()) return A.toastMsg('Enter your first name');
    if (!validEmail(p.email)) return A.toastMsg('Enter a valid email address');
    S.user = { name: p.name.trim(), email: p.email.trim() }; back(); toast('Profile updated'); render();
  },
  notif: v => { S.notif[v] = !S.notif[v]; render(); },
  lang: v => { S.lang = v; toast(v === 'English' ? 'Language set to English' : `${v} selected · this prototype stays in English`, { icon: v === 'English' }); render(); },
  privacy: v => { S.privacy[v] = !S.privacy[v]; render(); },
  faq: v => { F.faq = F.faq === +v ? -1 : +v; render(); },
  copyMail: () => { const done = m => { toast(m); render(); }; try { navigator.clipboard.writeText('support@betterday.app').then(() => done('Email address copied'), () => done('support@betterday.app')); } catch (e) { done('support@betterday.app'); } },
  termsTab: v => { F.terms = v; render(); },
  signOut: () => { S.authed = false; F.signin = { email: S.user.email, pass: '', err: '' }; T = null; reset('welcome', {}, 'fade'); },
  deleteAccount: () => { S = defaultState(); T = null; reset('welcome', {}, 'fade'); toast('Your account was deleted', { icon: false }); render(); },
};

/* ---------- Event wiring ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || !document.getElementById('device').contains(el)) return;
  const fn = A[el.dataset.a];
  if (fn) { e.preventDefault(); e.stopPropagation(); fn(el.dataset.v, el); }
});
document.addEventListener('input', e => {
  const el = e.target, m = el.dataset && el.dataset.m; if (!m) return;
  const [a, b] = m.split('.');
  if (b) F[a][b] = el.value; else F[a] = el.value;
  if (a === 'signup' && F.signup.errs[b]) { delete F.signup.errs[b]; el.classList.remove('err'); const n = el.nextElementSibling; if (n && n.classList.contains('errtxt')) n.remove(); }
  if (a === 'signin' && F.signin.err) { F.signin.err = ''; el.classList.remove('err'); }
  if (a === 'search') { const r = document.getElementById('results'); if (r) r.innerHTML = searchResults(); }
  if (a === 'profile' && b === 'name') { const av = document.getElementById('ep-av'); if (av) av.textContent = (el.value || 'D')[0]; }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (ui.sheet || ui.modal || ui.dialog)) { closeOverlays(); render(); }
  if (e.key !== 'Enter') return;
  const m = e.target.dataset && e.target.dataset.m; if (!m) return;
  if (m.startsWith('signin')) A.signinSubmit();
  else if (m.startsWith('signup')) A.signupSubmit();
  else if (m === 'search' && F.search.trim()) { const q = F.search.trim().toLowerCase(); S.recent = [q].concat(S.recent.filter(r => r !== q)).slice(0, 5); render(); }
});

/* ---------- Device scaling & demo panel ---------- */
function fit() {
  const st = document.querySelector('.stage'), dev = document.getElementById('device');
  const bare = innerWidth < 700;
  st.classList.toggle('bare', bare);
  const panelW = innerWidth > 1000 ? 308 : 0;
  const sc = bare ? Math.min(innerWidth / 402, innerHeight / 874)
    : Math.min((innerHeight - 56) / 900, (innerWidth - panelW - 48) / 428, 1.1);
  dev.style.transform = `scale(${sc})`;
  dev.style.margin = bare ? `${(874 * sc - 874) / 2}px ${(402 * sc - 402) / 2}px` : `0 ${(402 * sc - 402) / 2}px`;
}
addEventListener('resize', fit);

const ensureReturning = () => { if (!S.authed || S.firstDay || !S.habits.length) seedReturning(S); };
const JUMPS = [
  ['Lancement', [
    ['Écran d’accueil iPhone', () => reset('launcher')],
    ['Welcome', () => reset('welcome')],
    ['Créer un compte', () => { reset('welcome'); go('signup'); }],
    ['Se connecter', () => { reset('welcome'); go('signin'); }],
    ['Onboarding', () => { F.ob = { sel: ['water', 'walk', 'workout', 'read'], goals: {}, daily: true, evening: true, health: true }; reset('welcome'); go('obHabits'); }],
  ]],
  ['Aujourd’hui', [
    ['Home · premier jour', () => { firstDayState(); reset('home'); }],
    ['Home · utilisateur régulier', () => { seedReturning(S); reset('home'); }],
    ['Drink water', () => { ensureReturning(); reset('home'); go('water'); }],
    ['Walk', () => { ensureReturning(); reset('home'); go('walk'); }],
    ['Workout', () => { ensureReturning(); reset('home'); go('workout'); }],
    ['Read', () => { ensureReturning(); reset('home'); go('timed', { id: 'read' }); }],
    ['This week', () => { ensureReturning(); reset('home'); go('week'); }],
    ['Ajouter une habitude', () => { ensureReturning(); reset('home'); A.addHabit(); }],
  ]],
  ['Onglets', [
    ['Progress', () => { ensureReturning(); reset('progress'); }],
    ['Explore', () => { ensureReturning(); reset('explore'); }],
    ['Profile & réglages', () => { ensureReturning(); reset('profile'); }],
  ]],
];
function buildPanel() {
  const p = document.getElementById('panel'); if (!p) return;
  p.innerHTML = `<h1>BetterDay</h1><p>Prototype fonctionnel reproduit depuis la maquette Figma. Tout est cliquable ; les données restent dans ce navigateur.</p>
    ${JUMPS.map(([g, items], gi) => `<div class="grp">${g}</div>${items.map((it, i) => `<a data-j="${gi}.${i}">${it[0]}</a>`).join('')}`).join('')}
    <button class="reset" id="resetProto">Réinitialiser le prototype</button>`;
  p.addEventListener('click', e => {
    const a = e.target.closest('[data-j]');
    if (a) { const [g, i] = a.dataset.j.split('.').map(Number); T = null; JUMPS[g][1][i][1](); }
    if (e.target.id === 'resetProto') { S = defaultState(); T = null; F.weekOffset = 0; reset('launcher'); }
  });
}

buildPanel();
fit();
render();
