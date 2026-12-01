/* BetterDay prototype — Progress, Explore, Profile & settings (Figma 53–64) */

/* 53 — Progress (last full week: 21–27 Sep) */
SCREENS.progress = () => {
  const bars = [[3, 'M'], [4, 'T', 1], [2, 'W'], [3, 'T'], [3, 'F'], [1, 'S'], [2, 'S']];
  const by = [['water', '6 / 7 days', 86], ['walk', '5 / 7 days', 71], ['workout', '3 / 7 days', 43], ['read', '4 / 7 days', 57]];
  return { noHI: true, html: `<div class="scroll"><div style="padding:70px 20px 120px;display:flex;flex-direction:column;gap:28px">
    <div style="display:flex;justify-content:space-between;align-items:flex-end;padding:0 4px">
      <div style="font:700 28px/35px var(--f);letter-spacing:-.8px">Progress</div><div class="t15" style="letter-spacing:-.4px">21 – 27 Sep</div></div>
    <div class="card" style="display:flex;gap:10px">
      ${[['64%', 'completion'], ['12 days', 'best streak'], ['18', 'habits done']].map(([v, l]) => `<div style="flex:1;padding:16px;display:flex;flex-direction:column;gap:4px"><div style="font:700 22px/28px var(--f);letter-spacing:-.6px">${v}</div><div class="t13 mut" style="letter-spacing:-.2px">${l}</div></div>`).join('')}</div>
    <div class="card" style="padding:24px 18px 20px;display:flex;flex-direction:column;gap:22px">
      <div class="hdr"><div class="t17s" style="letter-spacing:-.6px">Habits completed</div><div class="t15m" style="color:var(--navy2);letter-spacing:-.3px">avg 2.6 / day</div></div>
      <div style="display:flex;justify-content:space-between">
        ${bars.map(([v, l, hi]) => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px">
          <div style="width:28px;height:120px;border-radius:100px;background:#edf0f5;display:flex;align-items:flex-end;overflow:hidden"><i style="width:28px;height:${v * 30}px;border-radius:100px;background:${hi ? '#17866a' : 'var(--blue)'}"></i></div>
          <span style="font:${hi ? 600 : 500} 12px/15px var(--f);color:${hi ? 'var(--ink)' : 'var(--mut2)'}">${l}</span></div>`).join('')}
      </div></div>
    <div class="card" style="padding:2px 16px">
      ${by.map(([id, d, p], k) => `<div style="display:flex;align-items:center;gap:14px;height:103px;${k < 3 ? 'border-bottom:1px solid #eef0f6' : ''}">${chip(id, 50, 16)}
        <div style="flex:1;display:flex;flex-direction:column;gap:6px"><div class="t17s" style="letter-spacing:-.4px">${H[id].name}</div><div class="t15" style="letter-spacing:-.4px">${d}</div>
          <div style="height:6px;border-radius:100px;background:#edf0f5;overflow:hidden"><i style="display:block;height:6px;width:${p}%;border-radius:100px;background:${H[id].color}"></i></div></div>
        <div class="t15s" style="letter-spacing:-.3px">${p}%</div></div>`).join('')}
    </div></div></div>${tabBar('progress')}<div class="hi"></div>` };
};

/* 54 — Explore */
const CATALOG = [
  { id: 'meditate', name: 'Meditate', sub: '10 min · Mind', cat: 'Mind' },
  { id: 'stretch', name: 'Stretch', sub: '5 min · Fitness', cat: 'Fitness' },
  { id: 'sleep', name: 'Sleep', sub: '8 hours · Sleep', cat: 'Sleep' },
  { id: 'journal', name: 'Journal', sub: '5 min · Mind', cat: 'Mind' },
  { id: 'breathing', name: 'Mindful breathing', sub: '3 min · Mind', cat: 'Mind', kw: 'meditation calm breath' },
  { id: 'meditate', name: 'Morning meditation', sub: '15 min · Mind', cat: 'Mind', alt: 1 },
  { id: 'screen', name: 'Screen-free hour', sub: '1 hour · Health', cat: 'Health' },
  { id: 'water', name: 'Drink water', sub: '8 glasses · Health', cat: 'Health' },
  { id: 'walk', name: 'Walk', sub: '8 000 steps · Fitness', cat: 'Fitness' },
  { id: 'workout', name: 'Workout', sub: '30 min · Fitness', cat: 'Fitness' },
  { id: 'read', name: 'Read', sub: '20 min · Mind', cat: 'Mind' },
  { id: 'read', name: 'Read before bed', sub: 'Sleep better · 15 min', cat: 'Sleep', alt: 1 },
];
const addBtn = id => habit(id)
  ? `<span style="width:36px;height:36px;border-radius:18px;background:var(--blue);display:grid;place-items:center" aria-label="Added">${I.checkW14}</span>`
  : `<button data-a="quickAdd" data-v="${id}" aria-label="Add">${I.plusCircle36}</button>`;
SCREENS.explore = () => {
  const cats = ['All', 'Mind', 'Fitness', 'Sleep', 'Health'];
  const pop = CATALOG.slice(0, 4).concat(CATALOG.slice(6, 7)).filter(c => F.filter === 'All' || c.cat === F.filter);
  return { noHI: true, html: `<div class="scroll"><div style="padding:70px 20px 130px;display:flex;flex-direction:column;gap:20px">
    <div style="display:flex;flex-direction:column;gap:6px"><div class="h28">Explore</div><div class="t15">Find small habits that fit your day.</div></div>
    <button data-a="go" data-v="search" style="display:flex;align-items:center;gap:10px;height:50px;padding:0 16px;background:#fff;border:1px solid var(--line2);border-radius:12px" class="t15">${I.search20}Search habits</button>
    <div style="display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 -20px;padding:0 20px">${cats.map(c => `<button class="tchip ${F.filter === c ? 'onb' : ''}" style="flex:none" data-a="filter" data-v="${c}">${c}</button>`).join('')}</div>
    <div data-a="go" data-v="program" style="background:var(--blue);border-radius:20px;padding:20px;color:#fff;display:flex;flex-direction:column;gap:8px;cursor:pointer">
      <div style="font:600 12px/15px var(--f);letter-spacing:.06em;opacity:.8">PROGRAM · 7 DAYS</div>
      <div class="h22">Hydration reset</div>
      <div style="font:400 15px/19px var(--f);opacity:.9">Build the water habit in one week, one glass at a time.</div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding-top:6px">
        <span style="font:600 12px/15px var(--f);opacity:.85">${S.joined ? '1 287' : '1 286'} people joined</span>
        <button data-a="${S.joined ? 'go' : 'joinProgram'}" data-v="program" style="background:#fff;color:var(--blue);border-radius:100px;padding:9px 18px;font:600 15px/19px var(--f)">${S.joined ? 'Joined' : 'Join'}</button></div></div>
    <div class="hdr"><div class="t17s">Popular habits</div><button class="t13s blue" data-a="go" data-v="suggestions">See all ›</button></div>
    <div class="list" style="padding:4px 16px">
      ${pop.map(c => `<div class="row" data-a="startAdd" data-v="${c.id}">${chip(c.id, 38.4, 12)}<div class="grow"><div class="t15s">${c.name}</div><div class="t12">${c.sub}</div></div>${addBtn(c.id)}</div>`).join('') || '<div class="t15 center" style="padding:20px 0">No habits in this category yet.</div>'}
    </div>
    <div class="t17s">Because you read</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
      ${[['read', 'Read before bed', 'Sleep better · 15 min'], ['screen', 'No phone first hour', 'Focus · 60 min']].map(([id, n, s]) => `<div class="list" style="padding:16px;display:flex;flex-direction:column;gap:6px;cursor:pointer" data-a="startAdd" data-v="${id}">${chip(id, 36, 12)}<div class="t15s">${n}</div><div class="t12">${s}</div></div>`).join('')}
    </div></div></div>${tabBar('explore')}<div class="hi"></div>` };
};

/* 55 — Program · Hydration */
SCREENS.program = () => {
  const days = ['Start with 4 glasses', 'A glass when you wake up', 'One glass with each meal', 'Carry a water bottle', 'Reach 6 glasses', 'Swap one coffee for water', 'Hit your 8-glass goal'];
  return `<div class="scroll"><div class="shead" style="position:absolute">${back46()}<div class="h22">Program</div></div>
    <div class="spage">
      <div style="background:var(--blue);border-radius:20px;padding:22px 20px;color:#fff;display:flex;flex-direction:column;gap:8px">
        <div style="font:600 12px/15px var(--f);letter-spacing:.06em;opacity:.8">PROGRAM · 7 DAYS</div>
        <div class="h28">Hydration reset</div>
        <div style="font:400 15px/1.5 var(--f);opacity:.9">Build the water habit in one week, one small step a day.</div>
        <div style="display:flex;gap:16px;padding-top:6px" class="t13s"><span style="display:flex;gap:6px;align-items:center">${I.users}${S.joined ? '1 287' : '1 286'} joined</span><span style="display:flex;gap:6px;align-items:center">${I.clockW}2 min / day</span></div></div>
      <div class="sec">YOUR WEEK</div>
      <div class="list">${days.map((d, i) => `<div class="row" style="cursor:default">
        <span style="width:34px;height:34px;border-radius:17px;display:grid;place-items:center;font:600 15px var(--f);background:${i === 0 ? '#2b6fc2' : '#e3f0fe'};color:${i === 0 ? '#fff' : '#2b6fc2'}">${i + 1}</span>
        <div class="grow"><div class="t12s mut">Day ${i + 1}</div><div class="t15s">${d}</div></div>${S.joined && i === 0 ? '<span class="t12s" style="color:#17866a">Today</span>' : ''}</div>`).join('')}</div>
      <button class="btn h54 ${S.joined ? 'btn-ghost' : 'btn-blue'}" style="font-size:15px" data-a="${S.joined ? 'leaveProgram' : 'joinProgram'}">${S.joined ? 'Joined · Leave program' : 'Join program'}</button>
    </div></div>`;
};

/* 56 — Search */
const hlText = (name, q) => {
  if (!q) return esc(name);
  const i = name.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return esc(name);
  return esc(name.slice(0, i)) + `<span class="hl">${esc(name.slice(i, i + q.length))}</span>` + esc(name.slice(i + q.length));
};
function searchResults() {
  const q = F.search.trim();
  if (!q) return '';
  const ql = q.toLowerCase();
  const res = CATALOG.filter(c => (c.name + ' ' + (c.kw || '')).toLowerCase().includes(ql) || c.cat.toLowerCase().startsWith(ql)).sort((a, b) => a.name.toLowerCase().indexOf(ql) === 0 ? -1 : b.name.toLowerCase().indexOf(ql) === 0 ? 1 : 0);
  return `<div class="sec">RESULTS</div>` + (res.length
    ? `<div class="list">${res.map(c => `<div class="row" data-a="startAdd" data-v="${c.id}">${chip(c.id, 38, 12)}<div class="grow"><div class="t15s">${hlText(c.name, q)}</div><div class="t12">${c.sub}</div></div>${addBtn(c.id)}</div>`).join('')}</div>`
    : `<div class="list" style="padding:18px 16px" ><div class="t15">No habits match “${esc(q)}”.</div><div class="link t15s" style="margin-top:6px" data-a="addHabit">Create your own habit</div></div>`);
}
SCREENS.search = () => ({
  html: `<div class="scroll"><div style="padding:74px 20px 60px;display:flex;flex-direction:column;gap:14px">
    <div style="display:flex;align-items:center;gap:12px">
      <label style="flex:1;display:flex;align-items:center;gap:10px;height:49px;padding:0 14px;background:#fff;border:1.5px solid var(--blue);border-radius:12px">${I.search18}
        <input data-m="search" id="search-input" value="${esc(F.search)}" placeholder="Search habits" autocomplete="off" style="flex:1;border:0;outline:none;font:500 15px var(--f);background:none;min-width:0;caret-color:var(--blue)"></label>
      <button class="t15s blue" data-a="back">Cancel</button></div>
    <div id="results" style="display:flex;flex-direction:column;gap:14px">${searchResults()}</div>
    ${S.recent.length ? `<div class="sec">RECENT SEARCHES</div>
    <div class="list">${S.recent.map((r, i) => `<div class="row" data-a="recent" data-v="${esc(r)}">${I.history}<div class="grow t15m" style="color:var(--navy2)">${esc(r)}</div><button data-a="recentDel" data-v="${i}" aria-label="Remove" style="padding:4px">${I.x16}</button></div>`).join('')}</div>` : ''}
  </div></div>`,
  after(el) { const i = el.querySelector('#search-input'); if (i && document.activeElement !== i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } },
});

/* 57 — Profile */
SCREENS.profile = () => {
  const n = S.notif, rows = [
    ['bell', 'Notifications', n.allow ? 'On' : 'Off', 'notifications'],
    ['clock', 'Reminders', [n.daily && '08:00', n.evening && '20:30'].filter(Boolean).join(' · ') || 'Off', 'notifications'],
    ['heart', 'Apple Health', S.health.connected ? 'Connected' : 'Not connected', 'healthSettings', S.health.connected ? '#17866a' : ''],
    ['globe', 'Language', S.lang, 'language'],
    ['lock', 'Privacy & data', '', 'privacy'],
    ['help', 'Help & support', '', 'help'],
  ];
  const done = 47 + S.habits.filter(isDone).length;
  return { noHI: true, html: `<div class="scroll"><div style="padding:70px 20px 130px;display:flex;flex-direction:column;gap:20px">
    <div class="h28">Profile</div>
    <div class="list" style="padding:18px 16px;display:flex;align-items:center;gap:14px">
      <div style="width:64px;height:64px;border-radius:32px;background:var(--blue);color:#fff;display:grid;place-items:center;font:700 28px var(--f)">${esc(S.user.name[0] || 'D')}</div>
      <div style="flex:1;min-width:0"><div class="h22">${esc(S.user.name)}</div><div class="t13 mut" style="margin-top:3px;overflow:hidden;text-overflow:ellipsis">${esc(S.user.email)}</div></div>
      <button class="t15s blue" data-a="editProfile">Edit</button></div>
    <div class="list" style="padding:16px;display:flex">${[[S.firstDay ? 1 : S.streak, 'day streak'], [done, 'habits done'], [`${weekDoneCount()}/7`, 'this week']].map(([v, l]) => `<div style="flex:1;text-align:center"><div class="h22">${v}</div><div class="t12" style="margin-top:2px">${l}</div></div>`).join('')}</div>
    <div class="t13s mut">Settings</div>
    <div class="list" style="padding:4px 16px">${rows.map(([ic, l, v, to, c]) => `<div class="row" data-a="go" data-v="${to}">${ico34(ic)}<div class="grow t15s">${l}</div>${v ? `<span style="font:500 13px/16px var(--f);color:${c || 'var(--mut2)'}">${v}</span>` : ''}${I.chevR}</div>`).join('')}</div>
    <button class="list" data-a="dialog" data-v="signOut" style="padding:14px 16px;display:flex;align-items:center;gap:12px;text-align:left">${ico34('signout')}<span class="t15s" style="color:var(--red2)">Sign out</span></button>
    <div class="t12 center">BetterDay 1.0</div>
  </div></div>${tabBar('profile')}<div class="hi"></div>` };
};
DIALOGS.signOut = (p, f) => DIALOGS.confirm({ title: 'Sign out?', text: 'Your habits stay saved on this device.<br>Sign back in anytime.', cta: 'Sign out', action: 'signOut', icon: `<div style="width:60px;height:60px;border-radius:19px;background:#feecec;display:grid;place-items:center">${ico34('signout', 46)}</div>` }, f);
DIALOGS.deleteAccount = (p, f) => DIALOGS.confirm({ title: 'Delete your account?', text: 'All your habits and history will be erased.<br>This can\'t be undone.', cta: 'Delete account', action: 'deleteAccount' }, f);

/* 58 — Edit profile */
SCREENS.editProfile = () => {
  const p = F.profile || { name: S.user.name, email: S.user.email };
  return `${shead('Edit profile', '<button class="abs t15s blue" style="left:347px;top:83.5px" data-a="profileSave">Save</button>')}
    <div class="spage">
      <div style="display:flex;flex-direction:column;align-items:center;gap:10px;padding:4px 0 8px">
        <div style="width:96px;height:96px;border-radius:48px;background:var(--blue);color:#fff;display:grid;place-items:center;font:700 28px var(--f)" id="ep-av">${esc((p.name || 'D')[0])}</div>
        <button class="t15s blue" style="display:flex;align-items:center;gap:6px" data-a="toastMsg" data-v="Photo picker isn't part of this prototype">${I.camera}Change photo</button></div>
      <div style="display:flex;flex-direction:column;gap:8px"><label class="t13s" style="color:var(--navy2)" for="ep-n">First name</label><input id="ep-n" class="field2" data-m="profile.name" value="${esc(p.name)}"></div>
      <div style="display:flex;flex-direction:column;gap:8px"><label class="t13s" style="color:var(--navy2)" for="ep-e">Email</label><input id="ep-e" class="field2" type="email" data-m="profile.email" value="${esc(p.email)}"></div>
      <div class="sec">ACCOUNT</div>
      <div class="list">
        <div class="row" data-a="toastMsg" data-v="We sent a password link to ${esc(S.user.email)}">${ico34('key')}<div class="grow t15s">Change password</div>${I.chevR}</div>
        <div class="row" style="cursor:default">${ico34('calendar')}<div class="grow t15s">Member since</div><span style="font:500 13px var(--f);color:var(--mut2)">Sep 2026</span></div></div>
    </div>`;
};

/* 59 — Notifications */
SCREENS.notifications = () => {
  const n = S.notif, dis = n.allow ? '' : 'dis';
  const tRow = (ic, t, s, k) => `<div class="row" style="cursor:default">${ico34(ic)}<div class="grow"><div class="t15s">${t}</div><div class="t12" style="line-height:1.4">${s}</div></div>${toggle(n[k], 'notif" data-v="' + k, k === 'allow' ? '' : dis)}</div>`;
  return `<div class="scroll">${shead('Notifications')}<div class="spage">
    <div class="list">${tRow('bell', 'Allow notifications', 'Reminders, streaks and summaries', 'allow')}</div>
    <div class="sec">REMINDERS</div>
    <div class="list" style="${n.allow ? '' : 'opacity:.6'}">${tRow('clock', 'Daily reminder', 'Every day at 08:00', 'daily')}${tRow('moon', 'Evening recap', "What's left, at 20:30", 'evening')}${tRow('flame', 'Streak alerts', 'When a streak is about to break', 'streak')}${tRow('chart', 'Weekly summary', 'Sundays at 18:00', 'weekly')}</div>
    <div class="sec">PER HABIT</div>
    <div class="list">${S.habits.map(h => `<div class="row" data-a="editHabit" data-v="${h.id}">${chip(h.id, 34, 12)}<div class="grow t15s">${esc(hname(h))}</div><span style="font:500 13px var(--f);color:var(--mut2)">${h.remind ? (h.id === 'water' ? 'Every 2 h' : h.time) : 'Off'}</span>${I.chevR}</div>`).join('')}</div>
  </div></div>`;
};

/* 60 — Apple Health */
SCREENS.healthSettings = () => {
  const hc = S.health, c = hc.connected, dis = c ? '' : 'dis';
  const t = (ic, l, k) => `<div class="row" style="cursor:default">${ic}<div class="grow t15s">${l}</div>${toggle(c && hc[k], 'health" data-v="' + k, dis)}</div>`;
  return `<div class="scroll">${shead('Apple Health')}<div class="spage">
    <div class="list" style="padding:22px 16px;display:flex;flex-direction:column;align-items:center;gap:10px">${I.health56}
      ${c ? `<span class="pill" style="background:#def5ec;padding:6px 12px;color:#17866a" class="t13s"><span style="display:flex">${I.checkG14}</span><b class="t13s">Connected</b></span><span class="t13 mut">Last sync · ${hc.synced === 'just now' ? 'now' : hc.synced}</span>`
        : `<span class="pill t13s" style="background:#eef1f6;padding:6px 12px;color:var(--mut2)">Not connected</span><span class="t13 mut">Connect to update Walk automatically</span>`}</div>
    <div class="sec">BETTERDAY CAN READ</div>
    <div class="list" style="${c ? '' : 'opacity:.6'}">${t(chip('walk', 34, 12), 'Steps', 'steps')}${t(chip('workout', 34, 12), 'Workouts', 'workouts')}${t(ico34('mindful'), 'Mindful minutes', 'mindful')}${t(ico34('sleep'), 'Sleep', 'sleep')}</div>
    <div class="sec">BETTERDAY CAN WRITE</div>
    <div class="list" style="${c ? '' : 'opacity:.6'}">${t(chip('water', 34, 12), 'Water', 'wWater')}${t(ico34('mindful'), 'Mindful minutes', 'wMindful')}</div>
    <div style="height:6px"></div>
    ${c ? `<button class="btn h54" data-a="healthDisconnect" style="background:#fff;border:1px solid #facccc;color:var(--red2);font-size:15px">Disconnect Apple Health</button>`
        : `<button class="btn btn-blue h54" data-a="healthModal" style="font-size:15px">Connect Apple Health</button>`}
  </div></div>`;
};

/* 61 — Language */
SCREENS.language = () => {
  const L = [['English', 'English'], ['Français', 'French'], ['Deutsch', 'German'], ['Italiano', 'Italian'], ['Español', 'Spanish']];
  return `${shead('Language')}<div class="spage">
    <div class="list">${L.map(([n, e]) => `<div class="row" data-a="lang" data-v="${n}"><div class="grow"><div class="t15s">${n}</div><div class="t12" style="line-height:1.4">${e}</div></div>${S.lang === n ? I.check20 : ''}</div>`).join('')}</div>
    <div class="t13 mut" style="line-height:1.5">BetterDay follows your iPhone language by default. You can change it here anytime.</div></div>`;
};

/* 62 — Privacy & data */
SCREENS.privacy = () => `<div class="scroll">${shead('Privacy &amp; data')}<div class="spage">
  <div class="list" style="padding:16px;display:flex;align-items:center;gap:12px">${I.shield40}<div class="grow"><div class="t15s">Your data stays yours</div><div class="t12" style="line-height:1.4">Habits are stored on your iPhone and in your private iCloud.</div></div></div>
  <div class="sec">PREFERENCES</div>
  <div class="list">
    <div class="row" style="cursor:default">${ico34('chart')}<div class="grow"><div class="t15s">Share anonymous usage</div><div class="t12" style="line-height:1.4">Helps us improve BetterDay</div></div>${toggle(S.privacy.usage, 'privacy" data-v="usage')}</div>
    <div class="row" style="cursor:default">${ico34('sparkle')}<div class="grow"><div class="t15s">Personalized suggestions</div><div class="t12" style="line-height:1.4">Based on your habits</div></div>${toggle(S.privacy.personal, 'privacy" data-v="personal')}</div></div>
  <div class="sec">YOUR DATA</div>
  <div class="list">
    <div class="row" data-a="toastMsg" data-v="Your export is on its way to ${esc(S.user.email)}">${ico34('export')}<div class="grow t15s">Export my data</div>${I.chevR}</div>
    <div class="row" data-a="go" data-v="terms">${ico34('doc')}<div class="grow t15s">Terms &amp; Privacy Policy</div>${I.chevR}</div></div>
  <div class="list"><div class="row" data-a="dialog" data-v="deleteAccount">${ico34('trash')}<div class="grow t15s" style="color:var(--red2)">Delete account</div></div></div>
</div></div>`;

/* 63 — Help & support */
const FAQ = [
  ['How do streaks work?', 'Your streak grows by one each day you complete all your habits. Miss a day and it starts again — your history stays in Progress.'],
  ['Can I pause a habit?', 'Yes. Open the habit, tap ··· and choose Archive habit. It leaves your day but keeps its history.'],
  ['How does Apple Health sync?', 'BetterDay reads your steps and workouts from Apple Health, so Walk updates on its own. Choose what is shared in Profile › Apple Health.'],
  ['How do I change my goals?', 'Open a habit, tap ··· and adjust the daily goal with − and +. The change applies from today.'],
];
SCREENS.help = () => `<div class="scroll">${shead('Help &amp; support')}<div class="spage">
  <div class="sec">FREQUENT QUESTIONS</div>
  <div class="list">${FAQ.map(([q, a], i) => `<div style="border-bottom:${i < 3 ? '1px solid var(--line2)' : '0'}"><div class="row" style="border:0" data-a="faq" data-v="${i}"><div class="grow t15s">${q}</div><span style="transition:transform .2s;transform:rotate(${F.faq === i ? 90 : 0}deg)">${I.chevR}</span></div>${F.faq === i ? `<div class="faq">${a}</div>` : ''}</div>`).join('')}</div>
  <div class="sec">CONTACT US</div>
  <div class="list">
    <div class="row" data-a="toastMsg" data-v="Chat opens in the full app">${ico34('chat')}<div class="grow"><div class="t15s">Chat with us</div><div class="t12" style="line-height:1.4">Usually replies in a few hours</div></div>${I.chevR}</div>
    <div class="row" data-a="copyMail">${ico34('mail')}<div class="grow"><div class="t15s">Email support</div><div class="t12" style="line-height:1.4">support@betterday.app</div></div>${I.chevR}</div></div>
  <div class="t12 center">BetterDay 1.0 (27)</div>
</div></div>`;

/* 64 — Terms & Privacy */
const LEGAL = {
  Terms: [['1. Using BetterDay', 'BetterDay helps you build small daily habits. You need an account to save your progress and sync it across your devices.'], ['2. Your account', 'Keep your sign-in details private. You can edit or delete your account at any time from Profile › Privacy & data.'], ['3. Health data', 'If you connect Apple Health, BetterDay only reads the data types you allow. Health data is never sold or used for advertising.'], ['4. Notifications', 'Reminders are optional. You choose when they arrive and can turn them off in Profile › Notifications.']],
  Privacy: [['1. What we store', 'Your habits, goals and check-ins are stored on your iPhone and in your private iCloud.'], ['2. What we never do', 'We never sell your data and never show you ads based on your habits or health data.'], ['3. Anonymous usage', 'If you opt in, we collect anonymous usage counts to improve the app. You can turn this off at any time.'], ['4. Your rights', 'Export or delete everything from Profile › Privacy & data. Deletion is permanent.']],
};
SCREENS.terms = () => `<div class="scroll">${shead('Terms &amp; Privacy')}<div class="spage">
  <div class="seg2">${['Terms', 'Privacy'].map(t => `<button class="${F.terms === t ? 'on' : ''}" data-a="termsTab" data-v="${t}">${t}</button>`).join('')}</div>
  <div class="list" style="padding:20px 20px 22px;display:flex;flex-direction:column;gap:10px">
    <div class="t12s mut">Last updated · 1 October 2026</div>
    ${LEGAL[F.terms].map(([h, t]) => `<div class="t15s">${h}</div><div style="font:400 15px/1.5 var(--f);color:var(--navy2)">${t}</div>`).join('')}
  </div></div></div>`;
