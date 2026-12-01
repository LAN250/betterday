/* BetterDay prototype — launch, auth & onboarding screens (Figma 01–09, 15–18) */
const SCREENS = {}, SHEETS = {}, MODALS = {}, DIALOGS = {};

/* 01 — iPhone home screen */
SCREENS.launcher = () => {
  const xs = [32.4, 126.9, 221.3, 315.8], ys = [77.2, 185.5, 293.8, 409.6, 517.9];
  let icons = '';
  ys.forEach((y, r) => xs.forEach((x, c) => {
    if (r === 2 && c === 1) {
      icons += `<button class="abs" data-a="openApp" style="left:${x}px;top:${y}px;width:66.2px;display:flex;flex-direction:column;align-items:center;gap:8px" aria-label="Open BetterDay">
        <img src="assets/logo.png" alt="" style="width:66.2px;height:66.5px;display:block">
        <span style="font:700 11.4px/14.5px var(--f);color:#fff">BetterDay</span></button>`;
    } else {
      icons += `<div class="abs" style="left:${x}px;top:${y}px;width:66.2px;height:80.4px">
        <div style="width:66.2px;height:66.5px;border-radius:16px;background:rgba(255,255,255,.22)"></div>
        <div style="margin:7.5px auto 0;width:36.3px;height:6.4px;border-radius:3.2px;background:rgba(255,255,255,.3)"></div></div>`;
    }
  }));
  const dock = [38.8, 129, 219.2, 309.4].map(x => `<div class="abs" style="left:${x - 14}px;top:15px;width:66.2px;height:66.5px;border-radius:16px;background:rgba(255,255,255,.3)"></div>`).join('');
  return {
    bg: 'linear-gradient(165deg,#1e2a6b 0%,#4b3a9a 50%,#b8527f 100%)', light: true, noHI: true,
    html: `${icons}
      <div class="abs" style="left:187.4px;top:747px;display:flex;gap:8.5px">${[0.4, 1, 0.4].map(o => `<i style="width:7.5px;height:7.5px;border-radius:50%;background:#fff;opacity:${o}"></i>`).join('')}</div>
      <div class="abs" style="left:14px;top:763.1px;width:386.4px;height:96.5px;border-radius:34px;background:rgba(255,255,255,.2)">${dock}</div>
`,
  };
};

/* 02 — Splash */
SCREENS.splash = () => ({
  bg: 'linear-gradient(180deg,#e6f0ff 0%,#f4f9fc 55%,#fff6ec 100%)',
  html: `<img src="assets/logo.png" alt="BetterDay" class="abs" style="left:147.4px;top:360.3px;width:119.5px;height:120.1px">
    <div class="abs center" style="left:0;right:0;top:507.8px;font:700 28px/35px var(--f);color:var(--blue)">BetterDay</div>
    <div class="abs" style="left:185.8px;top:800px;display:flex;gap:8.5px">${['#1B5FE8', '#9FBDF5', '#D3E1FA'].map((c, i) => `<i style="width:8.6px;height:8.6px;border-radius:50%;background:${c};animation:pulse 1s ${i * 0.18}s infinite"></i>`).join('')}</div>`,
  after() { clearTimeout(window.__splash); window.__splash = setTimeout(() => { if (cur().n === 'splash') S.authed && S.onboarded ? reset('home', {}, 'fade') : reset('welcome', {}, 'fade'); }, 1500); },
});

/* 03 — Welcome */
SCREENS.welcome = () => {
  const prow = (id, name, sub, fill, done, last) => `
    <div style="display:flex;align-items:center;gap:12px;padding:12px 0;${last ? '' : 'border-bottom:1px solid var(--line)'}">
      ${chip(id, 40)}
      <div style="flex:1;display:flex;flex-direction:column;gap:5px"><div class="t15s">${name}</div><div class="t12" style="color:var(--mut)">${sub}</div>
        <div class="bar"><i style="width:${fill}%;background:${H[id].color}"></i></div></div>
      ${done ? `<div style="width:24px;height:24px;border-radius:50%;background:var(--blue);display:grid;place-items:center">${I.checkW14}</div>` : `<div style="width:24px;height:24px;border-radius:50%;border:2px solid #c9d3e3"></div>`}
    </div>`;
  return `
  <div class="abs" style="left:20px;top:74px;width:362px;height:330px;border-radius:28px;background:var(--blue-soft);overflow:hidden">
    <div class="abs" style="left:30px;top:30px;height:56px;padding:10px 16px 10px 12px;border-radius:100px;background:#fff;display:flex;align-items:center;gap:10px">
      <div class="ringwrap" style="width:36px;height:36px">${ring(36, 0.72, 0.92, '#eaf0fd', '#1b5fe8')}</div>
      <div><div class="t15s">2 of 3 done</div><div style="font:500 12px/15px var(--f);color:var(--mut)">12-day streak</div></div>
    </div>
    <div class="abs" style="left:30px;top:96px;width:302px;padding:6px 12px 6px 16px;border-radius:20px;background:#fff;box-shadow:0 8px 24px rgba(15,27,61,.08)">
      ${prow('water', 'Drink water', '6 of 8 glasses', 75, false)}${prow('walk', 'Walk', '8 214 steps', 100, true)}${prow('read', 'Read', '20 of 20 min', 100, true, true)}
    </div>
  </div>
  <div class="abs" style="left:20px;top:420px;width:362px;display:flex;flex-direction:column;gap:12px">
    <div style="display:flex;align-items:center;gap:10px"><img src="assets/logo.png" alt="" style="width:32px;height:32px;border-radius:8px"><span style="font:700 17px/21px var(--f);color:var(--blue)">BetterDay</span></div>
    <div class="h28l">Habits you can actually keep.</div>
    <div class="para">Track water, steps, workouts and reading in one place, and watch your week fill up.</div>
  </div>
  <div class="abs" style="left:20px;top:643px;width:362px;display:flex;flex-direction:column;align-items:center;gap:14px">
    <button class="btn btn-blue h54" data-a="go" data-v="signup">Get started</button>
    <div style="font:500 13px/16px var(--f);color:var(--mut)">or continue with</div>
    <div style="display:flex;gap:10px">
      ${[['apple', 'Apple'], ['google', 'Google'], ['facebook', 'Facebook']].map(([k, l]) => `<button data-a="oauth" data-v="${k}" style="width:100px;height:52px;border-radius:16px;background:#fff;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;gap:6px;font:600 14px/18px var(--f)">${I[k]}${l}</button>`).join('')}
    </div>
    <div style="padding-top:6px;font:400 15px/19px var(--f);color:var(--mut)">Already have an account? <span class="link" data-a="go" data-v="signin">Sign in</span></div>
  </div>`;
};

/* 04 — Continue with Google / Apple / Facebook (sheet over Welcome) */
SHEETS.oauth = (p, fresh) => {
  const prov = { google: ['Google', I.google47], apple: ['Apple', `<div style="width:47px;height:47px;border-radius:13px;background:#f2f6fc;display:grid;place-items:center">${I.apple}</div>`], facebook: ['Facebook', `<div style="width:47px;height:47px;border-radius:13px;background:#f2f6fc;display:grid;place-items:center">${I.facebook}</div>`] }[p.provider || 'google'];
  return `<div class="sheet solid" style="height:393px;padding:0;display:block;${fresh ? '' : 'animation:none'}">
    <div class="abs" style="left:185.8px;top:13.4px;width:42.7px;height:5.4px;border-radius:3px;background:#d5deec"></div>
    <div class="abs" style="left:24.7px;top:42.3px;display:flex;gap:12.7px;align-items:center">${prov[1]}
      <div><div class="t17s">Continue with ${prov[0]}</div><div style="font:400 13px/16px var(--f);color:var(--mut2);margin-top:4px">BetterDay will receive your name and email.</div></div></div>
    <div class="abs" style="left:25.2px;top:107.2px;width:364px;height:74px;border-radius:16px;background:#f3f8ff;border:1px solid var(--blue);display:flex;align-items:center;padding:0 22px 0 15.5px;gap:12.8px">
      <div style="width:42.7px;height:42.9px;border-radius:50%;background:#cfe0fb;display:grid;place-items:center;font:600 17px var(--f);color:var(--blue)">${esc(S.user.name[0] || 'D')}</div>
      <div style="flex:1"><div class="t15s">${esc(S.user.name)}</div><div style="font:400 13px/16px var(--f);color:var(--mut2);margin-top:3px">${esc(S.user.email)}</div></div>${I.checkBlue}</div>
    <button class="btn btn-blue abs" data-a="oauthContinue" style="left:24.7px;top:198.9px;width:365.1px;height:57.9px">Continue as ${esc(S.user.name)}</button>
    <button class="btn btn-out abs" data-a="oauthOther" style="left:25.2px;top:274.5px;width:364px">Use another account</button>
    <button class="abs t15s mut" data-a="closeOverlay" style="left:0;right:0;top:340px;text-align:center">Cancel</button>
  </div>`;
};

/* 05 — Create account */
SCREENS.signup = () => {
  const f = F.signup, e = f.errs;
  const fld = (k, label, ph, type = 'text') => `
    <div><label class="label" for="su-${k}">${label}</label>
      <input id="su-${k}" class="field ${e[k] ? 'err' : ''}" data-m="signup.${k}" type="${type}" placeholder="${ph}" value="${esc(f[k])}" autocomplete="off">
      ${e[k] ? `<div class="errtxt">${e[k]}</div>` : ''}</div>`;
  return `<div class="scroll"><div style="position:relative;min-height:874px">
    <div class="abs" style="left:24.7px;top:57.9px">${back47()}</div>
    <div class="abs" style="left:24.7px;top:134.6px;right:24px">
      <div class="h28">Create your account</div>
      <div class="t15" style="margin-top:12.5px">It takes less than a minute.</div>
      <div style="display:flex;flex-direction:column;gap:18.5px;margin-top:28.1px;width:364.5px">
        ${fld('name', 'First name', 'Your first name')}${fld('email', 'Email', 'you@example.com', 'email')}${fld('pass', 'Password', 'At least 8 characters', 'password')}
      </div>
      <button data-a="toggleTerms" style="display:flex;align-items:center;gap:12.7px;margin-top:29.5px">${f.terms ? I.cbOn : I.cbOff}<span style="font:400 13px/16px var(--f);color:${e.terms ? 'var(--err)' : 'var(--mut2)'}">I agree to the Terms and Privacy Policy</span></button>
      <button class="btn btn-blue" data-a="signupSubmit" style="margin-top:26.8px;width:365.1px;height:57.9px">Create account</button>
    </div>
    <div class="abs center" style="left:0;right:0;top:826.6px;font:400 15px/19px var(--f);color:var(--mut2)">Already have an account? <span class="link" data-a="replace" data-v="signin">Sign in</span></div>
  </div></div>`;
};

/* 15 / 16 — Sign in (+ error state) */
SCREENS.signin = () => {
  const f = F.signin;
  return `<div class="abs" style="left:24.7px;top:57.9px">${back47()}</div>
  <div class="abs" style="left:24.7px;top:138.9px;width:364.9px">
    <div class="h28">Welcome back</div>
    <div class="t15" style="margin-top:12.5px">Sign in to keep your streak going.</div>
    <div style="margin-top:34.5px"><label class="label" for="si-email">Email</label>
      <input id="si-email" class="field" data-m="signin.email" type="email" placeholder="you@example.com" value="${esc(f.email)}" autocomplete="off"></div>
    <div style="margin-top:21px"><label class="label" for="si-pass">Password</label>
      <input id="si-pass" class="field ${f.err ? 'err' : ''}" data-m="signin.pass" type="password" placeholder="Your password" value="${esc(f.pass)}">
      ${f.err ? `<div class="errtxt" style="margin-left:4.5px">${f.err}</div>` : ''}</div>
    <div style="text-align:right;margin-top:${f.err ? 14 : 31.4}px"><span class="link t15s" data-a="go" data-v="forgot">Forgot password?</span></div>
    <button class="btn btn-blue" data-a="signinSubmit" style="margin-top:23px;width:365.1px;height:57.9px">Sign in</button>
  </div>
  <div class="abs center" style="left:0;right:0;top:826.6px;font:400 15px/19px var(--f);color:var(--mut2)">New here? <span class="link" data-a="replace" data-v="signup">Create an account</span></div>`;
};

/* 17 — Forgot password */
SCREENS.forgot = () => `
  <div class="abs" style="left:24px;top:56px">${back46()}</div>
  <div class="abs" style="left:24px;right:24px;top:130px;display:flex;flex-direction:column;gap:8px">
    <div class="h28">Reset password</div>
    <div class="para">Enter the email you signed up with. We'll send you a link to choose a new password.</div>
    <div style="height:18px"></div>
    <label class="t13s" style="color:var(--navy2)" for="fp-email">Email</label>
    <input id="fp-email" class="field2" data-m="forgot.email" type="email" value="${esc(F.forgot.email)}" style="height:54px;border:1.5px solid var(--blue);padding:0 15.5px">
    <div style="height:16px"></div>
    <button class="btn btn-blue h56 t15s" style="font-size:15px" data-a="sendReset">Send reset link</button>
  </div>
  <div class="abs center" style="left:0;right:0;top:818px;font:400 15px/19px var(--f);color:var(--mut2)">Remember it? <span class="link" data-a="backTo" data-v="signin">Sign in</span></div>`;

/* 18 — Check your email */
SCREENS.checkEmail = () => `
  <div class="abs" style="left:32px;right:32px;top:217px;display:flex;flex-direction:column;align-items:center;gap:12px">
    ${I.mail112}<div style="height:12px"></div>
    <div class="h28">Check your email</div>
    <div class="para center">We sent a reset link to ${esc(F.forgot.email || S.user.email)}. It expires in 30 minutes.</div>
    <div style="height:20px"></div>
    <button class="btn btn-blue h56" style="font-size:15px" data-a="toastMsg" data-v="The mail app isn't part of this prototype">Open mail app</button>
    <div style="padding-top:8px;font:400 15px/19px var(--f);color:var(--mut2)">Didn't get it? <span class="link" data-a="toastMsg" data-v="Reset link sent again">Resend link</span></div>
  </div>
  <div class="abs center link t15s" style="left:0;right:0;top:818px" data-a="backTo" data-v="signin">Back to sign in</div>`;

/* 06 — Onboarding · Habits */
const OB_HABITS = ['water', 'walk', 'workout', 'read', 'meditate', 'stretch', 'sleep', 'journal'];
const obNav = step => `<div class="obnav">${back47()}
  <div class="obseg">${[1, 2, 3].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div>
  <button class="t15s mut" data-a="obSkip" data-v="${step}">Skip</button></div>`;
SCREENS.obHabits = () => {
  const sel = F.ob.sel;
  const cards = OB_HABITS.map((id, i) => {
    const on = sel.includes(id), x = i % 2 ? 214.7 : 21.5, y = 270.8 + Math.floor(i / 2) * 115.8;
    return `<button class="obcard abs ${on ? 'on' : ''}" data-a="obToggle" data-v="${id}" style="left:${x}px;top:${y}px" aria-pressed="${on}">
      <div class="abs" style="left:14px;top:14px">${chip(id, 39)}</div>
      <div class="abs t15s" style="left:14px;top:64.3px">${H[id].name}</div>
      <div class="abs" style="left:${on ? 141 : 142}px;top:${on ? 10 : 11}px">${on ? I.cbOn : I.cbOff}</div></button>`;
  }).join('');
  return `${obNav(1)}
    <div class="abs" style="left:20.4px;top:129.3px;width:340px"><div class="h28l">What do you want to work on?</div>
      <div class="para" style="margin-top:10px">Pick the habits you'd like to start with. You can change them anytime.</div></div>
    ${cards}
    <button class="btn btn-blue abs ${sel.length ? '' : 'dis'}" data-a="obNext" data-v="2" style="left:20.4px;top:788px;width:373.6px;height:57.9px">Continue · ${sel.length} selected</button>`;
};

/* 07 — Onboarding · Goals */
SCREENS.obGoals = () => {
  const rows = F.ob.sel.map(id => {
    const g = F.ob.goals[id] ?? H[id].goal;
    return `<div class="obrow">
      ${chip(id, 47, 15)}
      <div style="flex:1;margin-left:12.8px"><div class="t15s">${H[id].name}</div><div class="t13 mut" style="margin-top:0.2px">${goalText(id, g, true)}</div></div>
      ${stepBtn('-', 'obGoal', id + ':-', g <= H[id].min ? 'off' : '')}<div style="width:12.8px"></div>${stepBtn('+', 'obGoal', id + ':+', g >= H[id].max ? 'off' : '')}</div>`;
  }).join('');
  return `${obNav(2)}
    <div class="abs" style="left:20.4px;top:129.3px"><div class="h28">Set your daily goals</div><div class="t15" style="margin-top:8.4px">Start small. You can raise them later.</div></div>
    <div class="abs scroll" style="left:20.4px;right:8px;top:216.4px;bottom:100px;inset:216.4px 8px 100px 20.4px">
      <div style="display:flex;flex-direction:column;gap:12.9px;width:373.6px">${rows}</div></div>
    <button class="btn btn-blue abs" data-a="obNext" data-v="3" style="left:20.4px;top:788px;width:373.6px;height:57.9px">Continue</button>`;
};

/* 08 — Onboarding · Reminders */
SCREENS.obReminders = () => {
  const r = (ic, t, s, k) => `<div class="obrow">${ic}<div style="flex:1;margin-left:12.8px"><div class="t15s">${t}</div><div class="t13 mut">${s}</div></div>${toggle(F.ob[k], 'obToggleOpt" data-v="' + k)}</div>`;
  return `${obNav(3)}
    <div class="abs" style="left:20.4px;top:129.3px;width:345px"><div class="h28">Stay on track</div><div class="t15" style="margin-top:8.6px">A gentle nudge when it's time. Change it anytime.</div></div>
    <div class="abs" style="left:20.4px;top:216.4px;width:373.6px;display:flex;flex-direction:column;gap:12.9px">
      ${r(ico34('bell', 47), 'Daily reminder', 'Every day at 08:00', 'daily')}
      ${r(ico34('moon', 47), 'Evening recap', "What's left, at 20:30", 'evening')}
      ${r(scaleSvg(I.health64, 47), 'Apple Health', 'Count your steps automatically', 'health')}
    </div>
    <button class="btn btn-blue abs" data-a="obFinish" data-v="1" style="left:20.4px;top:746.4px;width:373.6px;height:57.9px">Allow notifications &amp; finish</button>
    <button class="abs t15s mut" data-a="obFinish" data-v="0" style="left:0;right:0;top:824.5px;text-align:center">Not now</button>`;
};

/* 09 — You're all set */
SCREENS.allSet = () => {
  const hs = S.habits;
  const pills = hs.slice(0, 4).map(h => `<span style="display:inline-flex;align-items:center;height:36.5px;padding:0 15px;border-radius:18px;background:${meta(h).bg};font:600 13px/16px var(--f);color:${meta(h).pill}">${hname(h)}</span>`).join('');
  return `
    <div class="abs enter-zoom" style="left:147.4px;top:203.7px;width:119.5px;height:120.1px;border-radius:50%;background:var(--blue);display:grid;place-items:center">${I.bigCheck}</div>
    <div class="abs center" style="left:0;right:0;top:361.9px"><div class="h28">You're all set, ${esc(S.user.name)}</div>
      <div class="t15" style="margin-top:17.9px;line-height:24px">Your ${hs.length} habit${hs.length > 1 ? 's are' : ' is'} on your home screen.<br>Start with ${hs[0] && hs[0].id === 'water' ? 'a glass of water' : hname(hs[0]).toLowerCase()}.</div></div>
    <div class="abs" style="left:20px;right:20px;top:496px;display:flex;justify-content:center;flex-wrap:wrap;gap:11.5px">${pills}</div>
    <button class="btn btn-blue abs" data-a="goHome" style="left:28.9px;top:788px;width:356.5px;height:57.9px">Go to my day</button>`;
};
