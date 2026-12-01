/* BetterDay prototype — Home & habit screens (Figma 10–14, 19–52) */

/* ---------- Home logic ---------- */
function greeting() {
  const hs = S.habits, all = hs.length && hs.every(isDone);
  if (all) return `Nice work, ${esc(S.user.name)}`;
  if (S.firstDay) return `Welcome, ${esc(S.user.name)}`;
  const hr = new Date().getHours();
  return `Good ${hr < 12 ? 'morning' : hr < 18 ? 'afternoon' : 'evening'}, ${esc(S.user.name)}`;
}
const remainText = h => {
  const r = h.goal - h.value, u = meta(h).unit;
  if (u === 'glasses') return `${r} ${r === 1 ? 'glass' : 'glasses'}`;
  if (u === 'steps') return `${fmt(r)} steps`;
  if (u === 'min') return `${r} min of ${hname(h).toLowerCase()}`;
  return `${r} h of ${hname(h).toLowerCase()}`;
};
function summary() {
  const hs = S.habits, n = hs.length, done = hs.filter(isDone).length;
  const pct = n ? Math.round(hs.reduce((a, h) => a + frac(h), 0) / n * 100) : 0;
  const all = n > 0 && done === n;
  let title = `${done} of ${n} done`, sub;
  const next = hs.find(h => !isDone(h));
  const shortN = h => (H[h.id] && !h.name ? H[h.id].short : hname(h));
  if (!n) { title = 'No habits yet'; sub = 'Add a habit to start your day.'; }
  else if (all) sub = 'Everything done. See you tomorrow.';
  else if (S.firstDay && done === 0) { title = 'Your first day'; sub = `${n} habit${n > 1 ? 's' : ''} ready. Start with ${hs[0].id === 'water' ? 'a glass of water' : hname(hs[0]).toLowerCase()}.`; }
  else if (S.newHabit && habit(S.newHabit) && done === 0) sub = 'Your new habit starts today.';
  else if (S.firstDay) sub = done === 1 ? `Nice start. ${n - done} habits to go.` : `${n - done} habit${n - done > 1 ? 's' : ''} to go. Keep it up.`;
  else if (done > 0) {
    const last = habit(S.completed[S.completed.length - 1]) || hs.find(isDone);
    sub = `${shortN(last)} done. ${shortN(next)} is next.`;
  } else {
    const prog = hs.filter(h => h.value > 0 && !isDone(h)).slice(0, 2);
    sub = prog.length ? prog.map(remainText).join(' and ') + ' to go' : `Start with ${hname(next).toLowerCase()}.`;
  }
  return { pct, title, sub, all, done, n };
}
const BASE_DAYS = { mon: { water: '8 of 8 glasses', walk: '8 512 steps', workout: '31 min', read: '20 min' }, tue: { water: '8 of 8 glasses', walk: '9 132 steps', workout: '34 min', read: '22 min' } };
function weekStrip() {
  const s = summary();
  const past = S.firstDay ? [false, false] : [true, true];
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => {
    let dot, lab = '', cls = '';
    if (i < 2) { dot = past[i] ? I.dayDone : '<div class="dot36"></div>'; if (past[i]) cls = 'click'; }
    else if (i === 2) { dot = s.all ? I.dayDone : '<div class="dot36 today"></div>'; lab = s.all ? '' : 'style="color:var(--blue);font-weight:600"'; cls = 'click'; }
    else dot = '<div class="dot36"></div>';
    return `<div class="day ${cls}" ${cls ? `data-a="daySummary" data-v="${i}"` : ''}><span ${lab}>${d}</span>${dot}</div>`;
  }).join('');
}
const weekDoneCount = () => (S.firstDay ? 0 : 2) + (summary().all ? 1 : 0);

function habitRow(h, last) {
  const m = meta(h), done = isDone(h), isNew = S.newHabit === h.id;
  if (isNew) {
    return `<div class="hrow new" data-a="openHabit" data-v="${h.id}">
      ${chip(h.id, 44)}
      <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:4px">
        <div style="display:flex;align-items:center;gap:8px"><span class="t17s">${esc(hname(h))}</span><span class="newb">New</span></div>
        <div class="t13">${progText(h)}</div>
        <div style="font:500 12px/15px var(--f);color:var(--mut)">${repeatLabel(h.days)}${h.remind ? ` · Reminder ${h.time}` : ''}</div>
      </div>
      <button class="chk" data-a="toggleDone" data-v="${h.id}" aria-label="Mark done">${done ? I.checkOn : `<span style="width:28px;height:28px;border-radius:50%;border:2px solid #c9d3e3"></span>`}</button></div>`;
  }
  return `<div class="hrow" data-a="openHabit" data-v="${h.id}">
    ${chip(h.id, 44)}
    <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:6px">
      <div class="t17s" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(hname(h))}</div>
      <div class="t13">${progText(h)}</div>
      <div class="bar"><i style="width:${frac(h) * 100}%;background:${m.color}"></i></div>
    </div>
    <button class="chk" data-a="toggleDone" data-v="${h.id}" aria-label="${done ? 'Mark not done' : 'Mark done'}">${done ? I.checkOn : I.checkOff}</button></div>`;
}
const repeatLabel = d => { const n = (d || []).filter(Boolean).length; if (n === 7) return 'Every day'; if (n === 5 && d[0] && d[4] && !d[5]) return 'Weekdays'; if (n === 2 && d[5] && d[6]) return 'Weekends'; return `${n} days a week`; };

const tabBar = on => `<nav class="tabbar"><div class="tabs">
  ${[['home', 'Home', 'tabHome'], ['progress', 'Progress', 'tabProgress'], ['explore', 'Explore', 'tabExplore'], ['profile', 'Profile', 'tabProfile']].map(([k, l, ic]) =>
    `<button class="tab ${on === k ? 'on' : ''}" data-a="tab" data-v="${k}">${I[ic]}<span>${l}</span></button>`).join('')}
  </div></nav>`;

/* 10–14, 19–25, 27, 46, 52 — Home (all states are live) */
SCREENS.home = () => {
  const s = summary();
  const sugg = ['meditate', 'stretch', 'sleep', 'journal', 'breathing'].filter(id => !habit(id));
  return {
    noHI: true,
    html: `<div class="scroll"><div class="home">
      <div class="hdr"><div style="display:flex;flex-direction:column;gap:2px"><div class="t15m" style="color:var(--mut)">${greeting()}</div><div class="h34">Today</div></div>
        <button class="avatar" data-a="tab" data-v="profile" aria-label="Profile">${esc(S.user.name[0] || 'D')}</button></div>
      <div class="summary">
        <div class="ringwrap" style="width:72px;height:72px">${ring(72, 0.8, s.pct / 100, '#ffffff', '#1b5fe8')}<span style="position:relative;font:700 17px/21px var(--f)">${s.pct}%</span></div>
        <div style="flex:1;display:flex;flex-direction:column;gap:4px;align-items:flex-start">
          <div class="t17s">${s.title}</div><div class="t13">${s.sub}</div>
          <span class="streak">${I.flame14}${S.firstDay ? 'Day 1' : S.streak + '-day streak'}</span></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div class="hdr"><div class="t17s">Your habits</div><button class="addh" data-a="addHabit">${I.plus16}Add habit</button></div>
        ${S.habits.length ? `<div class="hlist">${S.habits.map(habitRow).join('')}</div>` :
          `<div class="hlist" style="padding:28px 16px;text-align:center"><div class="t15">No habits for today.</div><div class="link t15s" style="margin-top:8px" data-a="addHabit">Add your first habit</div></div>`}
      </div>
      <div style="display:flex;flex-direction:column;gap:12px">
        <div class="hdr"><div class="t17s">This week</div><button class="t15s blue" data-a="go" data-v="week">${weekDoneCount()} of 7 days&nbsp;&nbsp;›</button></div>
        <div class="days">${weekStrip()}</div>
      </div>
      ${sugg.length ? `<div style="display:flex;flex-direction:column;gap:10px">
        <div class="hdr"><div class="t17s">Try something new</div><button class="t15s blue" data-a="go" data-v="suggestions">See all</button></div>
        <div class="sugg">${sugg.map(id => `<button class="sg" data-a="startAdd" data-v="${id}">${chip(id, 40)}<div style="text-align:left"><div class="t15s">${H[id].name}</div><div class="t13">${goalText(id, H[id].goal)}</div></div></button>`).join('')}</div></div>` : ''}
    </div></div>${tabBar('home')}<div class="hi"></div>`,
  };
};

/* 29 — Day summary (sheet over Home or This week) */
SHEETS.daySummary = (p, fresh) => {
  const i = +p.day;
  const labels = ['Monday, 28 Sep', 'Tuesday, 29 Sep', 'Wednesday, 30 Sep'];
  const base = ['water', 'walk', 'workout', 'read'];
  let rows, done, n;
  if (i < 2) { const d = BASE_DAYS[i ? 'tue' : 'mon']; rows = base.map(id => [id, H[id].name, d[id]]); done = n = 4; }
  else { rows = S.habits.map(h => [h.id, hname(h), meta(h).unit === 'glasses' ? `${h.value} of ${h.goal} glasses` : meta(h).unit === 'steps' ? `${fmt(h.value)} steps` : `${h.value} ${meta(h).unit}`]); n = S.habits.length; done = S.habits.filter(isDone).length; }
  return `<div class="sheet" style="gap:20px;padding:10px 20px 44px;border-radius:28px 28px 0 0;${fresh ? '' : 'animation:none'}">
    <div class="grab" style="width:36px;background:#d4dae5"></div>
    <div class="hd"><div style="display:flex;flex-direction:column;gap:4px"><div class="h22">${labels[i]}</div>
      <div style="display:flex;align-items:center;gap:6px">${done === n ? I.check18 : ''}<span class="t13s blue">${done === n ? `All ${n} habits done` : `${done} of ${n} habits done so far`}</span></div></div>${close36()}</div>
    <div style="width:100%;background:var(--bg);border-radius:20px;padding:0 16px">
      ${rows.map(([id, nm, v], k) => `<div style="display:flex;align-items:center;gap:12px;padding:12px 0;${k < rows.length - 1 ? 'border-bottom:1px solid var(--line)' : ''}">${chip(id, 40)}<div class="t17s" style="flex:1">${esc(nm)}</div><div style="font:400 15px/19px var(--f);color:var(--mut)">${v}</div></div>`).join('')}
    </div>
    <button class="btn btn-ghost" data-a="seeWeek">See the whole week</button>
  </div>`;
};

/* 30 — Connect Apple Health */
MODALS.health = (p, fresh) => `<div class="modal ${fresh ? 'modal-in' : ''}">
  ${I.health64}
  <div class="h22">Connect Apple Health</div>
  <div class="para center" style="max-width:294px">BetterDay reads your steps so Walk updates on its own. You choose what is shared, and can change it in Settings.</div>
  <div style="height:4px"></div>
  <button class="btn btn-blue h54" data-a="healthConnect">Connect</button>
  <button class="t17s blue" style="padding:12px 0 8px" data-a="closeOverlay">Not now</button></div>`;

/* 26 — Day complete */
SCREENS.dayComplete = () => ({
  html: `${CONFETTI.map(([x, y, w, h, b], i) => `<svg class="abs" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" style="left:${x}px;top:${y}px;opacity:.85;animation:fall .8s ${i * 0.03}s cubic-bezier(.2,.8,.2,1) both">${b}</svg>`).join('')}
    <div class="abs enter-zoom" style="left:147.4px;top:182.3px;width:119.5px;height:120.1px;border-radius:50%;background:#e8692b;display:grid;place-items:center">${I.flameBig}</div>
    <div class="abs center" style="left:0;right:0;top:337.7px"><div class="h28">Day complete</div>
      <div class="t15" style="margin:15.3px auto 0;width:250px;line-height:20.3px">You finished all ${S.habits.length} habits today. Nice work, ${esc(S.user.name)}.</div></div>
    <div class="abs" style="left:24.7px;top:459px;width:365.1px;display:flex;gap:12.9px">
      ${[[S.firstDay ? 1 : S.streak, 'day streak'], [`${weekDoneCount()} / 7`, 'days this week']].map(([v, l]) => `<div class="card center" style="flex:1;height:87.9px;border-radius:18px;padding-top:19.9px"><div class="h28">${v}</div><div class="t12s mut" style="margin-top:0.5px">${l}</div></div>`).join('')}
    </div>
    <button class="btn btn-blue abs" data-a="goHome" style="left:24.7px;top:788px;width:365.1px;height:57.9px">Continue</button>`,
});

/* 28 — This week */
function weekMatrix(off) {
  const base = ['water', 'walk', 'workout', 'read'];
  if (off === 0) {
    const rows = S.habits.map(h => {
      const old = base.includes(h.id) && !S.firstDay;
      const today = isDone(h) ? 'd' : h.value > 0 ? 'p' : 'n';
      return [h.id, [old ? 'd' : 'n', old ? 'd' : 'n', today, 'f', 'f', 'f', 'f']];
    });
    return rows;
  }
  const pat = { water: 'ddddndd', walk: 'dddnddn', workout: 'dndnndn', read: 'ndddndn' };
  return base.map((id, k) => [id, [...(off === -1 ? pat[id] : pat[id].slice(k % 3) + pat[id].slice(0, k % 3))].map(c => c === 'd' ? 'd' : 'n')]);
}
SCREENS.week = () => {
  const off = F.weekOffset, m = weekMatrix(off);
  const mon = new Date(2026, 8, 28 + off * 7), sun = new Date(2026, 8, 28 + off * 7 + 6);
  const mo = d => ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()];
  const label = mon.getMonth() === sun.getMonth() ? `${mon.getDate()} – ${sun.getDate()} ${mo(sun)}` : `${mon.getDate()} ${mo(mon)} – ${sun.getDate()} ${mo(sun)}`;
  const complete = [0, 1, 2, 3, 4, 5, 6].filter(d => m.length && m.every(r => r[1][d] === 'd')).length;
  const col = { d: '#1B5FE8', p: '#A9C4F5', n: '#E4ECF7', f: '#E4ECF7' };
  const cx = d => 74.7 + d * 46.65;
  const gridH = 64.4 + m.length * 51.5 + 2;
  return `<div class="topnav" style="right:auto;width:373.6px">${back47()}<div class="ttl" style="right:0">This week</div></div>
    <div class="abs" style="left:28px;right:22px;top:126px;display:flex;align-items:center;justify-content:space-between">
      <button data-a="weekNav" data-v="-1" style="padding:6px 10px;color:#55627e" aria-label="Previous week">${I.prevWeek}</button>
      <span class="t15s mut">${label}</span>
      <button data-a="weekNav" data-v="1" style="padding:6px 10px;color:${off < 0 ? '#55627e' : '#B9C7DC'}" ${off < 0 ? '' : 'disabled'} aria-label="Next week">${I.nextWeek}</button></div>
    <div class="abs" style="left:20.4px;top:169.4px;width:373.6px;height:102.5px;border-radius:20px;background:var(--blue-soft);display:flex;align-items:center;justify-content:space-between;padding:0 25px 0 21.3px">
      <div><div class="t13s" style="color:var(--navy2)">Complete days</div><div style="margin-top:5px"><span class="h28">${complete} </span><span class="t17s" style="color:var(--navy2)">/ 7 days</span></div></div>
      <div class="t13s" style="color:var(--navy2);text-align:right;width:92px">${off === 0 ? (summary().all ? 'Today is complete' : 'Today is still in progress') : 'Week closed'}</div></div>
    <div class="abs wcard" style="left:20.4px;top:287px;width:373.6px;height:${gridH}px">
      ${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => `<span class="abs t12s" style="left:${cx(i) - 20.4 - 8}px;width:39.5px;text-align:center;top:22.7px;color:${off === 0 && i === 2 ? 'var(--blue)' : 'var(--mut2)'};${i < 3 && off === 0 ? 'cursor:pointer' : ''}" ${i < 3 && off === 0 ? `data-a="daySummary" data-v="${i}"` : ''}>${d}</span>`).join('')}
      ${m.map(([id, cells], r) => `<div class="abs" style="left:8.5px;top:${64.3 + r * 51.5}px">${chip(id, 30, 10)}</div>
        ${cells.map((c, d) => `<i class="abs" style="left:${cx(d) - 20.4}px;top:${67.5 + r * 51.5}px;width:23.5px;height:23.5px;border-radius:50%;background:${col[c]}"></i>`).join('')}`).join('')}
    </div>
    <div class="abs" style="left:0;right:0;top:${287 + gridH + 16}px;display:flex;justify-content:center;gap:18px">
      ${[['#1B5FE8', 'Done'], ['#A9C4F5', 'In progress'], ['#E4ECF7', 'Not done']].map(([c, l]) => `<span style="display:flex;align-items:center;gap:6.4px" class="t12s mut"><i style="width:12.8px;height:12.8px;border-radius:50%;background:${c}"></i>${l}</span>`).join('')}</div>`;
};

/* 31–33 — Drink water */
SCREENS.water = () => {
  const h = habit('water'); if (!h) return SCREENS.home();
  const done = isDone(h), wk = [6, 8, 5, 8, 7, 8, h.value], labels = ['Th', 'Fr', 'Sa', 'Su', 'Mo', 'Tu', 'We'];
  return `<div class="topnav">${back47()}<div class="ttl">Drink water</div>${opts47()}</div>
    <div class="bigring">${ring(204.4, 0.84, frac(h), '#d7e6fa', '#3a7bd0')}<div style="position:relative"><div style="font:700 62.1px/78px var(--f)">${h.value}</div><div class="t15" style="margin-top:-3px">of ${h.goal} glasses</div></div></div>
    <div class="spill">${I.flameLine}${done ? `Goal reached · ${S.streak + (S.dayCompleteShown ? 0 : 1)}-day streak` : `${S.streak}-day streak`}</div>
    <div class="abs" style="left:20.4px;top:398.9px;width:373.6px;display:flex;gap:12.8px">
      <button data-a="water" data-v="-1" aria-label="Remove a glass" style="width:59.8px;height:60.1px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(15,27,61,.06);display:grid;place-items:center;${h.value ? '' : 'opacity:.45;pointer-events:none'}">${I.minusLine}</button>
      <button class="btn btn-blue" data-a="water" data-v="1" style="flex:1;height:60.1px">${I.plus14}${done ? 'Add an extra glass' : 'Add a glass'}</button></div>
    <div class="abs wcard" style="left:20.4px;top:476.1px;width:373.6px;height:175.9px;padding:13.7px 16.3px 0 17.1px">
      <div class="t13s mut">Latest today</div>
      ${(h.log || []).slice(0, 3).map(t => `<div style="display:flex;justify-content:space-between;margin-top:${t === h.log[0] ? 17.5 : 23.9}px"><span class="t15s">${t}</span><span class="t15">1 glass</span></div>`).join('') || '<div class="t15" style="margin-top:20px">No glasses yet today.</div>'}
    </div>
    <div class="abs wcard" style="left:20.4px;top:664.9px;width:373.6px;height:133px">
      <div class="abs t13s mut" style="left:17.1px;top:13.6px">Last 7 days</div>
      ${wk.map((v, i) => { const ht = Math.max(6, Math.min(v, 8) / 8 * 55.8); return `<i class="abs" style="left:${17.1 + i * 50}px;top:${104 - ht}px;width:39.3px;height:${ht}px;border-radius:6.4px;background:${v >= 8 ? '#3a7bd0' : '#a9cbf7'};transition:all .4s"></i><span class="abs t12s mut" style="left:${17.1 + i * 50}px;width:39.3px;text-align:center;top:108px">${labels[i]}</span>`; }).join('')}
    </div>`;
};

/* 34–36 — Walk */
SCREENS.walk = () => {
  const h = habit('walk'); if (!h) return SCREENS.home();
  const hrs = h.hours || HOURS, mx = Math.max(...hrs);
  const hc = S.health.connected;
  return `<div class="topnav">${back47()}<div class="ttl">Walk</div>${opts47()}</div>
    <div class="bigring">${ring(204.4, 0.84, frac(h), '#d5efe6', '#1f9577')}<div style="position:relative"><div style="font:700 45.6px/57px var(--f)">${fmt(h.value)}</div><div class="t15" style="margin-top:1px">of ${fmt(h.goal)} steps</div></div></div>
    <button class="spill" data-a="${hc ? 'sync' : 'healthModal'}" style="color:${hc ? '#0b6b55' : 'var(--blue)'};gap:9px">${hc ? I.syncCheck + `Synced with Apple Health · ${S.health.synced}` : 'Not synced · Connect Apple Health'}</button>
    <div class="abs" style="left:20.4px;top:401.1px;width:373.6px;display:flex;gap:11.1px">
      ${[['Distance', (h.value * 0.000756).toFixed(1) + ' km'], ['Active', Math.round(h.value / 100) + ' min'], ['Energy', Math.round(h.value * 0.0397) + ' kcal']].map(([l, v]) => `<div class="wcard" style="flex:1;height:75.1px;border-radius:19.2px;padding:15.8px 12.8px 0"><div class="t12s mut">${l}</div><div class="t17s" style="margin-top:7px">${v}</div></div>`).join('')}</div>
    <div class="abs wcard" style="left:20.4px;top:489px;width:373.6px;height:176.9px">
      <div class="abs t13s mut" style="left:17.1px;top:15.8px">Steps by hour</div>
      ${hrs.map((v, i) => { const ht = Math.max(4.3, v / mx * 96.5); return `<i class="abs" style="left:${17.1 + i * 26.6}px;top:${145.8 - ht}px;width:20.2px;height:${ht}px;border-radius:4.3px;background:#1f9577;${i === hrs.length - 1 ? 'opacity:.25' : ''};transition:all .4s"></i>`; }).join('')}
      ${[['07', 17.1], ['11', 129.3], ['15', 235.7], ['19', 344.8]].map(([t, x]) => `<span class="abs t12s mut" style="left:${x}px;top:152px">${t}</span>`).join('')}
    </div>
    <div class="abs" style="left:20.9px;top:789.4px;width:373.1px;display:flex;gap:13.4px;align-items:center">
      <button class="btn" data-a="sheet" data-v="addSteps" style="width:180.4px;height:54.7px;background:#fff;border:1px solid var(--field);font-size:15px">Add steps manually</button>
      <button class="btn btn-blue" data-a="sync" style="flex:1;height:55.8px;font-size:15px">${ui.syncing ? `<span style="width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;animation:spin .7s linear infinite"></span>Syncing…` : 'Sync now'}</button></div>`;
};
SHEETS.addSteps = (p, fresh) => `<div class="sheet" style="height:359px;${fresh ? '' : 'animation:none'}">
  <div class="grab"></div>
  <div class="hd"><div><div class="h22">Add steps manually</div><div class="t13 mut" style="margin-top:2px">For walks without your iPhone</div></div>${close36()}</div>
  <div style="width:100%;display:flex;justify-content:space-between;align-items:center">
    ${stepBtn('-', 'addStepsN', -500, 's52' + (F.addSteps <= 500 ? ' off' : ''))}
    <div class="center"><div style="font:700 40px/50px var(--f)">${fmt(F.addSteps)}</div><div class="t15m mut">steps</div></div>
    ${stepBtn('+', 'addStepsN', 500, 's52', '#17866a')}</div>
  <div class="when"><span style="display:flex;align-items:center;gap:10px" class="t15s">${I.calendar18}When</span><span class="t15s blue">Today, ${nowHM()}</span></div>
  <button class="btn h54" data-a="addStepsSave" style="background:#17866a;color:#fff;font-size:15px;box-shadow:0 8px 24px rgba(15,27,61,.08)">Add steps</button></div>`;

/* 37–40 — Workout */
const W_TYPES = ['Strength', 'Cardio', 'Yoga', 'HIIT', 'Stretching', 'Other'];
SCREENS.workout = () => {
  const h = habit('workout'); if (!h) return SCREENS.home();
  return `<div class="topnav">${back47()}<div class="ttl">Workout</div>${opts47()}</div>
    <div class="abs card" style="left:20.4px;top:124.4px;width:373.6px;height:102.9px;display:flex;align-items:center;gap:16.9px;padding-left:21.3px">
      ${chip('workout', 59.8, 19)}
      <div><div class="t13s mut">Today</div><div style="margin-top:1.5px"><span class="h28">${h.value} </span><span class="t15s mut">/ ${h.goal} minutes</span></div></div></div>
    <div class="abs t15s" style="left:20.4px;top:251.8px">Choose a type</div>
    <div class="abs" style="left:20.4px;top:281px;width:373.1px;display:grid;grid-template-columns:repeat(3,1fr);gap:12.2px 11.6px">
      ${W_TYPES.map(t => `<button class="opt ${F.workoutType === t ? 'on' : ''}" data-a="wType" data-v="${t}">${t}</button>`).join('')}</div>
    <div class="abs wcard" style="left:20.4px;top:420.4px;width:373.6px;height:77.2px;display:flex;align-items:center;padding:0 17.1px">
      <div style="flex:1"><div class="t13s mut">Session goal</div><div class="t17s" style="margin-top:2.3px">${S.workoutGoal} minutes</div></div>
      ${stepBtn('-', 'wGoal', -5, S.workoutGoal <= 5 ? 'off' : '')}<div style="width:12.7px"></div>${stepBtn('+', 'wGoal', 5, S.workoutGoal >= 120 ? 'off' : '', '#5856b8')}</div>
    <button class="btn abs" data-a="wStart" style="left:20.4px;top:739.1px;width:373.6px;height:62.2px;background:#4b4bc4;color:#fff">${I.play}Start workout</button>
    <button class="abs t15s" data-a="sheet" data-v="logSession" style="left:0;right:0;top:825.2px;text-align:center;color:#4b4bc4">Log a session manually</button>`;
};
SCREENS.workoutLive = () => {
  const el = elapsed(), goal = S.workoutGoal * 60;
  return { noHI: false, html: `<div class="abs center t17s" style="left:0;right:0;top:71.6px">${T && T.type || 'Strength'}</div>
    <div class="abs ringbox" data-a="ff" title="Demo: +5 min" style="left:66.5px;top:174.6px;width:281.3px;height:281.3px;display:grid;place-items:center;cursor:pointer">
      ${ring(281.3, 0.88, el / goal, '#d9d9f5', '#5856b8', 'tm-ring')}
      <div style="position:relative;text-align:center"><div id="tm-time" style="font:700 66.3px/84px var(--f)">${mmss(el)}</div><div class="t15" style="margin-top:-1px">Goal ${pad2(S.workoutGoal)}:00</div></div></div>
    <div class="abs" style="left:146.1px;top:495.4px;width:122.1px;height:34.3px;border-radius:100px;background:#fff;display:flex;align-items:center;justify-content:center;gap:8.5px">
      <i style="width:8.5px;height:8.6px;border-radius:50%;background:${T && T.running ? '#5856b8' : '#c9d3e3'};${T && T.running ? 'animation:pulse 1.4s infinite' : ''}"></i><span class="t13s">${T && T.running ? 'In progress' : 'Paused'}</span></div>
    <div class="abs" style="left:20.4px;top:767.8px;width:373.6px;display:flex;gap:21.3px">
      <button data-a="tPause" aria-label="${T && T.running ? 'Pause' : 'Resume'}" style="width:76.9px;height:77.2px;border-radius:50%;background:#fff;box-shadow:0 8px 24px rgba(15,27,61,.08);display:grid;place-items:center">${T && T.running ? I.pauseFill : I.playDark}</button>
      <button class="btn" data-a="wFinish" style="flex:1;height:77.2px;background:#4b4bc4;color:#fff">Finish</button></div>` };
};
SCREENS.workoutDone = p => {
  const pct = Math.min(100, Math.round(p.secs / (p.goal * 60) * 100));
  return `<div class="abs enter-zoom" style="left:151.7px;top:160.9px">${I.doneCircle}</div>
    <div class="abs center" style="left:0;right:0;top:306.2px"><div class="h28">Workout complete</div>
      <div class="t15" style="margin-top:14.6px">${esc(p.type)} · ${pct >= 100 ? 'goal reached for today.' : pct + '% of your session goal.'}</div></div>
    <div class="abs" style="left:24.7px;top:408.6px;width:365.1px;display:flex;gap:12.9px">
      ${[['Duration', mmss(p.secs)], ['Goal', pct + '%']].map(([l, v]) => `<div class="card" style="flex:1;height:86.9px;border-radius:18px;padding:17.9px 17px 0"><div class="t12s mut">${l}</div><div class="h22" style="margin-top:7.7px">${v}</div></div>`).join('')}</div>
    <input class="abs" data-m="note" placeholder="Add a note about this session (optional)" value="${esc(F.note)}" style="left:24.7px;top:508px;width:352.7px;height:49px;border:0;border-radius:16px;background:rgba(255,255,255,.85);padding:0 17px;font:400 15px var(--f);outline:none">
    <button class="btn abs" data-a="wDone" style="left:24.7px;top:788px;width:365.1px;height:57.9px;background:#4b4bc4;color:#fff">Done</button>`;
};
SHEETS.logSession = (p, fresh) => `<div class="sheet" style="height:457px;${fresh ? '' : 'animation:none'}">
  <div class="grab"></div>
  <div class="hd"><div><div class="h22">Log a session</div><div class="t13 mut" style="margin-top:2px">Add a workout you did earlier</div></div>${close36()}</div>
  <div style="width:100%;display:flex;flex-wrap:wrap;gap:8px">${W_TYPES.slice(0, 5).map(t => `<button class="tchip ${F.logType === t ? 'on' : ''}" data-a="logType" data-v="${t}">${t}</button>`).join('')}</div>
  <div style="width:100%;display:flex;justify-content:space-between;align-items:center">
    ${stepBtn('-', 'logMin', -5, 's52' + (F.logMin <= 5 ? ' off' : ''))}
    <div class="center"><div style="font:700 40px/50px var(--f)">${F.logMin}</div><div class="t15m mut">minutes</div></div>
    ${stepBtn('+', 'logMin', 5, 's52', '#5856b8')}</div>
  <div class="when"><span style="display:flex;align-items:center;gap:10px" class="t15s">${I.calendar18}When</span><span class="t15s blue">Today, 07:15</span></div>
  <button class="btn h54" data-a="logSave" style="background:#5856b8;color:#fff;font-size:15px;box-shadow:0 8px 24px rgba(15,27,61,.08)">Save session</button></div>`;

/* 41–43 — Read (and every minute-based habit) */
const theme = id => id === 'read'
  ? { track: '#f6dfc3', prog: '#b5621c', btn: '#b45309', outline: '#b5621c', otext: '#8a4a0b', qa: '#ebd3b4', ttrack: '#fceedd', pbg: '#fceedd' }
  : { track: H[id].bg, prog: H[id].color, btn: H[id].color, outline: H[id].color, otext: H[id].pill, qa: H[id].bg, ttrack: H[id].bg, pbg: H[id].bg };
const quick = id => meta({ id }).unit === 'h' ? [1, 2, 3] : [5, 10, 20];
SCREENS.timed = p => {
  const h = habit(p.id); if (!h) return SCREENS.home();
  const t = theme(h.id), u = meta(h).unit, isH = u === 'h';
  const streak = h.id === 'read' ? `${S.readStreak + (isDone(h) ? 1 : 0)}-day streak` : (S.newHabit === h.id ? 'Started today' : `${S.streak}-day streak`);
  return `<div class="topnav">${back47()}<div class="ttl">${esc(hname(h))}</div>${opts47()}</div>
    <div class="bigring">${ring(204.4, 0.84, frac(h), t.track, t.prog)}<div style="position:relative"><div style="font:700 62.1px/78px var(--f)">${h.value}</div><div class="t15" style="margin-top:-3px">of ${goalText(h.id, h.goal, true)}</div></div></div>
    <div class="spill">${I.flameLine}${isDone(h) ? 'Goal reached · ' : ''}${streak}</div>
    <div class="abs t15s" style="left:20.4px;top:406.2px">Quick add</div>
    <div class="abs" style="left:20.9px;top:435.9px;width:372.5px;display:grid;grid-template-columns:repeat(3,1fr);gap:11.8px">
      ${quick(h.id).map(q => `<button class="qa" style="border-color:${t.qa}" data-a="timedAdd" data-v="${q}">+${q} ${isH ? 'h' : 'min'}</button>`).join('')}</div>
    <button class="btn abs" data-a="sheet" data-v="logTime" style="left:20.9px;top:${isH ? 787.3 : 714.9}px;width:372.5px;height:59px;background:#fff;border:1px solid ${t.outline};color:${t.otext}">Log time</button>
    ${isH ? '' : `<button class="btn abs" data-a="tStart" data-v="${h.id}" style="left:20.4px;top:787.3px;width:373.6px;height:57.9px;background:${t.btn};color:#fff">${I.play}Start timer</button>`}`;
};
SHEETS.logTime = (p, fresh) => {
  const id = cur().p.id, t = theme(id), isH = H[id].unit === 'h', presets = isH ? [1, 2, 4, 8] : [10, 15, 20, 30];
  return `<div class="sheet solid" style="height:411px;padding:0;display:block;${fresh ? '' : 'animation:none'}">
    <div class="abs" style="left:185.8px;top:13.1px;width:42.7px;height:5.4px;border-radius:3px;background:#d5deec"></div>
    <div class="abs" style="left:20.4px;right:8px;top:35.6px;display:flex;justify-content:space-between;align-items:center">
      <div class="h22">Log ${id === 'read' ? 'reading' : esc(H[id].short.toLowerCase())} time</div>
      <button class="step" data-a="closeOverlay" aria-label="Close">${I.x12}</button></div>
    <div class="abs" style="left:26.8px;width:360.8px;top:104.5px;display:flex;justify-content:space-between;align-items:center">
      ${stepBtn('-', 'logTimeN', isH ? -1 : -5, 's60' + (F.logTime <= (isH ? 1 : 5) ? ' off' : ''))}
      <div class="center"><div style="font:700 58px/73px var(--f)">${F.logTime}</div><div class="t15">${isH ? (F.logTime === 1 ? 'hour' : 'hours') : 'minutes'}</div></div>
      ${stepBtn('+', 'logTimeN', isH ? 1 : 5, 's60', t.btn)}</div>
    <div class="abs" style="left:20.4px;width:373.6px;top:217.9px;display:grid;grid-template-columns:repeat(4,1fr);gap:8.9px">
      ${presets.map(v => `<button class="preset ${F.logTime === v ? 'on' : ''}" style="${F.logTime === v ? `background:${t.pbg};border-color:${t.outline};color:${t.otext}` : ''}" data-a="logTimeSet" data-v="${v}">${v}</button>`).join('')}</div>
    <div class="abs" style="left:20.4px;width:373.6px;top:282.3px;height:46.1px;border-radius:12px;background:#f3f7fd;display:flex;align-items:center;justify-content:space-between;padding:0 22.6px 0 14.9px"><span class="t15s mut">When</span><span class="t15s">Today, ${nowHM()}</span></div>
    <button class="btn abs" data-a="logTimeSave" style="left:20.4px;width:373.6px;top:324.6px;height:57.9px;background:${t.btn};color:#fff">Save</button></div>`;
};
SCREENS.timer = p => {
  const id = p.id, h = habit(id); if (!h) return SCREENS.home();
  const t = theme(id), el = elapsed(), goal = h.goal * 60;
  const verb = { read: 'Reading', meditate: 'Meditating', stretch: 'Stretching', journal: 'Writing', breathing: 'Breathing' }[id] || 'In progress';
  return { bg: '#f5f7fb', html: `<div class="abs center t17s" style="left:0;right:0;top:85px">${esc(hname(h))}</div>
    <div class="abs ringbox" data-a="ff" title="Demo: +5 min" style="left:71px;top:190px;width:260px;height:260px;display:grid;place-items:center;cursor:pointer">
      ${ring(260, 0.88, (h.value * 60 + el) / goal, t.ttrack, t.prog, 'tm-ring')}
      <div style="position:relative;text-align:center"><div id="tm-time" style="font:700 54px/68px var(--f)">${mmss(el)}</div><div class="t15m mut" style="margin-top:1.5px">Goal ${pad2(h.goal)}:00</div></div></div>
    <div class="abs" style="left:50%;transform:translateX(-50%);top:490px;height:30px;border-radius:100px;background:#fff;box-shadow:0 8px 24px rgba(15,27,61,.08);display:flex;align-items:center;gap:6px;padding:0 14px;white-space:nowrap">
      <i style="width:8px;height:8px;border-radius:50%;background:${T && T.running ? t.prog : '#c9d3e3'}"></i><span class="t13s">${T && T.running ? verb : 'Paused'}</span></div>
    <div class="abs t13 center" style="left:51px;width:300px;top:540px;color:var(--mut2)">Tip: put your phone face down until the timer ends.</div>
    <div class="abs" style="left:20px;top:776px;width:362px;display:flex;gap:12px">
      <button data-a="tPause" aria-label="Pause" style="width:58px;height:58px;border-radius:50%;background:#fff;box-shadow:0 8px 24px rgba(15,27,61,.08);display:grid;place-items:center">${T && T.running ? I.pauseLine : I.playDark}</button>
      <button class="btn" data-a="tFinish" style="flex:1;height:58px;background:${t.prog};color:#fff;font-size:15px;box-shadow:0 8px 24px rgba(15,27,61,.08)">Finish</button></div>` };
};

/* 44–45 — Edit habit / Delete habit */
SCREENS.editHabit = () => {
  const e = F.edit; if (!e) return SCREENS.home();
  const step = H[e.id].step;
  return `<div class="abs" style="left:24.7px;right:14.7px;top:71.6px;display:flex;justify-content:space-between;align-items:center">
      <button class="t15s mut" data-a="back">Cancel</button><div class="t17s">Edit habit</div><button class="t15s blue" data-a="editSave">Save</button></div>
    <div class="abs" style="left:20.4px;top:123.1px;width:373.1px;display:flex;gap:12.8px;align-items:flex-end">
      <div style="margin-bottom:6.7px">${chip(e.id, 59.8, 19)}</div>
      <div style="flex:1"><label class="label" style="margin-bottom:7.3px" for="eh-name">Name</label><input id="eh-name" class="field" data-m="edit.name" value="${esc(e.name)}" style="height:50.4px"></div></div>
    <div class="abs card" style="left:20.4px;top:212.3px;width:373.6px;height:72.9px;border-radius:16px;display:flex;align-items:center;padding:0 14.9px">
      <div style="flex:1"><div class="t13s mut">Daily goal</div><div class="t17s" style="margin-top:2.8px">${goalText(e.id, e.goal, true)}</div></div>
      ${stepBtn('-', 'editGoal', -step, e.goal <= H[e.id].min ? 'off' : '')}<div style="width:12.8px"></div>${stepBtn('+', 'editGoal', step, e.goal >= H[e.id].max ? 'off' : '')}</div>
    <div class="abs card" style="left:20.4px;top:300.3px;width:373.6px;height:98.7px;border-radius:16px;padding:13.6px 14.9px 0">
      <div class="t13s mut">Repeat</div>
      <div style="display:flex;gap:2.5px;margin-top:9.4px">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => `<button data-a="editDay" data-v="${i}" style="width:47px;height:47.2px;border-radius:50%;background:${e.days[i] ? 'var(--blue)' : '#eef3fb'};color:${e.days[i] ? '#fff' : 'var(--ink)'};font:600 15px var(--f)">${d}</button>`).join('')}</div></div>
    <div class="abs card" style="left:20.4px;top:413.9px;width:373.6px;height:63.3px;border-radius:16px;display:flex;align-items:center;padding:0 16.7px 0 14.9px">
      <div style="flex:1"><div class="t15s">Reminder</div><div class="t13 mut">${e.remind ? `${repeatLabel(e.days)} at ${e.time}` : 'Off'}</div></div>${toggle(e.remind, 'editRemind')}</div>
    <div class="abs center" style="left:0;right:0;top:516.1px"><button class="t15s" data-a="archiveHabit">Archive habit</button></div>
    <div class="abs center" style="left:0;right:0;top:569.7px"><button class="t15s" style="color:var(--red)" data-a="dialog" data-v="deleteHabit">Delete habit</button></div>`;
};
DIALOGS.deleteHabit = (p, fresh) => {
  const nm = esc(F.edit ? F.edit.name : '');
  return `<div class="dialog ${fresh ? 'modal-in' : ''}" style="height:393.6px">
    ${I.trash60}<div class="h22" style="margin-top:11.2px">Delete ${nm}?</div>
    <div class="t15" style="margin-top:11px;line-height:22.5px">Its history will be removed from your stats.<br>Archive it instead to keep your progress.</div>
    <button class="btn" data-a="deleteHabit" style="margin-top:20.9px;width:318.1px;height:55.8px;background:var(--red);color:#fff">Delete habit</button>
    <button class="btn btn-out" data-a="archiveHabit" style="margin-top:11.2px;width:319.2px">Archive instead</button>
    <button class="t15s mut" data-a="closeOverlay" style="margin-top:26.6px">Cancel</button></div>`;
};
DIALOGS.confirm = (p, fresh) => `<div class="dialog ${fresh ? 'modal-in' : ''}">
  ${p.icon || I.trash60}<div class="h22" style="margin-top:11.2px">${p.title}</div>
  <div class="t15" style="margin-top:11px;line-height:22.5px">${p.text}</div>
  <button class="btn" data-a="${p.action}" style="margin-top:20.9px;width:318.1px;height:55.8px;background:${p.color || 'var(--red)'};color:#fff">${p.cta}</button>
  <button class="t15s mut" data-a="closeOverlay" style="margin-top:22px">Cancel</button></div>`;

/* 47 — Suggestions */
SCREENS.suggestions = () => {
  const list = ['meditate', 'stretch', 'sleep', 'journal', 'screen', 'breathing'].filter(id => !habit(id)).slice(0, 5);
  return `<div class="abs" style="left:20.4px;top:57.9px;display:flex;align-items:center;gap:12.8px">${back47()}<div class="h22">Suggestions</div></div>
    <div class="abs t15" style="left:20.4px;top:119px;width:345px">Habits to try today. Tap + to add one to your day.</div>
    <div class="abs" style="left:20.4px;top:156.6px;width:373.6px;display:flex;flex-direction:column;gap:10.7px">
      ${list.map(id => `<div class="card" style="height:72.9px;border-radius:16px;display:flex;align-items:center;padding:0 10.7px 0 14.9px;gap:12.8px;cursor:pointer" data-a="startAdd" data-v="${id}">
        ${chip(id, 47, 15)}<div style="flex:1"><div class="t15s">${H[id].name}</div><div class="t13 mut" style="margin-top:0.2px">${goalText(id, H[id].goal, true)}</div></div>
        <button data-a="quickAdd" data-v="${id}" aria-label="Add ${H[id].name}" style="width:47px;height:47.2px;border-radius:50%;background:#e8f0fe;display:grid;place-items:center;color:var(--blue)">${I.plus15}</button></div>`).join('') || '<div class="t15 center" style="padding:40px 0">You already have every suggested habit.</div>'}
    </div>
    <button class="abs" data-a="addHabit" style="left:21.5px;top:775px;width:371.5px;height:70.8px;border-radius:20px;background:rgba(255,255,255,.6);border:2px dashed var(--blue);display:flex;align-items:center;justify-content:center;gap:15px;color:var(--blue);font:600 17px/21px var(--f)">${I.plus15}Create your own habit</button>`;
};

/* 48–51 — Add habit flow */
const ADD_CHOICES = ['meditate', 'stretch', 'journal', 'breathing'];
const addNav = (step, title) => `<div class="abs" style="left:16px;top:64px">${`<button class="cb s44" data-a="back" aria-label="Back">${I.chevL44}</button>`}</div>
  <div class="abs" style="right:16px;top:64px"><button class="cb s44" data-a="exitAdd" aria-label="Close">${I.x44}</button></div>
  ${title ? `<div class="abs center t17s" style="left:0;right:0;top:76px">${title}</div>` : `<div class="abs center t13s" style="left:0;right:0;top:78px;color:var(--mut)">Step ${step} of 3</div>
  <div class="segbar">${[1, 2, 3].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>`}`;
const draftCard = (extra = false) => {
  const d = F.draft;
  return `<div class="card" style="border:1px solid var(--line);display:flex;align-items:center;gap:14px;padding:14px 16px 14px 14px">${chip(d.id, 44)}
    <div style="display:flex;flex-direction:column;gap:2px"><div style="font:500 12px/15px var(--f);color:var(--mut)">Your new habit</div><div class="t17s">${H[d.id].name}</div>
    ${extra ? `<div class="t13">${goalText(d.id, d.goal)} · ${d.repeat}</div>` : ''}</div></div>`;
};
SCREENS.addChoose = () => {
  const d = F.draft;
  return `${addNav(1)}
    <div class="abs scroll" style="inset:146px 0 110px 0"><div style="padding:0 20px;display:flex;flex-direction:column;gap:20px">
      <div style="display:flex;flex-direction:column;gap:6px"><div class="h28l">Pick a habit to build</div><div class="para" style="color:var(--mut)">Small, daily and good for you. You can change it later.</div></div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
        ${ADD_CHOICES.map(id => { const has = !!habit(id); return `<button class="tile ${d.id === id ? 'on' : ''}" data-a="${has ? 'toastMsg' : 'addPick'}" data-v="${has ? H[id].name + ' is already in your day' : id}" style="text-align:left;${has ? 'opacity:.5' : ''}">
          ${chip(id, 44)}<div class="t17s">${H[id].name}</div><div class="t13">${has ? 'Already in your day' : `${H[id].tag} · ${goalText(id, H[id].goal)}`}</div></button>`; }).join('')}
      </div>
      <div class="t13s" style="color:var(--mut)">Did this before?</div>
      <div class="card" style="border:1px solid var(--line);display:flex;align-items:center;gap:12px;padding:12px">${chip('meditate', 40)}
        <div style="flex:1"><div class="t15s">Meditate again</div><div class="t12" style="color:var(--mut)">Last used: 10 min · Weekdays · 21:15</div></div>
        <button class="addh" style="padding:8px 14px" data-a="addReuse">Use</button></div>
    </div></div>
    <button class="btn btn-blue h54 abs ${d.id ? '' : 'dis'}" data-a="addStep" data-v="addGoal" style="left:20px;top:776px;width:362px">Continue</button>`;
};
SCREENS.addGoal = () => {
  const d = F.draft, isH = H[d.id].unit === 'h', opts = isH ? [1, 2, 4, 8] : [5, 10, 15, 20];
  return `${addNav(2)}
    <div class="abs" style="left:20px;right:20px;top:146px;display:flex;flex-direction:column;gap:20px">
      <div class="h28l">How much, how often?</div>
      ${draftCard()}
      <div class="t13s" style="color:var(--mut)">Daily goal</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${opts.map(v => `<button class="choice ${d.goal === v ? 'on' : ''}" data-a="draftGoal" data-v="${v}">${goalText(d.id, v)}</button>`).join('')}</div>
      <div class="t13" style="color:var(--mut);margin-top:-8px">Most people start with ${goalText(d.id, H[d.id].goal, true)} and add more later.</div>
      <div class="t13s" style="color:var(--mut)">Repeat</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${['Every day', 'Weekdays', 'Weekends'].map(v => `<button class="choice ${d.repeat === v ? 'on' : ''}" data-a="draftRepeat" data-v="${v}">${v}</button>`).join('')}</div>
    </div>
    <button class="btn btn-blue h54 abs" data-a="addStep" data-v="addRemind" style="left:20px;top:776px;width:362px">Continue</button>`;
};
SCREENS.addRemind = () => {
  const d = F.draft;
  return `${addNav(3)}
    <div class="abs" style="left:20px;right:20px;top:146px;display:flex;flex-direction:column;gap:20px">
      <div class="h28l">When should we remind you?</div>
      ${draftCard(true)}
      <div class="card" style="border:1px solid var(--line);display:flex;align-items:center;gap:12px;padding:14px 14px 14px 16px">
        <div style="flex:1"><div class="t17s">Remind me</div><div class="t13" style="margin-top:2px">A gentle nudge at the time you choose</div></div>${toggle(d.remind, 'draftRemind')}</div>
      <div style="display:flex;flex-direction:column;gap:8px;${d.remind ? '' : 'opacity:.4;pointer-events:none'}">
        ${[['Morning', '07:30'], ['Lunch break', '12:30'], ['Evening', '21:15']].map(([l, t]) => `<button class="choice ${d.time === t ? 'on' : ''}" data-a="draftTime" data-v="${t}" style="display:flex;justify-content:space-between;padding:14px 16px;border-radius:16px;${d.time === t ? 'padding:13px 15px' : ''}"><span class="t15s">${l}</span><span style="font:700 17px/21px var(--f)">${t}</span></button>`).join('')}
      </div>
    </div>
    <button class="btn btn-blue h54 abs" data-a="addStep" data-v="addReview" style="left:20px;top:776px;width:362px">Review</button>`;
};
SCREENS.addReview = () => {
  const d = F.draft;
  const row = (label, value, to, last) => `<div style="display:flex;align-items:center;gap:12px;padding:14px 0;${last ? '' : 'border-bottom:1px solid var(--line)'}">
    <div style="flex:1"><div style="font:500 13px/16px var(--f);color:var(--mut)">${label}</div><div class="t17s" style="margin-top:2px">${value}</div></div>
    <button class="addh" style="padding:8px 12px" data-a="backTo" data-v="${to}">Edit</button></div>`;
  return `${addNav(0, 'Review')}
    <div class="abs" style="left:20px;right:20px;top:128px;display:flex;flex-direction:column;gap:18px">
      <div><div class="h28">Check your new habit</div><div class="t15" style="color:var(--mut);margin-top:6px">Tap Edit to change anything before you save.</div></div>
      <div class="card" style="border:1px solid var(--line);padding:0 16px">
        <div style="display:flex;align-items:center;gap:12px;padding:16px 0;border-bottom:1px solid var(--line)">${chip(d.id, 48)}
          <div style="flex:1"><div style="font:500 13px/16px var(--f);color:var(--mut)">Habit</div><div style="font:700 20px/25px var(--f);margin-top:2px">${H[d.id].name}</div></div>
          <button class="addh" style="padding:8px 12px" data-a="backTo" data-v="addChoose">Change</button></div>
        ${row('Daily goal', goalText(d.id, d.goal), 'addGoal')}${row('Repeat', d.repeat, 'addGoal')}${row('Reminder', d.remind ? d.time : 'Off', 'addRemind', true)}
      </div>
      <div style="display:flex;align-items:center;gap:8px;background:var(--blue-soft);border-radius:16px;padding:12px 14px">${I.info18}<span style="font:500 13px/16px var(--f)">It starts today and appears in Your habits.</span></div>
    </div>
    <button class="btn btn-blue h54 abs" data-a="addSave" style="left:20px;top:776px;width:362px">Save habit</button>`;
};
