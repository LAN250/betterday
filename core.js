/* BetterDay prototype — state, helpers, router, shared components */

/* ---------- Helpers ---------- */
const fmt = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad2 = n => String(n).padStart(2, '0');
const nowHM = () => { const d = new Date(); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mmss = s => pad2(Math.floor(s / 60)) + ':' + pad2(Math.floor(s % 60));

/* ---------- Habit catalogue ---------- */
const H = {
  water:    { name: 'Drink water', short: 'Water', unit: 'glasses', goal: 8, step: 1, min: 1, max: 20, color: '#2b6fc2', bg: '#e3f0fe', pill: '#14589f', cat: 'Health', tag: 'Hydrate' },
  walk:     { name: 'Walk', short: 'Walk', unit: 'steps', goal: 8000, step: 500, min: 1000, max: 30000, color: '#17866a', bg: '#def5ec', pill: '#0b6b55', cat: 'Fitness', tag: 'Move' },
  workout:  { name: 'Workout', short: 'Workout', unit: 'min', goal: 30, step: 5, min: 5, max: 180, color: '#5856b8', bg: '#ebebfc', pill: '#3f3fa8', cat: 'Fitness', tag: 'Get strong' },
  read:     { name: 'Read', short: 'Read', unit: 'min', goal: 20, step: 5, min: 5, max: 180, color: '#b5621c', bg: '#fceedd', pill: '#8a4a0b', cat: 'Mind', tag: 'Unwind' },
  meditate: { name: 'Meditate', short: 'Meditate', unit: 'min', goal: 10, step: 5, min: 5, max: 60, color: '#7f55be', bg: '#f1e8fc', pill: '#5f3a99', cat: 'Mind', tag: 'Calm mind' },
  stretch:  { name: 'Stretch', short: 'Stretch', unit: 'min', goal: 5, step: 5, min: 5, max: 60, color: '#b04670', bg: '#fce6ef', pill: '#8c2f55', cat: 'Fitness', tag: 'Loosen up' },
  sleep:    { name: 'Sleep', short: 'Sleep', unit: 'h', goal: 8, step: 1, min: 4, max: 12, color: '#4c55b8', bg: '#e6e9fb', pill: '#363e94', cat: 'Sleep', tag: 'Rest well' },
  journal:  { name: 'Journal', short: 'Journal', unit: 'min', goal: 5, step: 5, min: 5, max: 60, color: '#1a7d76', bg: '#ddf3f1', pill: '#11615b', cat: 'Mind', tag: 'Reflect' },
  breathing:{ name: 'Breathing', short: 'Breathing', unit: 'min', goal: 5, step: 5, min: 5, max: 30, color: '#2f7fa8', bg: '#e2f1f8', pill: '#1f6388', cat: 'Mind', tag: 'Reset' },
  screen:   { name: 'Screen-free hour', short: 'Screen-free', unit: 'h', goal: 1, step: 1, min: 1, max: 4, color: '#2b6fc2', bg: '#e3f0fe', pill: '#14589f', cat: 'Health', tag: 'Unplug' },
};
const meta = h => H[h.id] || H.water;
const hname = h => h.name || meta(h).name;
const unitLong = (id, v) => {
  const u = H[id].unit;
  if (u === 'glasses') return v === 1 ? 'glass' : 'glasses';
  if (u === 'steps') return 'steps';
  if (u === 'min') return 'minutes';
  return v === 1 ? 'hour' : 'hours';
};
const goalText = (id, g, long = false) => {
  const u = H[id].unit;
  if (u === 'glasses') return `${g} ${g === 1 ? 'glass' : 'glasses'}`;
  if (u === 'steps') return `${fmt(g)} steps`;
  if (u === 'min') return `${g} ${long ? 'minutes' : 'min'}`;
  return long ? `${g} ${g === 1 ? 'hour' : 'hours'}` : `${g} h`;
};
const progText = h => {
  const u = meta(h).unit;
  if (u === 'glasses') return `${h.value} of ${h.goal} glasses`;
  if (u === 'steps') return `${fmt(h.value)} of ${fmt(h.goal)} steps`;
  if (u === 'min') return `${h.value} of ${h.goal} min`;
  return `${h.value} of ${h.goal} h`;
};
const frac = h => clamp(h.goal ? h.value / h.goal : 0, 0, 1);
const isDone = h => h.value >= h.goal;

/* ---------- Visual building blocks ---------- */
const glyph = (id, size) => {
  const g = HABIT_GLYPHS[id] || HABIT_GLYPHS.water;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${g.vb} ${g.vb}" fill="none">${g.body}</svg>`;
};
const chip = (id, size, r = 12) =>
  `<div class="chip" style="width:${size}px;height:${size}px;border-radius:${r}px;background:${(H[id] || H.water).bg}">${glyph(id, size)}</div>`;
const scaleSvg = (s, size) => s.replace(/width="\d+(\.\d+)?" height="\d+(\.\d+)?"/, `width="${size}" height="${size}"`);
const ico34 = (k, size = 34) => scaleSvg(SETTINGS[k], size);

function ring(size, ratio, f, track, color, cls = '') {
  const R = size / 2, th = R * (1 - ratio), r = R - th / 2, C = 2 * Math.PI * r;
  const off = C * (1 - clamp(f, 0, 1));
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" class="${cls}">
    <circle cx="${R}" cy="${R}" r="${r}" fill="none" stroke="${track}" stroke-width="${th}"/>
    <circle class="rp" data-c="${C}" cx="${R}" cy="${R}" r="${r}" fill="none" stroke="${color}" stroke-width="${th}"
      stroke-dasharray="${C}" stroke-dashoffset="${off}" transform="rotate(-90 ${R} ${R})"
      style="transition:stroke-dashoffset .55s cubic-bezier(.2,.8,.2,1)${f <= 0 ? ';opacity:0' : ''}"/></svg>`;
}
const toggle = (on, action, extra = '') => `<button class="tg ${on ? 'on' : ''} ${extra}" data-a="${action}" aria-pressed="${on}"></button>`;
const back47 = (a = 'back') => `<button class="cb" data-a="${a}" aria-label="Back">${I.chevL}</button>`;
const opts47 = (a = 'options') => `<button class="cb" data-a="${a}" aria-label="Options">${I.dots}</button>`;
const back46 = (a = 'back') => `<button class="cb s46" data-a="${a}" aria-label="Back">${I.chevL}</button>`;
const close36 = (a = 'closeOverlay') => `<button class="cb s36" data-a="${a}" aria-label="Close">${I.x36}</button>`;
const stepBtn = (kind, a, v, cls = '', color = '') =>
  `<button class="step ${cls} ${kind === '+' ? 'p' : ''}" data-a="${a}" data-v="${v}" ${color ? `style="background:${color}"` : ''} aria-label="${kind === '+' ? 'Increase' : 'Decrease'}">${kind === '+' ? I.plusLine : I.minusLine}</button>`;
const statusBar = (light = false) =>
  `<div class="sb ${light ? 'light' : ''}"><div class="t">9:41</div><div class="ic">${I.signal}${I.wifi}${I.battery}</div></div>`;
const homeInd = (light = false) => `<div class="hi" ${light ? 'style="background:#fff"' : ''}></div>`;
const shead = (title, right = '') =>
  `<div class="shead">${back46()}<div class="h22">${title}</div></div>${right}`;

/* ---------- State ---------- */
const STORE = 'betterday-prototype-v1';
const HOURS = [142, 387, 246, 104, 180, 509, 462, 217, 142, 604, 849, 358, 35];

function seedReturning(base = {}) {
  return Object.assign(base, {
    authed: true, onboarded: true, firstDay: false,
    habits: [
      { id: 'water', goal: 8, value: 3, log: ['16:20', '12:35', '08:10'], days: [1, 1, 1, 1, 1, 1, 1], remind: true, time: '10:00' },
      { id: 'walk', goal: 8000, value: 4235, hours: HOURS.slice(), days: [1, 1, 1, 1, 1, 1, 1], remind: true, time: '12:30' },
      { id: 'workout', goal: 30, value: 0, days: [1, 1, 1, 1, 1, 0, 0], remind: true, time: '18:00' },
      { id: 'read', goal: 20, value: 0, days: [1, 1, 1, 1, 1, 1, 1], remind: true, time: '21:30' },
    ],
    streak: 7, readStreak: 5, completed: [], dayCompleteShown: false, newHabit: null,
  });
}
function defaultState() {
  const st = seedReturning({
    v: 1, authed: false, onboarded: false,
    user: { name: 'Davide', email: 'davide@example.com' },
    health: { connected: true, steps: true, workouts: true, mindful: true, sleep: false, wWater: true, wMindful: false, synced: 'just now' },
    notif: { allow: true, daily: true, evening: true, streak: true, weekly: false },
    privacy: { usage: false, personal: true },
    lang: 'English',
    recent: ['sleep', 'journal', 'stretch'],
    joined: false,
    workoutGoal: 30,
  });
  st.authed = false; st.onboarded = false;
  return st;
}
let S;
try { S = JSON.parse(localStorage.getItem(STORE)) || defaultState(); } catch (e) { S = defaultState(); }
if (!S || S.v !== 1) S = defaultState();
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} };
const snap = () => JSON.stringify(S);
const habit = id => S.habits.find(h => h.id === id);

/* Transient UI / form state (not persisted) */
const F = {
  signup: { name: '', email: '', pass: '', terms: true, errs: {} },
  signin: { email: '', pass: '', err: '' },
  forgot: { email: 'davide@example.com' },
  ob: { sel: ['water', 'walk', 'workout', 'read'], goals: {}, daily: true, evening: true, health: true },
  draft: null,
  edit: null,
  search: 'med',
  filter: 'All',
  profile: null,
  faq: -1,
  terms: 'Terms',
  weekOffset: 0,
  workoutType: 'Strength',
  note: '',
};
const ui = { sheet: null, modal: null, dialog: null, toast: null, fresh: false };

/* ---------- Router ---------- */
let stack = [{ n: 'launcher', p: {} }];
let anim = 'fade';
let lastKey = '';
const cur = () => stack[stack.length - 1];
function closeOverlays() { ui.sheet = ui.modal = ui.dialog = null; }
function nav() { ui.toast = null; }
function go(n, p = {}, how = 'push') { nav(); stack.push({ n, p }); anim = how; closeOverlays(); render(); }
function replace(n, p = {}, how = 'fade') { nav(); stack[stack.length - 1] = { n, p }; anim = how; closeOverlays(); render(); }
function reset(n, p = {}, how = 'fade') { nav(); stack = [{ n, p }]; anim = how; closeOverlays(); render(); }
function back() { if (stack.length > 1) { nav(); stack.pop(); anim = 'pop'; closeOverlays(); render(); } }
function backTo(n) { const i = stack.map(s => s.n).lastIndexOf(n); if (i >= 0) { nav(); stack = stack.slice(0, i + 1); anim = 'pop'; closeOverlays(); render(); } else reset(n); }

/* ---------- Overlays ---------- */
let toastTimer = null;
function toast(text, opts = {}) {
  ui.toast = { text, id: Date.now(), kind: opts.kind || 'home', icon: opts.icon !== false && (opts.kind || 'home') === 'home', undo: opts.undo || null, bold: opts.bold, fresh: true };
  clearTimeout(toastTimer);
  const id = ui.toast.id;
  toastTimer = setTimeout(() => { if (ui.toast && ui.toast.id === id) { ui.toast = null; render(); } }, opts.ms || 4000);
}
function openSheet(type, p = {}) { ui.sheet = { type, p }; ui.fresh = true; render(); }
function openModal(type, p = {}) { ui.modal = { type, p }; ui.fresh = true; render(); }
function openDialog(type, p = {}) { ui.dialog = { type, p }; ui.fresh = true; render(); }

function overlays() {
  let o = '';
  const f = ui.fresh;
  if (ui.sheet && SHEETS[ui.sheet.type]) o += `<div class="dim" data-a="closeOverlay" style="${f ? '' : 'animation:none'}"></div>` + SHEETS[ui.sheet.type](ui.sheet.p, f);
  if (ui.modal && MODALS[ui.modal.type]) o += `<div class="dim" data-a="closeOverlay" style="${f ? '' : 'animation:none'}"></div>` + MODALS[ui.modal.type](ui.modal.p, f);
  if (ui.dialog && DIALOGS[ui.dialog.type]) o += `<div class="dim" style="background:rgba(15,27,61,.5);${f ? '' : 'animation:none'}"></div>` + DIALOGS[ui.dialog.type](ui.dialog.p, f);
  if (ui.toast) {
    const t = ui.toast, k = t.kind;
    const pos = { top: 'top:56px', dark: 'top:794.3px', walk: 'top:710px', mid: 'top:650px' }[k] || 'top:729px';
    const cls = k === 'top' ? 'toast top' : k === 'dark' ? 'toast dark' : 'toast';
    o += `<div class="${cls}" style="${pos};${t.fresh ? '' : 'animation:none'}"><div class="l">${(t.icon || k === 'top') ? I.toastCheck : ''}<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${t.text}</span></div>${t.undo ? '<span class="u" data-a="undo">Undo</span>' : ''}</div>`;
    t.fresh = false;
  }
  ui.fresh = false;
  return o;
}

/* ---------- Render ---------- */
const root = () => document.getElementById('device');
function render() {
  const t = cur();
  const fn = SCREENS[t.n];
  if (!fn) { console.warn('Unknown screen', t.n); return; }
  let out = fn(t.p || {});
  if (typeof out === 'string') out = { html: out };
  const key = t.n + JSON.stringify(t.p || {});
  const el = root();
  const prevScroll = el.querySelector('.scroll');
  const keep = key === lastKey && prevScroll ? prevScroll.scrollTop : 0;
  const active = document.activeElement && document.activeElement.dataset && document.activeElement.dataset.m;
  const sel = active ? [document.activeElement.selectionStart, document.activeElement.selectionEnd] : null;
  el.innerHTML = `<div class="scr ${key !== lastKey ? 'enter-' + anim : ''}" style="${out.bg ? 'background:' + out.bg : ''}">${out.html}</div>${overlays()}${statusBar(out.light)}${out.noHI ? '' : homeInd(out.lightHI)}`;
  const sc = el.querySelector('.scroll');
  if (sc && keep) sc.scrollTop = keep;
  if (active) {
    const inp = el.querySelector(`[data-m="${active}"]`);
    if (inp) { inp.focus(); try { inp.setSelectionRange(sel[0], sel[1]); } catch (e) {} }
  }
  if (out.after) out.after(el);
  lastKey = key;
  save();
}
