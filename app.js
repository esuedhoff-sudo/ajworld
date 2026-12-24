/* AJ World · AJOS v2.0 public shell
   Architecture demo only. Every metric, task, contact and chart is illustrative.
   No live data, credentials or private records exist in this public bundle. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var route = body.getAttribute('data-route') || 'home';
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var NS = 'http://www.w3.org/2000/svg';
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function load(k, def) { try { var v = JSON.parse(store(k) || 'null'); return v == null ? clone(def) : v; } catch (e) { return clone(def); } }
  function save(k, v) { store(k, JSON.stringify(v)); }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function el(tag, attrs, html) { var n = d.createElement(tag); for (var k in (attrs || {})) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; return n; }
  function sv(tag, attrs) { var n = d.createElementNS(NS, tag); for (var k in (attrs || {})) n.setAttribute(k, attrs[k]); return n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function go(href) { location.href = href; }

  /* ---------- Seed data (illustrative) ---------- */
  var LANES = [
    { id: 'wellness', href: '/wellness/', code: 'L1', label: 'WELLNESS', name: 'Wellness & Discipline', agent: 'Agent · Wellness & Discipline', score: 88, prev: 80, cadence: 'Daily · 06:00 ET', desc: 'Training, sleep and recovery are scheduled first and protected like board meetings.' },
    { id: 'warehouse', href: '/warehouse/', code: 'L2', label: 'WAREHOUSE', name: 'Warehouse Ops', agent: 'Agent · Warehouse Ops', score: 92, prev: 85, cadence: 'Daily · rolling', desc: 'One owner per task, bounded batches and a proof-of-run receipt on every cycle.' },
    { id: 'chaos-capital', href: '/chaos-capital/', code: 'L3', label: 'CAPITAL', name: 'Chaos Capital', agent: 'Agent · Chaos Capital', score: 81, prev: 74, cadence: 'Weekly · Mon', desc: 'A disciplined pipeline from watchlist to close. Every transfer is a T2 sign-off.' },
    { id: 'legal', href: '/legal/', code: 'L4', label: 'LEGAL', name: 'Legal & Equity', agent: 'Agent · Legal & Equity', score: 76, prev: 69, cadence: 'Weekly · Thu', desc: 'Matters stay counsel-ready with an evidence checklist and a full approval trail.' },
    { id: 'network', href: '/network/', code: 'L5', label: 'NETWORK', name: 'Network & Arbitrage', agent: 'Agent · Network & Arbitrage', score: 84, prev: 78, cadence: 'Weekly · Fri', desc: 'Tiered follow-up cadence. Warm touches are drafted and held for AJ’s approval.' },
    { id: 'social', href: '/social/', code: 'L6', label: 'SOCIAL', name: 'Social & Dating', agent: 'Agent · Social & Dating — Isolated', score: 79, prev: 72, cadence: 'Weekly · Sun', desc: 'A sealed lane with an energy budget and boundaries. Zero business overlap.' }
  ];
  var HABITS = [
    { id: 'train', t: 'Training', sub: '45 min strength or conditioning', w: 25, nn: true },
    { id: 'sleep', t: 'Sleep target', sub: '7h 30m in bed, screens off', w: 25, nn: true },
    { id: 'hydro', t: 'Hydration', sub: '3 L water before 18:00', w: 15 },
    { id: 'morning', t: 'Morning routine', sub: 'Sunlight · plan · no phone 30 min', w: 20 },
    { id: 'recovery', t: 'Recovery', sub: 'Mobility, sauna or a long walk', w: 15 }
  ];
  var HABIT_SEED = { train: true, morning: true };
  var WH_SEED = [
    { id: 1, t: 'Confirm inbound pallet window', p: 'P1', o: 'Operator A', s: 'todo', due: 'Today' },
    { id: 2, t: 'Cycle count · Aisle 4 (sample)', p: 'P1', o: 'Operator B', s: 'doing', due: 'Today' },
    { id: 3, t: 'Forklift pre-shift safety check', p: 'P2', o: 'Operator A', s: 'todo', due: 'Thu' },
    { id: 4, t: 'Reorder packing supplies', p: 'P3', o: 'Operator C', s: 'todo', due: 'Fri' },
    { id: 5, t: 'Dock door 2 maintenance ticket', p: 'P2', o: 'Operator B', s: 'doing', due: 'Wed' },
    { id: 6, t: 'Archive last week’s receiving logs', p: 'P3', o: 'Operator C', s: 'done', due: 'Mon' },
    { id: 7, t: 'Update pick-path map', p: 'P2', o: 'Operator A', s: 'done', due: 'Mon' },
    { id: 8, t: 'Weekly shrink & damage report', p: 'P1', o: 'Operator B', s: 'todo', due: 'Fri' }
  ];
  var ROOM = ['Deck & narrative', 'Financial model', 'Cap table', 'Legal review', 'Reference calls', 'Investment memo'];
  var STAGES = { active: 'Active Room', diligence: 'Diligence', watchlist: 'Watchlist', closed: 'Closed' };
  var CC_SEED = [
    { id: 1, n: 'Entity 01', sec: 'AI Infrastructure', st: 'active', r: [1, 1, 1, 1, 1, 0] },
    { id: 2, n: 'Entity 02', sec: 'Fintech Rails', st: 'diligence', r: [1, 1, 1, 0, 0, 0] },
    { id: 3, n: 'Entity 03', sec: 'Climate Hardware', st: 'watchlist', r: [1, 0, 0, 0, 0, 0] },
    { id: 4, n: 'Entity 04', sec: 'Health Data', st: 'diligence', r: [1, 1, 0, 1, 0, 0] },
    { id: 5, n: 'Entity 05', sec: 'Logistics Software', st: 'active', r: [1, 1, 1, 1, 0, 1] },
    { id: 6, n: 'Entity 06', sec: 'Consumer Brands', st: 'closed', r: [1, 1, 1, 1, 1, 1] },
    { id: 7, n: 'Entity 07', sec: 'Real Assets', st: 'watchlist', r: [1, 1, 0, 0, 0, 0] },
    { id: 8, n: 'Entity 08', sec: 'Vertical SaaS', st: 'diligence', r: [1, 1, 1, 1, 0, 0] },
    { id: 9, n: 'Entity 09', sec: 'Developer Tools', st: 'closed', r: [1, 1, 1, 1, 1, 1] },
    { id: 10, n: 'Entity 10', sec: 'Insurtech', st: 'diligence', r: [1, 0, 1, 0, 0, 0] }
  ];
  var CHECK = ['Timeline of events', 'Key documents indexed', 'Correspondence exported', 'Parties & roles list', 'Open questions for counsel', 'Approval log attached'];
  var LEGAL_SEED = [
    { id: 'a', t: 'Matter A', k: 'Equity documentation', st: 'Active', c: [1, 1, 0, 1, 0, 1] },
    { id: 'b', t: 'Matter B', k: 'Commercial agreement review', st: 'Review', c: [1, 0, 1, 0, 0, 0] },
    { id: 'c', t: 'Matter C', k: 'Vendor dispute (sample)', st: 'Prep', c: [1, 1, 1, 0, 1, 0] },
    { id: 'd', t: 'Matter D', k: 'IP assignment', st: 'Closing', c: [0, 1, 0, 0, 0, 0] }
  ];
  var NET_SEED = { score: 4, c: [
    { id: 1, t: 'Founder · Miami Seed', tier: 'A', cad: 14, last: 18 },
    { id: 2, t: 'LP · Family Office', tier: 'A', cad: 30, last: 34 },
    { id: 3, t: 'Advisor · Fintech', tier: 'A', cad: 21, last: 25 },
    { id: 4, t: 'Investor · Seed Fund', tier: 'B', cad: 30, last: 31 },
    { id: 5, t: 'Operator · Logistics', tier: 'B', cad: 30, last: 12 },
    { id: 6, t: 'Banker · Regional', tier: 'B', cad: 45, last: 20 },
    { id: 7, t: 'Founder · Climate', tier: 'C', cad: 90, last: 40 },
    { id: 8, t: 'Peer · Founder Circle', tier: 'C', cad: 60, last: 15 }
  ], intro: [3, 2, 4, 2] };
  var ACTS = [['dinner', 'Dinner out', -20], ['event', 'Event / party', -30], ['date', 'Date night', -25], ['friends', 'Gym with friends', -10], ['quiet', 'Quiet night in', 15], ['nature', 'Beach / outdoors', 10]];
  var SOC_SEED = { a: { dinner: true, quiet: true }, days: [0, 0, 1, 0, 0, 1, 0] };

  /* ---------- Derived lane metrics (read saved demo state) ---------- */
  function habitScore(st, le) { var done = st || {}; if (le) { var nn = HABITS.filter(function (h) { return h.nn; }); return Math.round(nn.filter(function (h) { return done[h.id]; }).length / nn.length * 100); } return HABITS.reduce(function (a, h) { return a + (done[h.id] ? h.w : 0); }, 0); }
  function roomPct(e) { return Math.round(e.r.reduce(function (a, b) { return a + b; }, 0) / ROOM.length * 100); }
  function checkPct(m) { return Math.round(m.c.reduce(function (a, b) { return a + b; }, 0) / CHECK.length * 100); }
  function socEnergy(s) { var e = 70; ACTS.forEach(function (a) { if (s.a[a[0]]) e += a[2]; }); e += 5 - s.days.reduce(function (a, b) { return a + b; }, 0) * 5; return Math.max(0, Math.min(100, e + 15)); }
  function laneMetric(id) {
    var le = isLE();
    if (id === 'wellness') { var sc = habitScore(load('ajw-habits', HABIT_SEED), le); return 'Discipline ' + sc + (le ? '% · survival mode' : ' · streak ' + (sc >= 70 ? 15 : 14) + 'd'); }
    if (id === 'warehouse') { var w = load('ajw-wh', WH_SEED); var open = w.filter(function (t) { return t.s !== 'done'; }).length; return open + ' open tasks · ' + Math.round((w.length - open) / w.length * 100) + '% done'; }
    if (id === 'chaos-capital') { var c = load('ajw-cc', CC_SEED); var cnt = function (s) { return c.filter(function (e) { return e.st === s; }).length; }; return cnt('active') + ' active rooms · ' + cnt('diligence') + ' in diligence'; }
    if (id === 'legal') { var l = load('ajw-legal', LEGAL_SEED); return 'Counsel readiness ' + Math.round(l.reduce(function (a, m) { return a + checkPct(m); }, 0) / l.length) + '%'; }
    if (id === 'network') { var n = load('ajw-net', NET_SEED); return n.c.filter(function (x) { return x.last > x.cad; }).length + ' overdue · ' + n.score + '/10 touchpoints'; }
    if (id === 'social') { return store('ajw-social-lock') === '1' ? 'Lane locked · masked' : 'Energy ' + socEnergy(load('ajw-social', SOC_SEED)) + '% · lane isolated'; }
    return '';
  }

  /* ---------- Toast & tooltip ---------- */
  var toastEl = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); body.appendChild(toastEl);
  var toastT;
  function toast(tag, msg) { toastEl.innerHTML = '<span class="mono">' + esc(tag) + '</span><span>' + esc(msg) + '</span>'; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2200); }
  var tipEl = el('div', { class: 'tip', role: 'tooltip' }); body.appendChild(tipEl);
  function tip(html, x, y) { tipEl.innerHTML = html; tipEl.classList.add('on'); var w = tipEl.offsetWidth, h = tipEl.offsetHeight; tipEl.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2)) + 'px'; tipEl.style.top = Math.max(8, y - h - 12) + 'px'; }
  function untip() { tipEl.classList.remove('on'); }

  /* ---------- Operating mode (persisted) ---------- */
  function isLE() { return root.classList.contains('le'); }
  function setMode(le, silent) {
    root.classList.toggle('le', le); store('ajw-mode', le ? 'le' : 'full');
    $$('[data-mode-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', le ? 'true' : 'false'); });
    $$('[data-mode-label]').forEach(function (s) { s.textContent = le ? 'LOW-ENERGY · SURGICAL' : 'FULL CAPACITY'; });
    $$('[data-mode-short]').forEach(function (s) { s.textContent = le ? 'LOW' : 'FULL'; });
    if (!silent) { toast(le ? 'LOW-ENERGY' : 'FULL CAPACITY', le ? 'Surgical focus: only the 2 highest-leverage moves' : 'All telemetry restored'); root.classList.add('regrid'); setTimeout(function () { root.classList.remove('regrid'); }, 600); }
    d.dispatchEvent(new CustomEvent('ajw:mode', { detail: { le: le } }));
  }
  setMode(store('ajw-mode') === 'le', true);
  $$('[data-mode-toggle]').forEach(function (b) { b.addEventListener('click', function () { setMode(!isLE()); }); });

  /* ---------- Miami clock & daily rhythm ---------- */
  var fmt; try { fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { fmt = null; }
  var PHASES = [[0, 6, 'RECOVER'], [6, 9, 'PRIME'], [9, 13, 'BUILD'], [13, 17, 'EXECUTE'], [17, 21, 'REVIEW'], [21, 24, 'RECOVER']];
  function nowET() { return (fmt ? fmt.format(new Date()) : new Date().toTimeString().slice(0, 8)).replace(/^24/, '00'); }
  function tick() {
    var s = nowET(); $$('[data-clock]').forEach(function (t) { t.textContent = s; });
    var p = s.split(':'), h = +p[0], m = +p[1];
    var ph = PHASES.filter(function (x) { return h >= x[0] && h < x[1]; })[0] || PHASES[0];
    $$('[data-rhythm-fill]').forEach(function (i) { i.style.width = ((h * 60 + m) / 14.4).toFixed(1) + '%'; });
    $$('[data-rhythm-phase]').forEach(function (i) { i.textContent = ph[2]; });
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Menu, spotlight, reveal ---------- */
  var mb = $('[data-menu-toggle]'), mm = $('#mobileMenu');
  if (mb && mm) mb.addEventListener('click', function () { var o = mb.getAttribute('aria-expanded') === 'true'; mb.setAttribute('aria-expanded', String(!o)); mm.hidden = o; mb.setAttribute('aria-label', o ? 'Open menu' : 'Close menu'); });
  d.addEventListener('pointermove', function (e) { var c = e.target.closest && e.target.closest('.spot'); if (!c) return; var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); }, { passive: true });

  /* ---------- Shared SVG helpers ---------- */
  function sparkline(host, V, labels, opt) {
    opt = opt || {}; host.innerHTML = '';
    var W = 400, H = opt.h || 84, P = 6, max = opt.max || Math.max.apply(null, V) + 2, gid = 'sf' + Math.random().toString(36).slice(2, 7);
    var xs = V.map(function (_, i) { return P + i * (W - 2 * P) / (V.length - 1); }), ys = V.map(function (v) { return H - P - (v / max) * (H - 2 * P); });
    var path = xs.map(function (x, i) { return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + ys[i].toFixed(1); }).join(' ');
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'spark-svg', preserveAspectRatio: 'none', role: 'img', 'aria-label': opt.label || 'Sparkline, illustrative' });
    svg.style.height = H + 'px';
    svg.innerHTML = '<defs><linearGradient id="' + gid + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".28"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>';
    [0.33, 0.66].forEach(function (f) { svg.appendChild(sv('line', { x1: 0, x2: W, y1: H * f, y2: H * f, class: 'sg', 'vector-effect': 'non-scaling-stroke' })); });
    svg.appendChild(sv('path', { d: path + ' L' + xs[xs.length - 1] + ' ' + H + ' L' + xs[0] + ' ' + H + ' Z', fill: 'url(#' + gid + ')' }));
    svg.appendChild(sv('path', { d: path, class: 'sl', 'vector-effect': 'non-scaling-stroke' }));
    var cur = sv('line', { y1: 0, y2: H, class: 'cursor', 'vector-effect': 'non-scaling-stroke' }); svg.appendChild(cur);
    var dots = xs.map(function (x, i) { var c = sv('ellipse', { cx: x, cy: ys[i], rx: 3, ry: 3, class: 'sp' + (opt.lastOn && i === V.length - 1 ? ' on' : ''), 'vector-effect': 'non-scaling-stroke' }); svg.appendChild(c); return c; });
    host.appendChild(svg);
    function fix() { var r = svg.getBoundingClientRect(); if (!r.width) return; dots.forEach(function (c) { c.setAttribute('rx', 3.2 * W / r.width); c.setAttribute('ry', 3.2 * H / r.height); }); }
    fix(); window.addEventListener('resize', fix);
    function spot(i) { dots.forEach(function (c, j) { c.classList.toggle('on', j === i || (opt.lastOn && j === V.length - 1)); }); if (i < 0) { cur.classList.remove('on'); return; } cur.setAttribute('x1', xs[i]); cur.setAttribute('x2', xs[i]); cur.classList.add('on'); }
    svg.addEventListener('mousemove', function (e) { var r = svg.getBoundingClientRect(); var i = Math.round(((e.clientX - r.left) / r.width * W - P) / ((W - 2 * P) / (V.length - 1))); i = Math.max(0, Math.min(V.length - 1, i)); spot(i); tip(esc(labels[i]) + ' · <b>' + V[i] + (opt.unit || '') + '</b> · demo', r.left + xs[i] / W * r.width, r.top + ys[i] / H * r.height); });
    svg.addEventListener('mouseleave', function () { spot(-1); untip(); });
    return { spot: spot };
  }
  function donut(dn, lg, A) {
    var C = 110, R = 92, r = 64, a0 = -Math.PI / 2, paths = [];
    A.forEach(function (x) { var a1 = a0 + x[1] / 100 * 2 * Math.PI, g = 0.02, s = a0 + g, e = a1 - g, big = e - s > Math.PI ? 1 : 0;
      var dd = 'M' + (C + R * Math.cos(s)) + ' ' + (C + R * Math.sin(s)) + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + (C + R * Math.cos(e)) + ' ' + (C + R * Math.sin(e)) + ' L' + (C + r * Math.cos(e)) + ' ' + (C + r * Math.sin(e)) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + (C + r * Math.cos(s)) + ' ' + (C + r * Math.sin(s)) + ' Z';
      var p = sv('path', { d: dd, fill: x[2] }); dn.appendChild(p); paths.push(p); a0 = a1; });
    var ct = sv('text', { x: C, y: C - 2, 'text-anchor': 'middle', 'font-size': '26', fill: 'var(--text)', 'font-family': 'var(--mono)' }); ct.textContent = '100%'; dn.appendChild(ct);
    var cl = sv('text', { x: C, y: C + 18, 'text-anchor': 'middle', 'font-size': '9', fill: 'var(--dim)', 'font-family': 'var(--mono)', 'letter-spacing': '1.5' }); cl.textContent = 'ILLUSTRATIVE'; dn.appendChild(cl);
    lg.innerHTML = A.map(function (x, i) { return '<button type="button" data-i="' + i + '"><i style="background:' + x[2] + '"></i><span>' + x[0] + '</span><span class="mono">' + x[1] + '%</span></button>'; }).join('');
    function on(i) { dn.classList.toggle('dim', i >= 0); paths.forEach(function (p, j) { p.classList.toggle('on', i === j); p.style.transform = i === j ? 'scale(1.04)' : ''; }); $$('button', lg).forEach(function (b, j) { b.classList.toggle('on', i === j); }); ct.textContent = i >= 0 ? A[i][1] + '%' : '100%'; cl.textContent = i >= 0 ? A[i][0].toUpperCase() : 'ILLUSTRATIVE'; }
    lg.addEventListener('mouseover', function (e) { var b = e.target.closest('button'); if (b) on(+b.getAttribute('data-i')); });
    lg.addEventListener('focusin', function (e) { var b = e.target.closest('button'); if (b) on(+b.getAttribute('data-i')); });
    lg.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) on(+b.getAttribute('data-i')); });
    lg.addEventListener('mouseleave', function () { on(-1); });
    paths.forEach(function (p, i) { p.addEventListener('mouseenter', function () { on(i); }); p.addEventListener('mouseleave', function () { on(-1); }); });
  }

  /* ---------- ⌘K command palette ---------- */
  $$('[data-cmdk-key]').forEach(function (k) { k.textContent = isMac ? '⌘K' : 'Ctrl K'; });
  function here(r, fn, href) { return function () { if (route === r && fn) { closeK(); fn(); } else go(href); }; }
  function commands() {
    var list = [{ g: 'Tabs', ic: 'AJ', t: 'Go to AJ', sub: 'The human at the center · radar, top moves, lanes', hint: '/', kw: 'home', run: function () { go('/'); } }];
    LANES.forEach(function (l, i) { list.push({ g: 'Tabs', ic: '0' + (i + 1), t: 'Go to ' + l.name, sub: l.agent, hint: l.href, kw: l.label + ' tab lane', run: function () { go(l.href); } }); });
    list.push({ g: 'Mode', ic: isLE() ? 'FC' : 'LE', t: isLE() ? 'Switch to Full Capacity' : 'Switch to Low-Energy Mode', sub: isLE() ? 'Restore all telemetry' : 'Surgical focus · only the 2 highest-leverage moves', hint: 'mode', kw: 'low energy toggle calm surgical full', run: function () { closeK(); setMode(!isLE()); } });
    list.push({ g: 'Wellness', ic: '✓', t: 'Check off Training', sub: 'Updates the live discipline score', hint: '/wellness/', kw: 'habit workout gym', run: here('wellness', function () { window.ajwHabit && window.ajwHabit('train', true); }, '/wellness/#train') });
    list.push({ g: 'Wellness', ic: '↺', t: 'Reset today’s habits', sub: 'Clear check-offs', hint: '/wellness/', kw: 'habits reset', run: here('wellness', function () { window.ajwHabitReset && window.ajwHabitReset(); }, '/wellness/') });
    list.push({ g: 'Warehouse', ic: 'OB', t: 'Open operator board', sub: 'Kanban · status moves · filters', hint: '/warehouse/', kw: 'ops tasks kanban', run: function () { go('/warehouse/'); } });
    list.push({ g: 'Warehouse', ic: 'P1', t: 'Show P1 warehouse tasks', sub: 'Priority filter', hint: '/warehouse/', kw: 'priority urgent', run: here('warehouse', function () { window.ajwPrio && window.ajwPrio('P1'); }, '/warehouse/#P1') });
    list.push({ g: 'Warehouse', ic: '↺', t: 'Reset warehouse board', sub: 'Restore sample tasks', hint: '/warehouse/', kw: 'reset', run: here('warehouse', function () { window.ajwResetBoard && window.ajwResetBoard(); }, '/warehouse/') });
    ['active', 'diligence', 'watchlist', 'closed'].forEach(function (s) { list.push({ g: 'Chaos Capital', ic: s.slice(0, 2).toUpperCase(), t: 'Filter pipeline: ' + STAGES[s], sub: 'Anonymized entities in ' + STAGES[s], hint: '/chaos-capital/', kw: 'capital stage deals rooms', run: here('chaos-capital', function () { window.ajwStage && window.ajwStage(s); }, '/chaos-capital/#' + s) }); });
    list.push({ g: 'Legal', ic: 'T2', t: 'Open Approval Gate Simulator', sub: 'T2 holds at “Awaiting AJ”', hint: '/legal/#gate', kw: 'gate approval send transfer sign', run: here('legal', function () { $('#gate').scrollIntoView({ behavior: 'smooth' }); }, '/legal/#gate') });
    list.push({ g: 'Legal', ic: '%', t: 'Evidence readiness checklist', sub: 'Counsel handoff readiness', hint: '/legal/', kw: 'matter counsel evidence', run: function () { go('/legal/#matters'); } });
    list.push({ g: 'Network', ic: '✓', t: 'Mark next overdue contact touched', sub: 'Clears overdue · bumps touchpoint score', hint: '/network/', kw: 'follow up touch contact', run: here('network', function () { window.ajwTouchNext && window.ajwTouchNext(); }, '/network/#touch') });
    list.push({ g: 'Network', ic: 'A', t: 'Show Tier A relationships', sub: 'Tier filter', hint: '/network/', kw: 'tier vip', run: here('network', function () { window.ajwTier && window.ajwTier('A'); }, '/network/#A') });
    list.push({ g: 'Social', ic: '🔒', t: store('ajw-social-lock') === '1' ? 'Unlock social lane' : 'Lock social lane (screen-share)', sub: 'Blur & mask the isolated lane', hint: '/social/', kw: 'privacy lock hide mask dating', run: function () { closeK(); setLock(store('ajw-social-lock') !== '1'); if (route !== 'social') go('/social/'); } });
    list.push({ g: 'Actions', ic: '↑', t: 'Back to top', sub: 'Scroll to the top', kw: 'top scroll', run: function () { closeK(); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
    return list;
  }
  function fuzzy(q, s) {
    if (!q) return { score: 1, idx: [] };
    q = q.toLowerCase(); var sl = s.toLowerCase(), sub = sl.indexOf(q);
    if (sub >= 0) { var ix = []; for (var i = 0; i < q.length; i++) ix.push(sub + i); return { score: 100 - sub + (sub === 0 ? 50 : 0), idx: ix }; }
    var qi = 0, idx = [], score = 0, last = -2;
    for (var j = 0; j < sl.length && qi < q.length; j++) { if (sl[j] === q[qi]) { idx.push(j); score += (j === last + 1 ? 6 : 1) + (j === 0 || sl[j - 1] === ' ' ? 5 : 0); last = j; qi++; } }
    return qi === q.length ? { score: score, idx: idx } : null;
  }
  function hl(s, idx) { if (!idx.length) return esc(s); var o = ''; for (var i = 0; i < s.length; i++) o += idx.indexOf(i) >= 0 ? '<mark>' + esc(s[i]) + '</mark>' : esc(s[i]); return o; }
  var K = el('div', { class: 'cmdk', hidden: '', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Command palette' });
  K.innerHTML = '<div class="cmdk-back" data-k-close></div><div class="cmdk-panel"><div class="cmdk-in"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input type="text" placeholder="Jump to a lane or run a mechanic…" aria-label="Search commands" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdkList"><kbd>esc</kbd></div><div class="cmdk-list" id="cmdkList" role="listbox"></div><div class="cmdk-foot"><span class="mono">AJOS · COMMAND</span><span class="keys"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> run</span><span><kbd>esc</kbd> close</span></span></div></div>';
  body.appendChild(K);
  var kin = $('input', K), klist = $('.cmdk-list', K), kItems = [], kSel = 0, lastFocus = null;
  function renderK() {
    var q = kin.value.trim(), res = [];
    commands().forEach(function (c, i) { var m = fuzzy(q, c.t), m2 = q ? fuzzy(q, c.t + ' ' + (c.sub || '') + ' ' + (c.kw || '') + ' ' + c.g) : null; if (m || m2) res.push({ c: c, s: m ? m.score + 20 : m2.score * 0.5, idx: m ? m.idx : [], o: i }); });
    if (q) res.sort(function (a, b) { return b.s - a.s || a.o - b.o; });
    kItems = res; kSel = Math.min(kSel, Math.max(0, res.length - 1));
    if (!res.length) { klist.innerHTML = '<div class="cmdk-empty">No commands match “' + esc(q) + '”</div>'; return; }
    var html = q ? '<div class="cmdk-group">' + res.length + ' result' + (res.length === 1 ? '' : 's') + '</div>' : '', g = null;
    res.forEach(function (r, i) {
      if (!q && r.c.g !== g) { g = r.c.g; html += '<div class="cmdk-group">' + g + '</div>'; }
      html += '<button type="button" class="cmdk-item" role="option" id="ck' + i + '" data-i="' + i + '" aria-selected="' + (i === kSel) + '"><span class="ic">' + esc(r.c.ic) + '</span><span>' + hl(r.c.t, r.idx) + '<span class="sub">' + esc(r.c.sub || '') + '</span></span><span class="hint">' + esc(r.c.hint || r.c.g) + '</span></button>';
    });
    klist.innerHTML = html; kin.setAttribute('aria-activedescendant', 'ck' + kSel);
  }
  function selK(i) { if (!kItems.length) return; kSel = (i + kItems.length) % kItems.length; $$('.cmdk-item', klist).forEach(function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-i') === kSel)); }); var a = $('#ck' + kSel); if (a) a.scrollIntoView({ block: 'nearest' }); kin.setAttribute('aria-activedescendant', 'ck' + kSel); }
  function runK(i) { var r = kItems[i]; if (r) r.c.run(); }
  function openK() { if (!K.hidden) return; lastFocus = d.activeElement; K.hidden = false; kin.value = ''; kSel = 0; renderK(); body.style.overflow = 'hidden'; setTimeout(function () { kin.focus(); }, 10); }
  function closeK() { if (K.hidden) return; K.hidden = true; body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  kin.addEventListener('input', function () { kSel = 0; renderK(); });
  kin.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); selK(kSel + 1); } else if (e.key === 'ArrowUp') { e.preventDefault(); selK(kSel - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); runK(kSel); } else if (e.key === 'Tab') { e.preventDefault(); selK(kSel + (e.shiftKey ? -1 : 1)); }
  });
  klist.addEventListener('click', function (e) { var b = e.target.closest('.cmdk-item'); if (b) runK(+b.getAttribute('data-i')); });
  klist.addEventListener('mousemove', function (e) { var b = e.target.closest('.cmdk-item'); if (b && +b.getAttribute('data-i') !== kSel) selK(+b.getAttribute('data-i')); });
  K.addEventListener('click', function (e) { if (e.target.hasAttribute('data-k-close')) closeK(); });
  d.addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); K.hidden ? openK() : closeK(); }
    else if (e.key === 'Escape' && !K.hidden) { e.preventDefault(); closeK(); }
    else if (e.key === '/' && K.hidden && !/INPUT|TEXTAREA/.test((d.activeElement || {}).tagName || '')) { e.preventDefault(); openK(); }
  });
  $$('[data-cmdk-open]').forEach(function (b) { b.addEventListener('click', openK); });

  /* ---------- Social lock (global so ⌘K can use it) ---------- */
  function setLock(on) {
    store('ajw-social-lock', on ? '1' : '0'); root.classList.toggle('lane-locked', on);
    $$('[data-lane-lock]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
    $$('[data-lock-label]').forEach(function (s) { s.textContent = on ? 'Privacy Lock: On' : 'Privacy Lock: Off'; });
    $$('.lane-body').forEach(function (n) { if (on) n.setAttribute('inert', ''); else n.removeAttribute('inert'); });
    d.dispatchEvent(new CustomEvent('ajw:lock'));
  }

  /* ================= HOME ================= */
  function initHome() {
    var host = $('[data-radar]'); if (!host) return;
    var S = 440, C = S / 2, R = 150, n = LANES.length, PADX = 70;
    var svg = sv('svg', { viewBox: (-PADX) + ' -8 ' + (S + 2 * PADX) + ' ' + (S + 16), class: 'radar-svg', role: 'group', 'aria-label': 'AJ’s six-lane balance radar, illustrative demo scores' });
    function pt(i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
    svg.appendChild(sv('circle', { cx: C, cy: C, r: R + 48, class: 'orbit' }));
    svg.appendChild(sv('circle', { cx: C, cy: C, r: R + 20, class: 'ring-outer' }));
    [0.25, 0.5, 0.75, 1].forEach(function (f) { svg.appendChild(sv('polygon', { points: LANES.map(function (_, i) { return pt(i, R * f).join(','); }).join(' '), class: 'ring' })); });
    var spokes = LANES.map(function (_, i) { var p = pt(i, R); var l = sv('line', { x1: C, y1: C, x2: p[0], y2: p[1], class: 'spoke' }); svg.appendChild(l); return l; });
    svg.appendChild(sv('polygon', { points: LANES.map(function (p, i) { return pt(i, R * p.prev / 100).join(','); }).join(' '), class: 'area-prev' }));
    var area = sv('polygon', { points: LANES.map(function () { return C + ',' + C; }).join(' '), class: 'area' }); svg.appendChild(area);
    var avg = Math.round(LANES.reduce(function (a, p) { return a + p.score; }, 0) / n);
    var cs = sv('text', { x: C, y: C + 8, 'text-anchor': 'middle', class: 'center-score' }); cs.textContent = avg; svg.appendChild(cs);
    var cl = sv('text', { x: C, y: C + 30, 'text-anchor': 'middle', class: 'center-lbl' }); cl.textContent = 'AJ · BALANCE'; svg.appendChild(cl);
    var labels = [];
    var nodes = LANES.map(function (p, i) {
      var g = sv('g', { class: 'node', tabindex: '0', role: 'button', 'aria-label': p.name + ', demo score ' + p.score });
      var q = pt(i, R * p.score / 100);
      g.appendChild(sv('circle', { cx: q[0], cy: q[1], r: 16, class: 'hit' }));
      g.appendChild(sv('circle', { cx: q[0], cy: q[1], r: 5, class: 'dot' }));
      var lp = pt(i, R + 34), side = Math.abs(lp[0] - C) < 5 ? 'middle' : (lp[0] > C ? 'start' : 'end');
      var t = sv('text', { x: lp[0], y: lp[1] + (i === 0 ? -2 : i === 3 ? 12 : 5), 'text-anchor': side, class: 'rlabel' }); t.textContent = p.label; g.appendChild(t); labels.push(t);
      g.appendChild(sv('circle', { cx: lp[0] + (side === 'start' ? 40 : side === 'end' ? -40 : 0), cy: lp[1], r: 26, class: 'hit' }));
      g.addEventListener('mouseenter', function () { select(p.id); }); g.addEventListener('click', function () { select(p.id); }); g.addEventListener('focus', function () { select(p.id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter') go(p.href); if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); nodes[(i + 1) % n].focus(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); nodes[(i + n - 1) % n].focus(); } });
      svg.appendChild(g); return g;
    });
    host.appendChild(svg);
    function sizeLabels() { var r = svg.getBoundingClientRect(); if (!r.width) return; var k = (S + 2 * PADX) / r.width; var px = Math.max(13, Math.min(14.5, r.width / 32)); labels.forEach(function (t) { t.setAttribute('font-size', (px * k).toFixed(2)); }); cl.setAttribute('font-size', (10.5 * k).toFixed(2)); cs.setAttribute('font-size', (30 * Math.min(k, 1.4)).toFixed(1)); }
    sizeLabels(); window.addEventListener('resize', sizeLabels);
    setTimeout(function () { area.setAttribute('points', LANES.map(function (p, i) { return pt(i, R * p.score / 100).join(','); }).join(' ')); }, 120);
    var det = $('[data-pillar-detail]'), chips = $('[data-pillar-chips]');
    chips.innerHTML = LANES.map(function (p) { return '<button type="button" class="chip" data-p="' + p.id + '" aria-pressed="false">' + p.label.charAt(0) + p.label.slice(1).toLowerCase() + '</button>'; }).join('');
    chips.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) select(b.getAttribute('data-p')); });
    function select(id) {
      var i = LANES.findIndex(function (p) { return p.id === id; }); if (i < 0) return; var p = LANES[i];
      nodes.forEach(function (g, j) { g.classList.toggle('on', j === i); }); spokes.forEach(function (l, j) { l.classList.toggle('on', j === i); });
      $$('[data-p]', chips).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-p') === id)); });
      det.innerHTML = '<div class="code">' + p.code + ' · ' + p.label + '</div><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p><div class="agent agent-sm" style="margin-top:12px"><span class="agent-ic">●</span><span class="agent-name mono">' + esc(p.agent) + '</span></div><div class="pd-bar" aria-hidden="true"><i style="width:' + p.score + '%"></i></div><dl class="pd-metrics"><div><dt>Demo balance</dt><dd>' + p.score + '</dd></div><div><dt>Δ 30 days</dt><dd style="color:var(--sig)">+' + (p.score - p.prev) + '</dd></div><div><dt>Live demo</dt><dd>' + esc(laneMetric(p.id)) + '</dd></div><div><dt>Cadence</dt><dd>' + esc(p.cadence) + '</dd></div></dl><a class="btn btn-ghost btn-sm" style="margin-top:14px" href="' + p.href + '">Open ' + esc(p.label.charAt(0) + p.label.slice(1).toLowerCase()) + ' →</a>';
    }
    select('wellness');
    function metrics() { $$('[data-lane-metric]').forEach(function (s) { s.textContent = laneMetric(s.getAttribute('data-lane-metric')); }); }
    metrics(); d.addEventListener('ajw:mode', metrics);
    var heat = $('[data-heat]');
    var L = [3, 4, 2, 4, 4, 3, 1, 4, 4, 3, 4, 2, 4, 4], V = [6, 8, 5, 9, 10, 7, 3, 9, 11, 8, 10, 6, 11, 12], lv = ['Light', 'Steady', 'Strong', 'Peak'];
    var df = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' });
    var dates = L.map(function (_, i) { return df.format(new Date(Date.now() - (13 - i) * 864e5)); });
    heat.innerHTML = L.map(function (l, i) { return '<button type="button" data-l="' + l + '" data-i="' + i + '"' + (i === 13 ? ' class="today"' : '') + ' aria-label="' + dates[i] + ': ' + lv[l - 1] + ', ' + V[i] + ' moves (demo)"></button>'; }).join('');
    var sp = sparkline($('[data-spark]'), V, dates, { label: '14-day velocity, illustrative', unit: ' moves' });
    function show(b) { var i = +b.getAttribute('data-i'), r = b.getBoundingClientRect(); tip(dates[i] + ' · <b>' + lv[L[i] - 1] + '</b> · ' + V[i] + ' moves · demo', r.left + r.width / 2, r.top); sp.spot(i); }
    heat.addEventListener('mouseover', function (e) { var b = e.target.closest('button'); if (b) show(b); });
    heat.addEventListener('focusin', function (e) { var b = e.target.closest('button'); if (b) show(b); });
    heat.addEventListener('mouseleave', function () { untip(); sp.spot(-1); });
  }

  /* ================= WELLNESS ================= */
  function initWellness() {
    var host = $('[data-habits]'); if (!host) return;
    var st = load('ajw-habits', HABIT_SEED), ring = $('[data-ring]');
    ring.innerHTML = '<svg viewBox="0 0 200 200" class="ring-svg" role="img" aria-label="Discipline score and streak rings"><circle cx="100" cy="100" r="84" class="rg-bg"/><circle cx="100" cy="100" r="84" class="rg-fg" data-rg-score/><circle cx="100" cy="100" r="66" class="rg-bg rg-thin"/><circle cx="100" cy="100" r="66" class="rg-fg rg-streak" data-rg-streak/><text x="100" y="100" text-anchor="middle" class="rg-num" data-rg-num>0</text><text x="100" y="124" text-anchor="middle" class="rg-lbl">DISCIPLINE</text></svg><div class="ring-legend mono"><span><i style="background:var(--accent)"></i>Score</span><span><i style="background:var(--sig)"></i>Streak / 21d goal</span></div>';
    var C1 = 2 * Math.PI * 84, C2 = 2 * Math.PI * 66;
    var week = [82, 90, 76, 88, 94, 70, 0], days = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Today'];
    try { var wd = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short' }); days = [6, 5, 4, 3, 2, 1].map(function (k) { return wd.format(new Date(Date.now() - k * 864e5)); }).concat(['Today']); } catch (e) {}
    function render() {
      var le = isLE();
      host.innerHTML = HABITS.map(function (h) { var on = !!st[h.id], off = le && !h.nn; return '<button type="button" class="habit' + (on ? ' on' : '') + (off ? ' deferred' : '') + '" id="' + h.id + '" data-h="' + h.id + '" aria-pressed="' + on + '"' + (off ? ' disabled' : '') + '><span class="hcheck" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14"><path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="htext"><b>' + esc(h.t) + (h.nn ? ' <span class="nn mono">NON-NEGOTIABLE</span>' : '') + '</b><span>' + (off ? 'Deferred today — no guilt' : esc(h.sub)) + '</span></span><span class="hw mono">' + (le ? (h.nn ? '50%' : '—') : '+' + h.w) + '</span></button>'; }).join('');
      var sc = habitScore(st, le), streak = sc >= 70 ? 15 : 14;
      $('[data-rg-score]').style.strokeDasharray = (C1 * sc / 100) + ' ' + C1;
      $('[data-rg-streak]').style.strokeDasharray = (C2 * Math.min(1, streak / 21)) + ' ' + C2;
      $('[data-rg-num]').textContent = sc;
      $('[data-w-score]').textContent = sc + ' / 100' + (le ? ' · survival' : '');
      $('[data-w-streak]').textContent = streak + ' d' + (sc >= 70 ? ' · today counts ✓' : ' · need 70 today');
      $('[data-habit-mode]').textContent = le ? '2 NON-NEGOTIABLES' : '5 HABITS';
      week[6] = sc; sparkline($('[data-w-spark]'), week, days, { max: 100, h: 150, unit: '%', label: 'Weekly adherence, illustrative', lastOn: true });
      $('[data-w-days]').innerHTML = days.map(function (x) { return '<span>' + x + '</span>'; }).join('');
      $('[data-w-avg]').textContent = 'avg ' + Math.round(week.reduce(function (a, b) { return a + b; }, 0) / 7) + '%';
    }
    host.addEventListener('click', function (e) { var b = e.target.closest('[data-h]'); if (!b || b.disabled) return; var id = b.getAttribute('data-h'); st[id] = !st[id]; save('ajw-habits', st); render(); if (st[id]) toast('CHECKED', HABITS.filter(function (h) { return h.id === id; })[0].t); });
    function reset() { st = {}; save('ajw-habits', st); render(); toast('RESET', 'Today’s habits cleared'); }
    $('[data-habit-reset]').addEventListener('click', reset);
    window.ajwHabit = function (id, v) { st[id] = v; save('ajw-habits', st); render(); toast('CHECKED', 'Training'); var n = $('#' + id); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'center' }); };
    window.ajwHabitReset = reset;
    d.addEventListener('ajw:mode', render); render();
    if (location.hash === '#train') window.ajwHabit('train', true);
  }

  /* ================= WAREHOUSE ================= */
  function initWarehouse() {
    var board = $('[data-board]'); if (!board) return;
    var state = load('ajw-wh', WH_SEED); if (!Array.isArray(state) || state.length !== WH_SEED.length) state = clone(WH_SEED);
    var view = store('ajw-wh-view') || 'kanban', prio = /^#P[123]$/.test(location.hash) ? location.hash.slice(1) : 'all', focus = false;
    var NEXT = { todo: 'doing', doing: 'done', done: 'todo' }, PREV = { doing: 'todo', done: 'doing', todo: 'todo' }, LBL = { todo: 'Start', doing: 'Complete', done: 'Reopen' };
    var COLS = [['todo', 'To-Do'], ['doing', 'In Progress'], ['done', 'Done']];
    function visible() {
      var v = state.filter(function (t) { return prio === 'all' || t.p === prio; });
      if (focus || isLE()) { var top = state.filter(function (t) { return t.s !== 'done' && t.p === 'P1'; }).slice(0, 2).map(function (t) { return t.id; }); v = v.filter(function (t) { return top.indexOf(t.id) >= 0; }); }
      return v;
    }
    function render() {
      var v = visible(); board.classList.toggle('list', view === 'list');
      board.innerHTML = COLS.map(function (c) {
        var items = v.filter(function (t) { return t.s === c[0]; });
        return '<section class="col" data-col="' + c[0] + '" aria-label="' + c[1] + '"><div class="col-h"><span><span class="d"></span>' + c[1] + '</span><span class="mono">' + items.length + '</span></div><div class="tasks">' + (items.length ? items.map(function (t) {
          return '<article class="task' + (t.s === 'done' ? ' is-done' : '') + '"><div><div class="task-top"><span class="t">' + esc(t.t) + '</span></div><div class="task-meta" style="margin-top:8px"><span class="prio ' + t.p.toLowerCase() + '">' + t.p + '</span><span>' + esc(t.o) + '</span><span>· due ' + esc(t.due) + '</span></div></div><div class="task-act">' + (t.s !== 'todo' ? '<button type="button" data-back="' + t.id + '" aria-label="Move back">←</button>' : '') + '<button type="button" class="fwd" data-fwd="' + t.id + '">' + LBL[t.s] + (t.s !== 'done' ? ' →' : '') + '</button></div></article>';
        }).join('') : '<div class="empty">' + (focus || isLE() ? 'Focus filter active' : 'Nothing here') + '</div>') + '</div></section>';
      }).join('');
      var done = state.filter(function (t) { return t.s === 'done'; }).length, pct = Math.round(done / state.length * 100);
      $('[data-prog-fill]').style.width = pct + '%'; $('[data-prog-txt]').textContent = done + ' / ' + state.length + ' complete · ' + pct + '%';
      $$('[data-stat]').forEach(function (s) { var k = s.getAttribute('data-stat'); s.textContent = k === 'pct' ? pct + '%' : state.filter(function (t) { return t.s === k; }).length; });
      $$('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-view') === view)); });
      $$('[data-prio]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-prio') === prio)); });
      $('[data-focus]').setAttribute('aria-pressed', String(focus || isLE()));
    }
    board.addEventListener('click', function (e) {
      var f = e.target.closest('[data-fwd]'), b = e.target.closest('[data-back]'), id = f ? +f.getAttribute('data-fwd') : b ? +b.getAttribute('data-back') : 0; if (!id) return;
      var t = state.filter(function (x) { return x.id === id; })[0]; t.s = f ? NEXT[t.s] : PREV[t.s]; save('ajw-wh', state); render(); if (t.s === 'done') toast('DONE', t.t);
    });
    $$('[data-view]').forEach(function (b) { b.addEventListener('click', function () { view = b.getAttribute('data-view'); store('ajw-wh-view', view); render(); }); });
    $$('[data-prio]').forEach(function (b) { b.addEventListener('click', function () { prio = b.getAttribute('data-prio'); render(); }); });
    $('[data-focus]').addEventListener('click', function () { if (isLE()) { setMode(false); focus = false; } else focus = !focus; render(); });
    function reset() { state = clone(WH_SEED); prio = 'all'; focus = false; save('ajw-wh', state); render(); toast('RESET', 'Sample board restored'); }
    $('[data-reset]').addEventListener('click', reset);
    window.ajwResetBoard = reset; window.ajwPrio = function (p) { prio = p; render(); };
    d.addEventListener('ajw:mode', render); render();
  }

  /* ================= CHAOS CAPITAL ================= */
  function initChaos() {
    var list = $('[data-entities]'); if (!list) return;
    var ents = load('ajw-cc', CC_SEED); if (!Array.isArray(ents) || ents.length !== CC_SEED.length) ents = clone(CC_SEED);
    var h = location.hash.slice(1), filter = STAGES[h] ? h : 'all', open = null;
    function render() {
      var counts = { all: ents.length }; Object.keys(STAGES).forEach(function (s) { counts[s] = ents.filter(function (e) { return e.st === s; }).length; });
      $('[data-cc-stages]').innerHTML = ['watchlist', 'diligence', 'active', 'closed'].map(function (s, i) { var avg = counts[s] ? Math.round(ents.filter(function (e) { return e.st === s; }).reduce(function (a, e) { return a + roomPct(e); }, 0) / counts[s]) : 0; return '<button type="button" class="cc-stage' + (filter === s ? ' on' : '') + '" data-f="' + s + '"><span class="mono n">0' + (i + 1) + '</span><b>' + STAGES[s] + '</b><span class="big mono">' + counts[s] + '</span><span class="mono dim">avg room ' + avg + '%</span></button>'; }).join('');
      $$('[data-cc-filter] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-f') === filter)); });
      var v = ents.filter(function (e) { return filter === 'all' || e.st === filter; });
      if (isLE()) v = v.filter(function (e) { return e.st === 'active' || e.st === 'diligence'; }).sort(function (a, b) { return roomPct(b) - roomPct(a); }).slice(0, 2);
      list.innerHTML = (isLE() ? '<div class="le-callout" style="display:block">Low-Energy: showing only the 2 most decision-ready entities.</div>' : '') + v.map(function (e) {
        var p = roomPct(e), isOpen = open === e.id;
        return '<div class="entity' + (isOpen ? ' open' : '') + '"><button type="button" class="ent-row" data-open="' + e.id + '" aria-expanded="' + isOpen + '"><span class="ent-id mono">' + e.n + '</span><span class="ent-sec">' + e.sec + '</span><span class="stage-pill st-' + e.st + ' mono">' + STAGES[e.st] + '</span><span class="ent-bar"><i style="width:' + p + '%"></i></span><span class="ent-pct mono">' + p + '%</span></button>' +
          (isOpen ? '<div class="room">' + ROOM.map(function (r, i) { return '<button type="button" class="room-item' + (e.r[i] ? ' on' : '') + '" data-e="' + e.id + '" data-r="' + i + '" aria-pressed="' + !!e.r[i] + '"><span class="hcheck"><svg viewBox="0 0 24 24" width="12" height="12"><path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' + r + '</button>'; }).join('') + '</div>' : '') + '</div>';
      }).join('') + (v.length ? '' : '<div class="empty">No entities in this stage</div>');
    }
    function setF(f) { filter = f; open = null; render(); }
    $('[data-cc-filter]').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) setF(b.getAttribute('data-f')); });
    $('[data-cc-stages]').addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) setF(filter === b.getAttribute('data-f') ? 'all' : b.getAttribute('data-f')); });
    list.addEventListener('click', function (e) {
      var r = e.target.closest('[data-r]'); if (r) { var en = ents.filter(function (x) { return x.id === +r.getAttribute('data-e'); })[0]; var i = +r.getAttribute('data-r'); en.r[i] = en.r[i] ? 0 : 1; if (roomPct(en) === 100 && en.st !== 'closed') toast('ROOM COMPLETE', en.n + ' · ready for a T2 decision'); save('ajw-cc', ents); render(); return; }
      var o = e.target.closest('[data-open]'); if (o) { var id = +o.getAttribute('data-open'); open = open === id ? null : id; render(); }
    });
    $('[data-cc-reset]').addEventListener('click', function () { ents = clone(CC_SEED); open = null; filter = 'all'; save('ajw-cc', ents); render(); toast('RESET', 'Sample pipeline restored'); });
    window.ajwStage = setF;
    donut($('[data-donut]'), $('[data-alloc-legend]'), [['Core operating', 40, 'var(--accent)'], ['Growth bets', 25, '#7DA6FF'], ['Reserve', 20, '#6FD4B0'], ['Opportunistic', 15, '#8A93A6']]);
    d.addEventListener('ajw:mode', render); render();
  }

  /* ================= LEGAL ================= */
  function initLegal() {
    var ml = $('[data-matters]'); if (!ml) return;
    var ms = load('ajw-legal', LEGAL_SEED); if (!Array.isArray(ms) || ms.length !== LEGAL_SEED.length) ms = clone(LEGAL_SEED);
    var sel = 'a';
    function render() {
      ml.innerHTML = ms.map(function (m) { var p = checkPct(m); return '<button type="button" class="matter' + (m.id === sel ? ' on' : '') + '" role="tab" aria-selected="' + (m.id === sel) + '" data-m="' + m.id + '"><span class="mono mt">' + m.t + ' · ' + m.st.toUpperCase() + '</span><b>' + esc(m.k) + '</b><span class="mbar"><i style="width:' + p + '%"></i></span><span class="mono mp">' + p + '% ready</span></button>'; }).join('');
      var m = ms.filter(function (x) { return x.id === sel; })[0], p = checkPct(m);
      $('[data-matter-title]').textContent = m.t + ' · ' + m.k;
      $('[data-ready-pct]').innerHTML = p + '<small>%</small>';
      $('[data-ready-bar]').style.width = p + '%';
      $('[data-ready-all]').innerHTML = 'ALL MATTERS<br><b>' + Math.round(ms.reduce(function (a, x) { return a + checkPct(x); }, 0) / ms.length) + '%</b>' + (p === 100 ? '<br><span style="color:var(--sig)">HANDOFF READY ✓</span>' : '');
      $('[data-checklist]').innerHTML = CHECK.map(function (c, i) { return '<button type="button" class="habit' + (m.c[i] ? ' on' : '') + '" data-c="' + i + '" aria-pressed="' + !!m.c[i] + '"><span class="hcheck" aria-hidden="true"><svg viewBox="0 0 24 24" width="14" height="14"><path d="m5 12 5 5 9-10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span class="htext"><b>' + c + '</b></span><span class="hw mono">' + (m.c[i] ? 'READY' : 'OPEN') + '</span></button>'; }).join('');
    }
    ml.addEventListener('click', function (e) { var b = e.target.closest('[data-m]'); if (b) { sel = b.getAttribute('data-m'); render(); } });
    $('[data-checklist]').addEventListener('click', function (e) { var b = e.target.closest('[data-c]'); if (!b) return; var m = ms.filter(function (x) { return x.id === sel; })[0], i = +b.getAttribute('data-c'); m.c[i] = m.c[i] ? 0 : 1; save('ajw-legal', ms); render(); if (checkPct(m) === 100) toast('COUNSEL READY', m.t + ' can be handed off'); });
    $('[data-legal-reset]').addEventListener('click', function () { ms = clone(LEGAL_SEED); save('ajw-legal', ms); render(); toast('RESET', 'Sample matters restored'); });
    render(); initGate();
  }
  function initGate() {
    var host = $('[data-sim]'); if (!host) return;
    var A = [{ id: 'note', t: 'Log an internal note', tier: 'T0' }, { id: 'hold', t: 'Place a calendar hold', tier: 'T1' }, { id: 'email', t: 'Send counsel an email', tier: 'T2' }, { id: 'wire', t: 'Move capital (transfer)', tier: 'T2' }, { id: 'sign', t: 'Sign an agreement', tier: 'T2' }, { id: 'acct', t: 'Open a new account', tier: 'T2' }];
    var acts = $('[data-sim-actions]'), stages = $$('.stage', host), log = $('[data-sim-log]'), bA = $('[data-sim-approve]'), bD = $('[data-sim-deny]'), bR = $('[data-sim-run]');
    acts.innerHTML = A.map(function (a) { return '<button type="button" class="sim-act" data-a="' + a.id + '" aria-pressed="false"><span>' + esc(a.t) + '</span><span class="tier ' + a.tier.toLowerCase() + '">' + a.tier + '</span></button>'; }).join('');
    var cur = A[2], timers = [], waiting = false;
    function line(cls, msg) { log.insertAdjacentHTML('beforeend', '<div><span class="ts">' + nowET() + '</span>  <span class="' + cls + '">' + esc(msg) + '</span></div>'); log.scrollTop = log.scrollHeight; }
    function setStage(i, cls, txt) { stages[i].className = 'stage ' + (cls || ''); $('.st', stages[i]).textContent = txt; }
    function reset() { timers.forEach(clearTimeout); timers = []; waiting = false; stages.forEach(function (_, i) { setStage(i, '', 'idle'); }); bA.disabled = true; bD.disabled = true; }
    function pick(id) { cur = A.filter(function (a) { return a.id === id; })[0]; $$('.sim-act', acts).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-a') === id)); }); reset(); log.innerHTML = ''; line('', '› selected: ' + cur.t + ' [' + cur.tier + ']'); line('', '  press “Run simulation” to route it through the OS'); }
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function done() { setStage(4, 'ok', 'executed'); line('ok', '✓ executed · proof-of-run entry written'); waiting = false; bA.disabled = true; bD.disabled = true; }
    function run() {
      reset(); log.innerHTML = ''; var s = 420; line('', '› intent received: ' + cur.t); setStage(0, 'run', 'drafting…');
      at(s, function () { setStage(0, 'ok', 'draft staged'); setStage(1, 'run', 'checking…'); line('', '  policy check · lane isolation, address source, batch caps'); });
      at(s * 2, function () { setStage(1, 'ok', 'policy pass'); setStage(2, 'run', 'classifying…'); line('', '  classified as ' + cur.tier); });
      at(s * 3, function () {
        if (cur.tier === 'T0') { setStage(2, 'ok', 'T0 · autonomous'); setStage(3, 'ok', 'not required'); line('ok', '  T0 internal & reversible → no sign-off needed'); at(s, done); }
        else if (cur.tier === 'T1') { setStage(2, 'ok', 'T1 · notify'); setStage(3, 'ok', 'AJ notified'); line('ok', '  T1 reversible → executes with notification + undo window'); at(s, done); }
        else { setStage(2, 'block', 'T2 · HARD GATE'); setStage(3, 'hold', 'Awaiting AJ…'); line('warn', '  T2 external / irreversible → BLOCKED until AJ signs off'); line('warn', '  nothing leaves the system. Awaiting AJ…'); waiting = true; bA.disabled = false; bD.disabled = false; }
      });
    }
    bR.addEventListener('click', run);
    bA.addEventListener('click', function () { if (!waiting) return; setStage(2, 'ok', 'T2 · signed-off'); setStage(3, 'ok', 'approved by AJ'); line('ok', '  ✓ explicit approval captured (simulated)'); bA.disabled = true; bD.disabled = true; at(450, done); });
    bD.addEventListener('click', function () { if (!waiting) return; waiting = false; setStage(3, 'block', 'denied'); setStage(4, 'block', 'cancelled'); line('err', '✕ denied · discarded, nothing was sent'); bA.disabled = true; bD.disabled = true; });
    acts.addEventListener('click', function (e) { var b = e.target.closest('.sim-act'); if (b) pick(b.getAttribute('data-a')); });
    pick('email');
  }

  /* ================= NETWORK ================= */
  function initNetwork() {
    var cl = $('[data-contacts]'); if (!cl) return;
    var st = load('ajw-net', NET_SEED); if (!st.c || st.c.length !== NET_SEED.c.length) st = clone(NET_SEED);
    var h = location.hash.slice(1), tier = /^[ABC]$/.test(h) ? h : 'all';
    var IS = ['Requested', 'Drafted · T2', 'Sent', 'Meeting'];
    function render() {
      var v = st.c.filter(function (c) { return tier === 'all' || c.tier === tier; }).sort(function (a, b) { return (b.last - b.cad) - (a.last - a.cad); });
      if (isLE()) v = v.filter(function (c) { return c.last > c.cad; }).slice(0, 2);
      cl.innerHTML = (isLE() ? '<div class="le-callout" style="display:block">Low-Energy: only the 2 most overdue touches today.</div>' : '') + v.map(function (c) {
        var od = c.last > c.cad, pct = Math.min(100, Math.round(c.last / c.cad * 100));
        return '<div class="contact' + (od ? ' overdue' : '') + '"><span class="tierb mono t' + c.tier + '">' + c.tier + '</span><div class="c-main"><b>' + esc(c.t) + '</b><span class="mono">every ' + c.cad + 'd · last touch ' + (c.last === 0 ? 'today' : c.last + 'd ago') + '</span><span class="c-bar"><i style="width:' + pct + '%"></i></span></div>' + (od ? '<span class="badge-od mono">OVERDUE ' + (c.last - c.cad) + 'D</span>' : '<span class="badge-ok mono">' + (c.last === 0 ? 'TOUCHED ✓' : 'ON CADENCE') + '</span>') + '<button type="button" class="chip" data-touch="' + c.id + '"' + (c.last === 0 ? ' disabled' : '') + '>Mark Touched</button></div>';
      }).join('') + (v.length ? '' : '<div class="empty">Nothing overdue</div>');
      $$('[data-tier-filter] button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-t') === tier)); });
      var od = st.c.filter(function (c) { return c.last > c.cad; }).length;
      $('[data-touch-score]').innerHTML = st.score + '<small>/ 10</small>'; $('[data-touch-bar]').style.width = Math.min(100, st.score * 10) + '%';
      var o = $('[data-overdue]'); o.textContent = od ? od + ' overdue' : 'all on cadence ✓'; o.style.color = od ? 'var(--warn)' : 'var(--sig)';
      $('[data-intro]').innerHTML = IS.map(function (s, i) { return '<div class="istage"><span class="mono n">0' + (i + 1) + '</span><b class="mono">' + st.intro[i] + '</b><span>' + s + '</span>' + (i < 3 ? '<button type="button" class="chip" data-adv="' + i + '"' + (st.intro[i] ? '' : ' disabled') + '>' + (i === 1 ? 'Approve' : 'Advance') + '</button>' : '') + '</div>'; }).join('');
    }
    function touch(id) { var c = st.c.filter(function (x) { return x.id === id; })[0]; if (!c || c.last === 0) return; c.last = 0; st.score++; save('ajw-net', st); render(); toast('TOUCHED', c.t + ' · +1 touchpoint'); }
    cl.addEventListener('click', function (e) { var b = e.target.closest('[data-touch]'); if (b) touch(+b.getAttribute('data-touch')); });
    $('[data-tier-filter]').addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { tier = b.getAttribute('data-t'); render(); } });
    $('[data-intro]').addEventListener('click', function (e) { var b = e.target.closest('[data-adv]'); if (!b) return; var i = +b.getAttribute('data-adv'); if (!st.intro[i]) return; st.intro[i]--; st.intro[i + 1]++; save('ajw-net', st); render(); toast(i === 1 ? 'T2 APPROVED' : 'ADVANCED', i === 1 ? 'Intro send approved by AJ (simulated)' : 'Intro moved to ' + IS[i + 1]); });
    $('[data-intro-add]').addEventListener('click', function () { st.intro[0]++; save('ajw-net', st); render(); toast('REQUESTED', 'Warm intro added to the pipeline'); });
    $('[data-net-reset]').addEventListener('click', function () { st = clone(NET_SEED); tier = 'all'; save('ajw-net', st); render(); toast('RESET', 'Sample network restored'); });
    window.ajwTouchNext = function () { var c = st.c.filter(function (x) { return x.last > x.cad; }).sort(function (a, b) { return (b.last - b.cad) - (a.last - a.cad); })[0]; if (c) touch(c.id); else toast('CLEAR', 'Nothing overdue'); };
    window.ajwTier = function (t) { tier = t; render(); };
    d.addEventListener('ajw:mode', render); render();
    if (location.hash === '#touch') window.ajwTouchNext();
  }

  /* ================= SOCIAL ================= */
  function initSocial() {
    var lb = $('[data-lane-lock]'); if (!lb) return;
    lb.addEventListener('click', function () { var on = store('ajw-social-lock') !== '1'; setLock(on); toast(on ? 'LOCKED' : 'UNLOCKED', on ? 'Social lane masked for screen-share' : 'Demo view restored'); });
    setLock(store('ajw-social-lock') === '1');
    var st = load('ajw-social', SOC_SEED), DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    function render() {
      var e = socEnergy(st), state = e < 30 ? ['DEPLETED · PROTECT', 'var(--danger)'] : e < 55 ? ['STRETCHED', 'var(--warn)'] : e > 85 ? ['RESTED · ROOM FOR MORE', 'var(--sig)'] : ['BALANCED', 'var(--accent)'];
      $('[data-energy]').innerHTML = e + '<small>%</small>'; var bar = $('[data-energy-bar]'); bar.style.width = e + '%'; bar.style.background = state[1];
      var es = $('[data-energy-state]'); es.textContent = state[0]; es.style.color = state[1];
      $('[data-acts]').innerHTML = ACTS.map(function (a) { return '<button type="button" class="chip act' + (st.a[a[0]] ? ' is-on' : '') + '" data-act="' + a[0] + '" aria-pressed="' + !!st.a[a[0]] + '">' + a[1] + ' <span class="mono" style="color:' + (a[2] < 0 ? 'var(--warn)' : 'var(--sig)') + '">' + (a[2] > 0 ? '+' : '') + a[2] + '</span></button>'; }).join('');
      var n = st.days.reduce(function (a, b) { return a + b; }, 0), cap = isLE() ? 1 : 3;
      $('[data-days]').innerHTML = DAYS.map(function (x, i) { return '<button type="button" class="day' + (st.days[i] ? ' on' : '') + '" data-day="' + i + '" aria-pressed="' + !!st.days[i] + '"><span class="mono">' + x + '</span><i>' + (st.days[i] ? 'Out' : (i === 6 ? 'Reset' : 'In')) + '</i></button>'; }).join('');
      var cs = $('[data-cad-status]'); cs.textContent = n + ' outing' + (n === 1 ? '' : 's') + ' planned · ' + (n > cap ? 'over cadence — protect energy' : n >= (isLE() ? 1 : 2) ? 'on cadence ✓' : 'under cadence — add one') + (isLE() ? ' · Low-Energy cap 1' : '');
      cs.style.color = n > cap ? 'var(--warn)' : n >= (isLE() ? 1 : 2) ? 'var(--sig)' : 'var(--muted)';
    }
    $('[data-acts]').addEventListener('click', function (e) { var b = e.target.closest('[data-act]'); if (!b) return; var k = b.getAttribute('data-act'); st.a[k] = !st.a[k]; save('ajw-social', st); render(); });
    $('[data-days]').addEventListener('click', function (e) { var b = e.target.closest('[data-day]'); if (!b) return; var i = +b.getAttribute('data-day'); st.days[i] = st.days[i] ? 0 : 1; save('ajw-social', st); render(); });
    $('[data-soc-reset]').addEventListener('click', function () { st = clone(SOC_SEED); save('ajw-social', st); render(); toast('RESET', 'Sample week restored'); });
    d.addEventListener('ajw:mode', render); render();
  }

  var INIT = { home: initHome, wellness: initWellness, warehouse: initWarehouse, 'chaos-capital': initChaos, legal: initLegal, network: initNetwork, social: initSocial };
  if (INIT[route]) INIT[route]();
  if (location.hash === '#cmdk') openK();
})();
