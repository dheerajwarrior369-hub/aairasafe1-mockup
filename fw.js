/* aairasafe1 — clickable mockup. Plain JS, hash routing, no build step. Frame shared with the ehn1 and mangla1 mockups. */
'use strict';
const THEME = 'a';
/* ================= helpers ================= */
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const num = n => (Math.round(n * 100) / 100).toLocaleString('en-IN');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const IC = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  tasks: '<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m8 9 1.5 1.5L12 8M8 15l1.5 1.5L12 14M14.5 9.5H17M14.5 15.5H17"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  factory: '<path d="M3 21V10l5 3v-3l5 3V4h5l3 17z"/><path d="M3 21h18M8 17h2M13 17h2"/>',
  store: '<path d="M4 10v10h16V10"/><path d="M3 4h18l-1.5 6a2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0 2.5 2.5 0 0 1-5 0z"/><path d="M10 20v-5h4v5"/>',
  rupee: '<path d="M6 3h12M6 8h12M6 13h3c6.67 0 6.67-10 0-10"/><path d="m6 13 8.5 8"/>',
  mega: '<path d="m3 11 18-5v12L3 14z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  drum: '<ellipse cx="12" cy="5" rx="7" ry="2.5"/><path d="M5 5v14c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5"/><path d="M5 10c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5M5 15c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>',
  clip: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>',
  flask: '<path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/>',
  pkg: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62L18.3 9.38a1 1 0 0 0-.78-.38H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M9 7h6M9 11h4"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15v2M11 11v6M15 7v10M19 12v5"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  bulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 22h4"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4M8 13h8M8 17h5"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18M16 10a4 4 0 0 1-8 0"/>',
  network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5 5 16.5M12 11.5l7 5"/>',
  building: '<path d="M3 21V8l9-5 9 5v13"/><path d="M7 21v-8h10v8M7 17h10"/>',
  inst: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2l8 5H4z"/>',
  checksq: '<path d="m9 11 3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  msg: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  plusc: '<circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  sort: '<path d="m3 16 4 4 4-4M7 20V4M21 8l-4-4-4 4M17 4v16"/>',
  chevR: '<path d="m9 18 6-6-6-6"/>',
  chevL: '<path d="m15 18-6-6 6-6"/>',
  share: '<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.9-1"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  pdf: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 14h1.5a1.5 1.5 0 0 0 0-3H8v6M13 11v6h1a3 3 0 0 0 0-6z"/>',
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  tag: '<path d="M12.6 2.6A2 2 0 0 0 11.2 2H4a2 2 0 0 0-2 2v7.2a2 2 0 0 0 .6 1.4l8.7 8.7a2.4 2.4 0 0 0 3.4 0l6.6-6.6a2.4 2.4 0 0 0 0-3.4z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  form: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 12h4M15 10v4"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  bottle: '<path d="M10 2h4v3l2 3v12a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V8l2-3z"/><path d="M8 12h8"/>',
  alert: '<path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/><path d="M12 9v4M12 17h.01"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  spark: '<path d="M12 3l1.9 5.8L20 10l-6.1 1.2L12 17l-1.9-5.8L4 10l6.1-1.2z"/><path d="M19 17l.8 2.2L22 20l-2.2.8L19 23l-.8-2.2L16 20l2.2-.8z"/>',
  faceid: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01M12 9v3"/>',
  del: '<path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Z"/><path d="m18 9-6 6M12 9l6 6"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
  gps: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="8"/>',
};
const ic = (n, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ''}</svg>`;
const tl = s => `<span class="tl ${s}"><i></i><i></i><i></i></span>`;
const sigWord = { g: 'Good', y: 'Watch', r: 'Low' };
const pill = (cls, t) => `<span class="pill ${cls}">${t}</span>`;

function row(o) {
  const at = o.go ? `data-go="${o.go}"` : o.act ? `data-act="${o.act}" ${o.data || ''}` : '';
  const lead = o.icon ? `<span class="ico sm ${o.cls || ''}" ${o.c ? `style="background:${o.c}"` : ''}>${ic(o.icon)}</span>` : (o.lead || '');
  return `<div class="row ${o.icon ? 'ind' : ''} ${o.rc || ''}" ${o.ind ? `style="--ind:${o.ind}px"` : ''} ${at}>${lead}<div class="t">${o.t}${o.s ? `<small>${o.s}</small>` : ''}</div>${o.v !== undefined ? `<div class="v ${o.vk ? 'k' : ''}">${o.v}</div>` : ''}${o.go && o.chev !== false ? ic('chevR', 'chev') : ''}</div>`;
}
const group = (rows, h, f) => `${h ? `<div class="sec-h">${h}</div>` : ''}<div class="group">${rows.join('')}</div>${f ? `<div class="sec-f">${f}</div>` : ''}`;
const seg = (k, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${S[k] === v ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
const chips = (k, opts, cls = '') => `<div class="chips ${cls}">${opts.map(([v, l]) => `<button class="chip ${S[k] === v ? 'on' : ''}" data-act="set" data-k="${k}" data-v="${v}">${l}</button>`).join('')}</div>`;
const search = (k, ph) => `<label class="search">${ic('search')}<input id="q-${k}" data-k="${k}" placeholder="${ph}" value="${esc(S[k] || '')}" autocomplete="off"></label>`;
const nb = (icon, attr) => `<button class="nbtn" ${attr}>${ic(icon)}</button>`;
const nbt = (t, attr) => `<button class="nbtn txt" ${attr}>${t}</button>`;
const appI = (go, icon, cls, label, badge, lock) => `<div class="app" data-go="${go}"><span class="ico ${cls}">${ic(icon)}${badge ? `<span class="badge">${badge}</span>` : ''}${lock ? `<span class="badge lock">${ic('lock')}</span>` : ''}</span><span>${label}</span></div>`;
const stepper = (act, val, data = '') => `<div class="step"><button data-act="${act}" data-d="-1" ${data}>−</button><input value="${val}" readonly><button data-act="${act}" data-d="1" ${data}>+</button></div>`;
const exportBtn = key => nb('share', `data-act="export" data-key="${key}"`);


/* ================= router ================= */
const ROUTES = [];
const route = (re, fn) => ROUTES.push([re, fn]);
let Q = new URLSearchParams(), FRESH = true, curEl = null, curPath = null, curS = null, curFull = null;
/* back stack: the back button returns to the screen you came from */
let HIST = [], BACKNAV = false, NOPUSH = false, CLEAR = false;
const ROOTS = ['/', '/tasks', '/alerts', '/me', '/login'];
const parse = () => { const h = location.hash.slice(1) || '/'; const [p, q = ''] = h.split('?'); return { p, q: new URLSearchParams(q) }; };
const depth = p => p === '/' ? 0 : p.split('/').filter(Boolean).length;
function resolve() {
  const { p, q } = parse(); Q = q;
  for (const [re, fn] of ROUTES) { const m = p.match(re); if (m) return { s: fn(...m.slice(1)), p }; }
  return { s: ROUTES[0][1](), p: '/' };
}
const hasLarge = s => s.large !== false && !s.noNav && !!s.title;
const screenCls = s => 'screen' + (s.cls ? ' ' + s.cls : '') + (s.noTabs ? ' notabs' : '') + (hasLarge(s) ? ' haslarge' : '');
function screenHTML(s) {
  const top = HIST[HIST.length - 1], bl = s.back ? (s.back[0] === 'Cancel' || !top ? s.back[0] : top.t) : '';
  const nav = s.noNav ? '' : `<header class="nav"><div class="nav-in"><div>${s.back ? `<a class="nav-back" data-act="back" data-def="${s.back[1]}">${ic('chevL')}<span>${bl}</span></a>` : (s.left || '')}</div><div class="nav-title">${s.title || ''}</div><div class="nav-right">${s.right || ''}</div></div></header>`;
  const lg = s.large !== false && !s.noNav && s.title ? `<h1 class="large">${s.title}</h1>${s.sub ? `<div class="sub-large">${s.sub}</div>` : ''}` : '';
  return `${nav}<div class="scroll ${s.noNav ? 'nonav' : ''}">${lg}${s.body}</div>${s.float || ''}`;
}
function wire(el, s) {
  const sc = $('.scroll', el), nav = $('.nav', el);
  if (sc && nav) { const f = () => nav.classList.toggle('solid', sc.scrollTop > (s.large === false ? 44 : 30)); sc.addEventListener('scroll', f, { passive: true }); f(); }
  s.mount && s.mount(el);
}
function go() {
  const full = location.hash.slice(1) || '/';
  let moved = 0;
  if (CLEAR || ROOTS.includes(full.split('?')[0])) HIST = [];
  else if (HIST.length && HIST[HIST.length - 1].p === full) { HIST.pop(); moved = -1; }
  else if (BACKNAV) moved = -1;
  else if (curFull && !NOPUSH && curFull !== full) { HIST.push({ p: curFull, t: (curS && (curS.backLabel || curS.title)) || 'Back' }); moved = 1; }
  BACKNAV = NOPUSH = CLEAR = false;
  FRESH = true;
  const { s, p } = resolve(); FRESH = false;
  closeOv(true);
  const host = $('#screens'), el = document.createElement('section');
  el.className = screenCls(s);
  el.innerHTML = screenHTML(s);
  const old = curEl, dir = !old ? 0 : moved || Math.sign(depth(p) - depth(curPath));
  host.appendChild(el);
  if (old && dir) {
    el.style.zIndex = dir > 0 ? 2 : 1; old.style.zIndex = dir > 0 ? 1 : 2;
    el.style.transition = 'none'; el.style.transform = `translateX(${dir > 0 ? 100 : -28}%)`;
    el.getBoundingClientRect(); el.style.transition = ''; el.style.transform = '';
    old.style.transform = `translateX(${dir > 0 ? -28 : 100}%)`;
    setTimeout(() => old.remove(), 460);
  } else { old && old.remove(); if (old) el.classList.add('fade'); }
  curEl = el; curPath = p; curS = s; curFull = full;
  ['phone', 'screens'].forEach(i => { const e = document.getElementById(i); e.scrollTop = 0; e.scrollLeft = 0; });
  wire(el, s);
  $('#tabbar').classList.toggle('hide', !!s.noTabs);
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === (s.tab || 'home')));
  $('#status').classList.toggle('dark', !!s.dark || THEME === 'b');
  setNotes(s, p);
}
function refresh() {
  const { s } = resolve(); if (!curEl) return;
  const sc = $('.scroll', curEl), top = sc ? sc.scrollTop : 0, a = document.activeElement, id = a && a.id, pos = a && a.selectionStart;
  const typed = {}; $$('textarea[id]', curEl).forEach(e => { if (e.value) typed[e.id] = e.value; });   /* keep typed text when a chip redraws the form */
  curEl.innerHTML = screenHTML(s); curEl.className = screenCls(s); curS = s;
  Object.keys(typed).forEach(k => { const e = document.getElementById(k); if (e && !e.value) e.value = typed[k]; });
  const n = $('.scroll', curEl); if (n) n.scrollTop = top;
  wire(curEl, s);
  if (id) { const e = document.getElementById(id); if (e) { e.focus(); try { e.setSelectionRange(pos, pos); } catch (_) { } } }
  updateBadges();
}
const nav = h => { if ('#' + h === location.hash || (h === '/' && !location.hash)) { BACKNAV = NOPUSH = CLEAR = false; return; } location.hash = h; };
const navR = h => { NOPUSH = true; nav(h); };   /* after saving a form: don't come back to the form */

/* ================= overlays ================= */
function sheet(html) {
  closeOv(true);
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="sheet"><div class="grab"></div><div class="sheet-body">${html}</div></div>`;
  $('#phone').appendChild(ov); setTimeout(() => ov.classList.add('show'), 20);
  ov.addEventListener('click', e => { if (e.target === ov) closeOv(); });
}
const setSheet = html => { const b = $('.ov .sheet-body'); if (b) b.innerHTML = html; };
function closeOv(now) { $$('.ov').forEach(o => { if (now) return o.remove(); o.classList.remove('show'); setTimeout(() => o.remove(), 380); }); }
function actionSheet(title, items) {
  closeOv(true);
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="as"><div class="as-g">${title ? `<div class="as-t">${title}</div>` : ''}${items.map((it, i) => `<button class="as-b ${it[2] || ''}" data-i="${i}">${it[3] ? ic(it[3]) : ''}${it[0]}</button>`).join('')}</div><div class="as-g"><button class="as-b cancel" data-i="-1">Cancel</button></div></div>`;
  $('#phone').appendChild(ov); setTimeout(() => ov.classList.add('show'), 20);
  ov.addEventListener('click', e => { const b = e.target.closest('.as-b'); if (e.target === ov || b) { closeOv(); if (b && +b.dataset.i >= 0) setTimeout(() => items[+b.dataset.i][1](), 280); } });
}
function banner(title, body) {
  $$('.banner').forEach(b => b.remove());
  const b = document.createElement('div'); b.className = 'banner';
  b.innerHTML = `<img src="assets/icon.png" alt=""><div class="bt"><div>${title}<span>now</span></div><p>${body}</p></div>`;
  $('#phone').appendChild(b); setTimeout(() => b.classList.add('show'), 20);
  setTimeout(() => b.classList.remove('show'), 3600); setTimeout(() => b.remove(), 4300);
}
function hud(text, icon = 'check') {
  $$('.hud').forEach(h => h.remove());
  const h = document.createElement('div'); h.className = 'hud'; h.innerHTML = ic(icon) + `<div>${text}</div>`;
  $('#phone').appendChild(h); setTimeout(() => h.classList.add('show'), 20);
  setTimeout(() => h.classList.remove('show'), 1300); setTimeout(() => h.remove(), 1600);
}

/* photos: camera or gallery. In the phone app native.js swaps getPhoto for the real camera and photoSrc for saved files. */
window.photoSrc = window.photoSrc || (p => p || '');
window.getPhoto = window.getPhoto || ((source, cb) => {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (source === 'camera') inp.setAttribute('capture', 'environment');
  inp.style.display = 'none'; document.body.appendChild(inp);
  inp.addEventListener('change', () => { const f = inp.files[0]; inp.remove(); if (!f) return; const img = new Image(); img.onload = () => { const k = Math.min(1, 1280 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = img.width * k; c.height = img.height * k; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); cb(c.toDataURL('image/jpeg', 0.75)); }; img.src = URL.createObjectURL(f); });
  inp.click();
});
const photoSheet = (title, cb) => actionSheet(title, [['Take Photo', () => getPhoto('camera', cb), '', 'camera'], ['Choose from Gallery', () => getPhoto('gallery', cb), '', 'image']]);
const photoBg = p => `background:#E5E5EA center/cover no-repeat url('${photoSrc(p)}')`;
const rcPhotos = rid => PHOTOS['rc:' + rid] || [];
const personBtn = (s, sel, k = 'who') => `<div class="person ${s.id === sel ? 'on' : ''}" data-act="person" data-k="${k}" data-id="${s.id}"><span class="avatar" style="background:${s.c}">${s.ini}</span>${s.name}</div>`;
const WH = 40;
const wheel = (k, from, to, lbl) => `<div class="wcol"><div class="wheel" data-wk="${k}" data-from="${from}"><div class="wpad"></div>${Array.from({ length: to - from + 1 }, (_, i) => `<div class="wi">${from + i}</div>`).join('')}<div class="wpad"></div></div><span class="wl">${lbl}</span></div>`;
function mountWheels(el, onChange) {
  $$('.wheel', el).forEach(w => {
    const k = w.dataset.wk, from = +w.dataset.from, items = $$('.wi', w);
    const mark = () => { const i = Math.max(0, Math.min(items.length - 1, Math.round(w.scrollTop / WH))); items.forEach((x, j) => x.classList.toggle('on', j === i)); return i; };
    w.scrollTop = (S[k] - from) * WH; mark();
    let t; w.addEventListener('scroll', () => { const i = mark(); clearTimeout(t); t = setTimeout(() => { const v = from + i; if (S[k] !== v) { S[k] = v; onChange(); } }, 90); }, { passive: true });
    items.forEach((x, j) => x.addEventListener('click', () => w.scrollTo({ top: j * WH, behavior: 'smooth' })));
  });
}
