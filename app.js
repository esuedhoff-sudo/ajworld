/* AJ World · AJOS v2.0 public shell
   Architecture demo only. Every metric, task and chart is illustrative telemetry.
   No live data, credentials or private records exist in this public bundle. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var route = body.getAttribute('data-route') || 'home';
  var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  var NS = 'http://www.w3.org/2000/svg';
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function el(tag, attrs, html) { var n = d.createElement(tag); for (var k in (attrs || {})) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; return n; }
  function sv(tag, attrs) { var n = d.createElementNS(NS, tag); for (var k in (attrs || {})) n.setAttribute(k, attrs[k]); return n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- Data (illustrative) ---------- */
  var PILLARS = [
    { id: 'wd', code: 'P1', name: 'Wellness & Discipline', short: 'WELLNESS', cadence: 'Daily · 06:00 ET', score: 88, prev: 80,
      desc: 'Energy is the root asset. Training, sleep and recovery are scheduled first and protected like board meetings.',
      metrics: [['Training streak', '14 d'], ['Sleep target hit', '86%'], ['Recovery index', 'B+']],
      rules: ['Training block is calendar-locked before any meeting is accepted', 'Streaks are tracked, never shamed — Low-Energy days still count', 'Recovery signals can downgrade the day to Surgical Mode'] },
    { id: 'ops', code: 'P2', name: 'Operations', short: 'OPS', cadence: 'Daily · rolling', score: 92, prev: 85,
      desc: 'One owner per item, bounded batches, and a proof-of-run ledger on every cycle so nothing silently stalls.',
      metrics: [['Items closed / wk', '37'], ['Batch caps respected', '100%'], ['Open loops', '6']],
      rules: ['Hard batch caps per run keep cycles predictable', 'Three strikes on a failing job trips a circuit breaker', 'Every run writes a timestamped proof-of-run entry'] },
    { id: 'vc', code: 'P3', name: 'Ventures & Capital', short: 'CAPITAL', cadence: 'Weekly · Mon', score: 81, prev: 74,
      desc: 'A disciplined pipeline from sourcing to decision. Every capital move passes the hardest approval gate.',
      metrics: [['Pipeline stages', '6'], ['Diligence SLA', '5 d'], ['Decisions logged', '100%']],
      rules: ['Theses are written before deals are seen', 'Diligence follows a fixed checklist with a deadline', 'Capital movement is always a T2 human sign-off'] },
    { id: 'leg', code: 'P4', name: 'Legal & Governance', short: 'GOVERN', cadence: 'Weekly · Thu', score: 76, prev: 71,
      desc: 'Agreements, deadlines and signatures run through a single governed lane with a full audit trail.',
      metrics: [['Gate coverage', 'T0–T2'], ['Unsigned-off signatures', '0'], ['Review cycle', '7 d']],
      rules: ['No signature without explicit human approval', 'Deadlines surface 14 / 7 / 2 days out', 'Legal lane is isolated from social and personal lanes'] },
    { id: 'net', code: 'P5', name: 'Network', short: 'NETWORK', cadence: 'Weekly · Fri', score: 84, prev: 78,
      desc: 'Relationships compound. Follow-ups are drafted automatically and held for approval before anything is sent.',
      metrics: [['Warm follow-ups', '12'], ['Response SLA', '48 h'], ['Intros queued', '4']],
      rules: ['Every outbound message is a draft until approved', 'Never send to an address the system guessed', 'Calendar clash-check with 15-minute buffers'] },
    { id: 'crm', code: 'P6', name: 'Personal CRM', short: 'PERSONAL', cadence: 'Bi-weekly', score: 79, prev: 70,
      desc: 'Life outside work gets the same care: birthdays, check-ins and commitments, in a strictly separate lane.',
      metrics: [['Touchpoints / mo', '22'], ['Lane isolation', 'Strict'], ['Auto reminders', 'On']],
      rules: ['Personal data never mixes with business lanes', 'Gentle reminders, zero spam', 'Quiet by default — surfaces only when it matters'] }
  ];
  var ROUTES = [
    { href: '/', name: 'Command', sub: 'Founder HUD, radar & telemetry', k: '01' },
    { href: '/pillars/', name: 'Pillars', sub: 'OS blueprint & approval gates', k: '02' },
    { href: '/ventures/', name: 'Ventures', sub: 'Capital posture & pipeline', k: '03' },
    { href: '/ops/', name: 'Ops Portal', sub: 'Operator board prototype', k: '04' },
    { href: '/access/', name: 'Access', sub: 'Private command & security', k: '05' }
  ];

  /* ---------- Toast & tooltip ---------- */
  var toastEl = el('div', { class: 'toast', role: 'status', 'aria-live': 'polite' }); body.appendChild(toastEl);
  var toastT;
  function toast(tag, msg) { toastEl.innerHTML = '<span class="mono">' + esc(tag) + '</span><span>' + esc(msg) + '</span>'; toastEl.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('on'); }, 2200); }
  var tipEl = el('div', { class: 'tip', role: 'tooltip' }); body.appendChild(tipEl);
  function tip(html, x, y) { tipEl.innerHTML = html; tipEl.classList.add('on'); var w = tipEl.offsetWidth, h = tipEl.offsetHeight; var left = Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2)); tipEl.style.left = left + 'px'; tipEl.style.top = Math.max(8, y - h - 12) + 'px'; }
  function untip() { tipEl.classList.remove('on'); }

  /* ---------- Operating mode (persisted) ---------- */
  function isLE() { return root.classList.contains('le'); }
  function setMode(le, silent) {
    root.classList.toggle('le', le);
    store('ajw-mode', le ? 'le' : 'full');
    $$('[data-mode-toggle]').forEach(function (b) { b.setAttribute('aria-pressed', le ? 'true' : 'false'); b.title = le ? 'Switch to Full Capacity' : 'Switch to Low-Energy Mode'; });
    $$('[data-mode-label]').forEach(function (s) { s.textContent = le ? 'LOW-ENERGY · SURGICAL' : 'FULL CAPACITY'; });
    var mc = $('meta[name=theme-color]'); if (mc) mc.setAttribute('content', le ? '#080A0D' : '#07080B');
    if (!silent) toast(le ? 'LOW-ENERGY' : 'FULL CAPACITY', le ? 'Surgical focus: only the 2 highest-leverage moves' : 'All telemetry restored');
    d.dispatchEvent(new CustomEvent('ajw:mode', { detail: { le: le } }));
  }
  setMode(store('ajw-mode') === 'le', true);
  $$('[data-mode-toggle]').forEach(function (b) { b.addEventListener('click', function () { setMode(!isLE()); }); });

  /* ---------- Miami clock & daily rhythm ---------- */
  var fmt; try { fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }); } catch (e) { fmt = null; }
  var PHASES = [[0, 6, 'RECOVER'], [6, 9, 'PRIME'], [9, 13, 'BUILD'], [13, 17, 'EXECUTE'], [17, 21, 'REVIEW'], [21, 24, 'RECOVER']];
  function tick() {
    var now = new Date(); var s = fmt ? fmt.format(now) : now.toTimeString().slice(0, 8);
    s = s.replace(/^24/, '00');
    $$('[data-clock]').forEach(function (t) { t.textContent = s; });
    var p = s.split(':'), h = +p[0], m = +p[1];
    var frac = (h * 60 + m) / 1440;
    var ph = PHASES.filter(function (x) { return h >= x[0] && h < x[1]; })[0] || PHASES[0];
    $$('[data-rhythm-fill]').forEach(function (i) { i.style.width = (frac * 100).toFixed(1) + '%'; });
    $$('[data-rhythm-phase]').forEach(function (i) { i.textContent = ph[2]; });
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Mobile menu ---------- */
  var mb = $('[data-menu-toggle]'), mm = $('#mobileMenu');
  if (mb && mm) mb.addEventListener('click', function () { var o = mb.getAttribute('aria-expanded') === 'true'; mb.setAttribute('aria-expanded', String(!o)); mm.hidden = o; mb.setAttribute('aria-label', o ? 'Open menu' : 'Close menu'); });

  /* ---------- Pointer spotlight ---------- */
  d.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.spot'); if (!c) return;
    var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- Reveal ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    $$('.reveal').forEach(function (n) { io.observe(n); });
  } else $$('.reveal').forEach(function (n) { n.classList.add('in'); });

  /* ---------- ⌘K command palette ---------- */
  $$('[data-cmdk-key]').forEach(function (k) { k.textContent = isMac ? '⌘K' : 'Ctrl K'; });
  function go(href) { location.href = href; }
  function pillarCmd(p) {
    return { g: 'Pillars', ic: p.code, t: 'Jump to ' + p.name, sub: p.cadence + ' · demo score ' + p.score, kw: p.short + ' pillar',
      run: function () { if (route === 'home' && window.ajwSelectPillar) { window.ajwSelectPillar(p.id, true); } else if (route === 'pillars' && window.ajwBlueprint) { window.ajwBlueprint(p.id, true); } else go('/pillars/#' + p.id); } };
  }
  function commands() {
    var list = ROUTES.map(function (r) { return { g: 'Navigate', ic: r.k, t: 'Go to ' + r.name, sub: r.sub, hint: r.href, kw: 'route page open', run: function () { go(r.href); } }; });
    list.push({ g: 'Mode', ic: isLE() ? 'FC' : 'LE', t: isLE() ? 'Switch to Full Capacity' : 'Switch to Low-Energy Mode', sub: isLE() ? 'Restore all telemetry' : 'Surgical focus · only the 2 highest-leverage moves', hint: 'mode', kw: 'low energy toggle focus calm surgical full capacity', run: function () { setMode(!isLE()); } });
    list.push({ g: 'Actions', ic: 'T2', t: 'Open Approval Gate Simulator', sub: 'See how unapproved sends & transfers are blocked', hint: '/pillars/#gate', kw: 'gate approval t0 t1 t2 send transfer simulate', run: function () { if (route === 'pillars') { closeK(); var g = $('#gate'); if (g) g.scrollIntoView({ behavior: 'smooth' }); } else go('/pillars/#gate'); } });
    list.push({ g: 'Actions', ic: 'PA', t: 'Request Private Access', sub: 'Private command layer · invitation only', hint: '/access/', kw: 'private access login vault security', run: function () { go('/access/#gate'); } });
    list.push({ g: 'Actions', ic: 'OB', t: 'Open Operator Board', sub: 'Kanban prototype · status transitions', hint: '/ops/', kw: 'ops kanban tasks board operator', run: function () { go('/ops/'); } });
    if (route === 'ops') list.push({ g: 'Actions', ic: 'RS', t: 'Reset operator board', sub: 'Restore the sample tasks', kw: 'reset clear demo', run: function () { closeK(); if (window.ajwResetBoard) window.ajwResetBoard(); } });
    list.push({ g: 'Actions', ic: 'TP', t: 'Back to top', sub: 'Scroll to the top of this page', kw: 'top scroll', run: function () { closeK(); window.scrollTo({ top: 0, behavior: 'smooth' }); } });
    return list.concat(PILLARS.map(pillarCmd));
  }
  function fuzzy(q, s) {
    if (!q) return { score: 1, idx: [] };
    q = q.toLowerCase(); var sl = s.toLowerCase();
    var sub = sl.indexOf(q); if (sub >= 0) { var ix = []; for (var i = 0; i < q.length; i++) ix.push(sub + i); return { score: 100 - sub + (sub === 0 ? 50 : 0), idx: ix }; }
    var qi = 0, idx = [], score = 0, last = -2;
    for (var j = 0; j < sl.length && qi < q.length; j++) { if (sl[j] === q[qi]) { idx.push(j); score += (j === last + 1 ? 6 : 1) + (j === 0 || sl[j - 1] === ' ' ? 5 : 0); last = j; qi++; } }
    return qi === q.length ? { score: score, idx: idx } : null;
  }
  function hl(s, idx) { if (!idx.length) return esc(s); var o = ''; for (var i = 0; i < s.length; i++) o += idx.indexOf(i) >= 0 ? '<mark>' + esc(s[i]) + '</mark>' : esc(s[i]); return o; }
  var K = el('div', { class: 'cmdk', hidden: '', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Command palette' });
  K.innerHTML = '<div class="cmdk-back" data-k-close></div><div class="cmdk-panel"><div class="cmdk-in"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input type="text" placeholder="Search routes, pillars, modes, actions…" aria-label="Search commands" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdkList"><kbd>esc</kbd></div><div class="cmdk-list" id="cmdkList" role="listbox"></div><div class="cmdk-foot"><span class="mono">AJOS · COMMAND</span><span class="keys"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> run</span><span><kbd>esc</kbd> close</span></span></div></div>';
  body.appendChild(K);
  var kin = $('input', K), klist = $('.cmdk-list', K), kItems = [], kSel = 0, lastFocus = null;
  function renderK() {
    var q = kin.value.trim(); var all = commands(); var res = [];
    all.forEach(function (c, i) { var m = fuzzy(q, c.t); var m2 = q ? fuzzy(q, c.t + ' ' + (c.sub || '') + ' ' + (c.kw || '')) : null; if (m || m2) res.push({ c: c, s: m ? m.score + 20 : m2.score * 0.5, idx: m ? m.idx : [], o: i }); });
    if (q) res.sort(function (a, b) { return b.s - a.s || a.o - b.o; });
    kItems = res; kSel = Math.min(kSel, Math.max(0, res.length - 1));
    if (!res.length) { klist.innerHTML = '<div class="cmdk-empty">No commands match “' + esc(q) + '”</div>'; return; }
    var html = '', g = null;
    res.forEach(function (r, i) {
      if (!q && r.c.g !== g) { g = r.c.g; html += '<div class="cmdk-group">' + g + '</div>'; }
      html += '<button type="button" class="cmdk-item" role="option" id="ck' + i + '" data-i="' + i + '" aria-selected="' + (i === kSel) + '"><span class="ic">' + esc(r.c.ic) + '</span><span>' + hl(r.c.t, r.idx) + '<span class="sub">' + esc(r.c.sub || '') + '</span></span><span class="hint">' + esc(r.c.hint || r.c.g) + '</span></button>';
    });
    if (q) html = '<div class="cmdk-group">' + res.length + ' result' + (res.length === 1 ? '' : 's') + '</div>' + html;
    klist.innerHTML = html; kin.setAttribute('aria-activedescendant', 'ck' + kSel);
  }
  function selK(i) { if (!kItems.length) return; kSel = (i + kItems.length) % kItems.length; $$('.cmdk-item', klist).forEach(function (b) { b.setAttribute('aria-selected', String(+b.getAttribute('data-i') === kSel)); }); var a = $('#ck' + kSel); if (a) a.scrollIntoView({ block: 'nearest' }); kin.setAttribute('aria-activedescendant', 'ck' + kSel); }
  function runK(i) { var r = kItems[i]; if (!r) return; var keep = r.c.g === 'Mode'; r.c.run(); if (keep) { closeK(); } else if (!K.hidden && r.c.g !== 'Navigate') closeK(); }
  function openK() { if (!K.hidden) return; lastFocus = d.activeElement; K.hidden = false; kin.value = ''; kSel = 0; renderK(); body.style.overflow = 'hidden'; setTimeout(function () { kin.focus(); }, 10); }
  function closeK() { if (K.hidden) return; K.hidden = true; body.style.overflow = ''; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  window.ajwOpenK = openK; window.ajwCloseK = closeK;
  kin.addEventListener('input', function () { kSel = 0; renderK(); });
  kin.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); selK(kSel + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); selK(kSel - 1); }
    else if (e.key === 'Enter') { e.preventDefault(); runK(kSel); }
    else if (e.key === 'Tab') { e.preventDefault(); selK(kSel + (e.shiftKey ? -1 : 1)); }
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

  /* ---------- HOME ---------- */
  function initRadar() {
    var host = $('[data-radar]'); if (!host) return;
    var S = 440, C = S / 2, R = 158, n = PILLARS.length;
    var svg = sv('svg', { viewBox: '-48 -4 ' + (S + 96) + ' ' + (S + 8), class: 'radar-svg', role: 'group', 'aria-label': 'Six-pillar operating radar, illustrative demo scores' });
    function pt(i, r) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [C + r * Math.cos(a), C + r * Math.sin(a)]; }
    svg.appendChild(sv('circle', { cx: C, cy: C, r: R + 44, class: 'orbit' }));
    svg.appendChild(sv('circle', { cx: C, cy: C, r: R + 22, class: 'ring-outer' }));
    [0.25, 0.5, 0.75, 1].forEach(function (f) { var ps = PILLARS.map(function (_, i) { return pt(i, R * f).join(','); }).join(' '); svg.appendChild(sv('polygon', { points: ps, class: 'ring' })); });
    var spokes = PILLARS.map(function (_, i) { var p = pt(i, R); var l = sv('line', { x1: C, y1: C, x2: p[0], y2: p[1], class: 'spoke' }); svg.appendChild(l); return l; });
    svg.appendChild(sv('polygon', { points: PILLARS.map(function (p, i) { return pt(i, R * p.prev / 100).join(','); }).join(' '), class: 'area-prev' }));
    var area = sv('polygon', { points: PILLARS.map(function () { return C + ',' + C; }).join(' '), class: 'area' }); svg.appendChild(area);
    var avg = Math.round(PILLARS.reduce(function (a, p) { return a + p.score; }, 0) / n);
    var cs = sv('text', { x: C, y: C + 6, 'text-anchor': 'middle', class: 'center-score' }); cs.textContent = avg; svg.appendChild(cs);
    var cl = sv('text', { x: C, y: C + 24, 'text-anchor': 'middle', class: 'center-lbl' }); cl.textContent = 'OS INDEX · DEMO'; svg.appendChild(cl);
    var nodes = PILLARS.map(function (p, i) {
      var g = sv('g', { class: 'node', tabindex: '0', role: 'button', 'aria-label': p.name + ', demo score ' + p.score });
      var q = pt(i, R * p.score / 100);
      g.appendChild(sv('circle', { cx: q[0], cy: q[1], r: 16, class: 'hit' }));
      g.appendChild(sv('circle', { cx: q[0], cy: q[1], r: 4.5, class: 'dot' }));
      var lp = pt(i, R + 36); var t = sv('text', { x: lp[0], y: lp[1] + 4, 'text-anchor': Math.abs(lp[0] - C) < 5 ? 'middle' : (lp[0] > C ? 'start' : 'end') });
      t.textContent = p.code + ' ' + p.short; g.appendChild(t);
      var hit2 = sv('circle', { cx: lp[0], cy: lp[1], r: 18, class: 'hit' }); g.appendChild(hit2);
      g.addEventListener('mouseenter', function () { select(p.id); });
      g.addEventListener('click', function () { select(p.id); });
      g.addEventListener('focus', function () { select(p.id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); nodes[(i + 1) % n].focus(); } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); nodes[(i + n - 1) % n].focus(); } });
      svg.appendChild(g); return g;
    });
    host.appendChild(svg);
    requestAnimationFrame(function () { setTimeout(function () { area.setAttribute('points', PILLARS.map(function (p, i) { return pt(i, R * p.score / 100).join(','); }).join(' ')); }, 120); });
    var det = $('[data-pillar-detail]'), chips = $('[data-pillar-chips]');
    if (chips) chips.innerHTML = PILLARS.map(function (p) { return '<button type="button" class="chip" data-p="' + p.id + '" aria-pressed="false">' + p.code + '</button>'; }).join('');
    if (chips) chips.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) select(b.getAttribute('data-p')); });
    function select(id, scroll) {
      var i = PILLARS.findIndex(function (p) { return p.id === id; }); if (i < 0) return; var p = PILLARS[i];
      nodes.forEach(function (g, j) { g.classList.toggle('on', j === i); }); spokes.forEach(function (l, j) { l.classList.toggle('on', j === i); });
      if (chips) $$('[data-p]', chips).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-p') === id)); });
      if (det) det.innerHTML = '<div class="code">' + p.code + ' · ' + p.short + '</div><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p><span class="pd-cadence">' + esc(p.cadence) + '</span><div class="pd-bar" aria-hidden="true"><i style="width:' + p.score + '%"></i></div><dl class="pd-metrics">' + p.metrics.map(function (m) { return '<div><dt>' + esc(m[0]) + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '<div><dt>Demo score Δ 30d</dt><dd style="color:var(--sig)">+' + (p.score - p.prev) + '</dd></div></dl>';
      if (scroll) { closeK(); var rc = $('#radar'); if (rc) rc.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    }
    window.ajwSelectPillar = select;
    var initial = (location.hash || '').slice(1); select(PILLARS.some(function (p) { return p.id === initial; }) ? initial : 'ops');
  }
  function initStreak() {
    var heat = $('[data-heat]'); if (!heat) return;
    var L = [3, 4, 2, 4, 4, 3, 1, 4, 4, 3, 4, 2, 4, 4], V = [6, 8, 5, 9, 10, 7, 3, 9, 11, 8, 10, 6, 11, 12];
    var labels = ['Light', 'Steady', 'Strong', 'Peak']; var day = 864e5, now = Date.now();
    var df = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric' });
    var dates = L.map(function (_, i) { return df.format(new Date(now - (13 - i) * day)); });
    heat.innerHTML = L.map(function (l, i) { return '<button type="button" data-l="' + l + '" data-i="' + i + '"' + (i === 13 ? ' class="today"' : '') + ' aria-label="' + dates[i] + ': ' + labels[l - 1] + ' execution, ' + V[i] + ' moves closed (demo)"></button>'; }).join('');
    function show(b) { var i = +b.getAttribute('data-i'); var r = b.getBoundingClientRect(); tip(dates[i] + ' · <b>' + labels[L[i] - 1] + '</b> · ' + V[i] + ' moves · demo', r.left + r.width / 2, r.top); spot(i); }
    heat.addEventListener('mouseover', function (e) { var b = e.target.closest('button'); if (b) show(b); });
    heat.addEventListener('focusin', function (e) { var b = e.target.closest('button'); if (b) show(b); });
    heat.addEventListener('mouseleave', function () { untip(); spot(-1); });
    heat.addEventListener('focusout', function () { untip(); spot(-1); });
    var sp = $('[data-spark]'); if (!sp) return;
    var W = 400, H = 84, P = 6, max = Math.max.apply(null, V) + 2;
    var xs = V.map(function (_, i) { return P + i * (W - 2 * P) / (V.length - 1); }), ys = V.map(function (v) { return H - P - (v / max) * (H - 2 * P); });
    var path = xs.map(function (x, i) { return (i ? 'L' : 'M') + x.toFixed(1) + ' ' + ys[i].toFixed(1); }).join(' ');
    var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'spark-svg', preserveAspectRatio: 'none', role: 'img', 'aria-label': '14-day velocity sparkline, illustrative' });
    svg.innerHTML = '<defs><linearGradient id="sparkFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".28"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>';
    [0.33, 0.66].forEach(function (f) { svg.appendChild(sv('line', { x1: 0, x2: W, y1: H * f, y2: H * f, class: 'sg', 'vector-effect': 'non-scaling-stroke' })); });
    svg.appendChild(sv('path', { d: path + ' L' + xs[xs.length - 1] + ' ' + H + ' L' + xs[0] + ' ' + H + ' Z', class: 'sa' }));
    svg.appendChild(sv('path', { d: path, class: 'sl', 'vector-effect': 'non-scaling-stroke' }));
    var cur = sv('line', { y1: 0, y2: H, class: 'cursor', 'vector-effect': 'non-scaling-stroke' }); svg.appendChild(cur);
    var dots = xs.map(function (x, i) { var c = sv('ellipse', { cx: x, cy: ys[i], rx: 3.2, ry: 3.2, class: 'sp', 'vector-effect': 'non-scaling-stroke' }); svg.appendChild(c); return c; });
    sp.appendChild(svg);
    function fixDots() { var r = svg.getBoundingClientRect(); if (!r.width) return; var sx = W / r.width, sy = H / r.height; dots.forEach(function (c) { c.setAttribute('rx', 3.2 * sx); c.setAttribute('ry', 3.2 * sy); }); }
    fixDots(); window.addEventListener('resize', fixDots);
    function spot(i) { dots.forEach(function (c, j) { c.classList.toggle('on', j === i); }); $$('button', heat).forEach(function (b, j) { b.style.outline = j === i && j !== 13 ? '1px solid var(--accent)' : ''; }); if (i < 0) { cur.classList.remove('on'); return; } cur.setAttribute('x1', xs[i]); cur.setAttribute('x2', xs[i]); cur.classList.add('on'); }
    svg.addEventListener('mousemove', function (e) { var r = svg.getBoundingClientRect(); var x = (e.clientX - r.left) / r.width * W; var i = Math.round((x - P) / ((W - 2 * P) / (V.length - 1))); i = Math.max(0, Math.min(V.length - 1, i)); spot(i); tip(dates[i] + ' · <b>' + V[i] + ' moves closed</b> · demo', r.left + xs[i] / W * r.width, r.top + ys[i] / H * r.height); });
    svg.addEventListener('mouseleave', function () { spot(-1); untip(); });
  }

  /* ---------- PILLARS ---------- */
  function initBlueprint() {
    var tabs = $('[data-bp-tabs]'), panel = $('[data-bp-panel]'); if (!tabs || !panel) return;
    tabs.innerHTML = PILLARS.map(function (p) { return '<button type="button" class="bp-tab" role="tab" data-p="' + p.id + '" aria-selected="false" aria-controls="bpPanel"><span class="c">' + p.code + '</span><b>' + esc(p.name) + '</b><span class="s">' + p.score + '</span></button>'; }).join('');
    function sel(id, scroll) {
      var p = PILLARS.filter(function (x) { return x.id === id; })[0]; if (!p) return;
      $$('.bp-tab', tabs).forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-p') === id)); });
      var len = 2 * Math.PI * 70 * 0.75, off = len * (1 - p.score / 100);
      panel.innerHTML = '<div><div class="eyebrow" style="margin:0">' + p.code + ' · ' + esc(p.cadence) + '</div><h3>' + esc(p.name) + '</h3><p class="lead">' + esc(p.desc) + '</p><ul class="bp-list">' + p.rules.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></div>' +
        '<div><svg class="gauge" viewBox="0 0 180 170" role="img" aria-label="Demo pillar score ' + p.score + '"><circle cx="90" cy="90" r="70" class="bgarc" stroke-dasharray="' + len + ' 999" transform="rotate(135 90 90)"/><circle cx="90" cy="90" r="70" class="fgarc" stroke-dasharray="' + len + ' 999" stroke-dashoffset="' + len + '" transform="rotate(135 90 90)"/><text x="90" y="92" text-anchor="middle" font-size="34">' + p.score + '</text><text x="90" y="114" text-anchor="middle" font-size="9" fill="var(--dim)" letter-spacing="1.5">DEMO SCORE</text></svg><dl class="pd-metrics">' + p.metrics.map(function (m) { return '<div><dt>' + esc(m[0]) + '</dt><dd>' + esc(m[1]) + '</dd></div>'; }).join('') + '</dl></div>';
      var fg = $('.fgarc', panel); requestAnimationFrame(function () { setTimeout(function () { fg.setAttribute('stroke-dashoffset', off); }, 30); });
      if (scroll) { closeK(); $('#blueprint').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }
    tabs.addEventListener('click', function (e) { var b = e.target.closest('.bp-tab'); if (b) sel(b.getAttribute('data-p')); });
    tabs.addEventListener('keydown', function (e) { var bs = $$('.bp-tab', tabs); var i = bs.indexOf(d.activeElement); if (i < 0) return; if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); bs[(i + 1) % bs.length].click(); } if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); bs[(i + bs.length - 1) % bs.length].focus(); bs[(i + bs.length - 1) % bs.length].click(); } });
    window.ajwBlueprint = sel;
    var h = (location.hash || '').slice(1); sel(PILLARS.some(function (p) { return p.id === h; }) ? h : 'wd');
    if (PILLARS.some(function (p) { return p.id === h; })) setTimeout(function () { $('#blueprint').scrollIntoView(); }, 50);
  }
  function initGate() {
    var host = $('[data-sim]'); if (!host) return;
    var ACTS = [
      { id: 'note', t: 'Log an internal note', tier: 'T0' },
      { id: 'hold', t: 'Place a calendar hold', tier: 'T1' },
      { id: 'email', t: 'Send a partner email', tier: 'T2' },
      { id: 'wire', t: 'Move capital (transfer)', tier: 'T2' },
      { id: 'sign', t: 'Sign an agreement', tier: 'T2' },
      { id: 'acct', t: 'Open a new account', tier: 'T2' }
    ];
    var acts = $('[data-sim-actions]'), stages = $$('.stage', host), log = $('[data-sim-log]'), bA = $('[data-sim-approve]'), bD = $('[data-sim-deny]'), bR = $('[data-sim-run]');
    acts.innerHTML = ACTS.map(function (a) { return '<button type="button" class="sim-act" data-a="' + a.id + '" aria-pressed="false"><span>' + esc(a.t) + '</span><span class="tier ' + a.tier.toLowerCase() + '">' + a.tier + '</span></button>'; }).join('');
    var cur = ACTS[2], timers = [], waiting = false;
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function ts() { return (fmt ? fmt.format(new Date()) : '').replace(/^24/, '00'); }
    function line(cls, msg) { log.insertAdjacentHTML('beforeend', '<div><span class="ts">' + ts() + '</span>  <span class="' + cls + '">' + esc(msg) + '</span></div>'); log.scrollTop = log.scrollHeight; }
    function setStage(i, cls, txt) { var s = stages[i]; s.className = 'stage ' + (cls || ''); $('.st', s).textContent = txt; }
    function reset() { clear(); waiting = false; stages.forEach(function (_, i) { setStage(i, '', 'idle'); }); bA.disabled = true; bD.disabled = true; }
    function pick(id) { cur = ACTS.filter(function (a) { return a.id === id; })[0]; $$('.sim-act', acts).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-a') === id)); }); reset(); log.innerHTML = ''; line('', '› selected: ' + cur.t + ' [' + cur.tier + ']'); line('', '  press “Run simulation” to route it through the OS'); }
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
    function run() {
      reset(); log.innerHTML = ''; var step = 420;
      line('', '› intent received: ' + cur.t);
      setStage(0, 'run', 'drafting…');
      at(step, function () { setStage(0, 'ok', 'draft staged'); setStage(1, 'run', 'checking…'); line('', '  policy check · lane isolation, batch caps, address source'); });
      at(step * 2, function () { setStage(1, 'ok', 'policy pass'); setStage(2, 'run', 'classifying…'); line('', '  classified as ' + cur.tier); });
      at(step * 3, function () {
        if (cur.tier === 'T0') { setStage(2, 'ok', 'T0 · autonomous'); setStage(3, 'ok', 'not required'); line('ok', '  T0 internal & reversible → no sign-off needed'); at(step, done); }
        else if (cur.tier === 'T1') { setStage(2, 'ok', 'T1 · notify'); setStage(3, 'ok', 'owner notified'); line('ok', '  T1 reversible → executes with owner notification + undo window'); at(step, done); }
        else { setStage(2, 'block', 'T2 · HARD GATE'); setStage(3, 'hold', 'awaiting AJ…'); line('warn', '  T2 external / irreversible → BLOCKED until explicit human sign-off'); line('warn', '  nothing leaves the system. awaiting approval…'); waiting = true; bA.disabled = false; bD.disabled = false; }
      });
    }
    function done() { setStage(4, 'ok', 'executed'); line('ok', '✓ executed · proof-of-run entry written'); waiting = false; bA.disabled = true; bD.disabled = true; }
    bR.addEventListener('click', run);
    bA.addEventListener('click', function () { if (!waiting) return; setStage(2, 'ok', 'T2 · signed-off'); setStage(3, 'ok', 'approved by AJ'); line('ok', '  ✓ explicit approval captured (simulated)'); bA.disabled = true; bD.disabled = true; at(450, done); });
    bD.addEventListener('click', function () { if (!waiting) return; waiting = false; setStage(3, 'block', 'denied'); setStage(4, 'block', 'cancelled'); line('err', '✕ denied · action discarded, nothing was sent'); bA.disabled = true; bD.disabled = true; });
    acts.addEventListener('click', function (e) { var b = e.target.closest('.sim-act'); if (b) pick(b.getAttribute('data-a')); });
    pick('email');
  }

  /* ---------- VENTURES ---------- */
  function initVentures() {
    var dn = $('[data-donut]'), lg = $('[data-alloc-legend]'); if (!dn || !lg) return;
    var A = [['Core operating', 40, 'var(--accent)'], ['Growth bets', 25, '#7DA6FF'], ['Reserve', 20, '#6FD4B0'], ['Opportunistic', 15, '#8A93A6']];
    var C = 110, R = 92, r = 64, a0 = -Math.PI / 2, paths = [];
    A.forEach(function (x) { var a1 = a0 + x[1] / 100 * 2 * Math.PI, g = 0.02; var s = a0 + g, e = a1 - g; var big = e - s > Math.PI ? 1 : 0;
      var dd = 'M' + (C + R * Math.cos(s)) + ' ' + (C + R * Math.sin(s)) + ' A' + R + ' ' + R + ' 0 ' + big + ' 1 ' + (C + R * Math.cos(e)) + ' ' + (C + R * Math.sin(e)) + ' L' + (C + r * Math.cos(e)) + ' ' + (C + r * Math.sin(e)) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + (C + r * Math.cos(s)) + ' ' + (C + r * Math.sin(s)) + ' Z';
      var p = sv('path', { d: dd, fill: x[2] }); dn.appendChild(p); paths.push(p); a0 = a1; });
    var ct = sv('text', { x: C, y: C - 2, 'text-anchor': 'middle', 'font-size': '26', fill: 'var(--text)', 'font-family': 'var(--mono)' }); ct.textContent = '100%'; dn.appendChild(ct);
    var cl = sv('text', { x: C, y: C + 18, 'text-anchor': 'middle', 'font-size': '9', fill: 'var(--dim)', 'font-family': 'var(--mono)', 'letter-spacing': '1.5' }); cl.textContent = 'ILLUSTRATIVE'; dn.appendChild(cl);
    lg.innerHTML = A.map(function (x, i) { return '<button type="button" data-i="' + i + '"><i style="background:' + x[2] + '"></i><span>' + x[0] + '</span><span class="mono">' + x[1] + '%</span></button>'; }).join('');
    function on(i) { dn.classList.toggle('dim', i >= 0); paths.forEach(function (p, j) { p.classList.toggle('on', i === j); p.style.transform = i === j ? 'scale(1.04)' : ''; }); $$('button', lg).forEach(function (b, j) { b.classList.toggle('on', i === j); }); ct.textContent = i >= 0 ? A[i][1] + '%' : '100%'; cl.textContent = i >= 0 ? A[i][0].toUpperCase() : 'ILLUSTRATIVE'; }
    lg.addEventListener('mouseover', function (e) { var b = e.target.closest('button'); if (b) on(+b.getAttribute('data-i')); });
    lg.addEventListener('focusin', function (e) { var b = e.target.closest('button'); if (b) on(+b.getAttribute('data-i')); });
    lg.addEventListener('mouseleave', function () { on(-1); });
    paths.forEach(function (p, i) { p.addEventListener('mouseenter', function () { on(i); }); p.addEventListener('mouseleave', function () { on(-1); }); });
  }

  /* ---------- OPS ---------- */
  function initOps() {
    var board = $('[data-board]'); if (!board) return;
    var SEED = [
      { id: 1, t: 'Confirm vendor delivery window', p: 'P1', o: 'Operator A', s: 'todo', due: 'Today' },
      { id: 2, t: 'Reconcile weekly KPI rollup', p: 'P1', o: 'Operator B', s: 'doing', due: 'Today' },
      { id: 3, t: 'Prep agenda for partner sync', p: 'P2', o: 'Operator A', s: 'todo', due: 'Thu' },
      { id: 4, t: 'Update onboarding checklist v3', p: 'P3', o: 'Operator C', s: 'todo', due: 'Fri' },
      { id: 5, t: 'Collect quotes for site maintenance', p: 'P2', o: 'Operator B', s: 'doing', due: 'Wed' },
      { id: 6, t: 'File signed vendor forms to archive', p: 'P3', o: 'Operator C', s: 'done', due: 'Mon' },
      { id: 7, t: 'Close out last week\u2019s open loops', p: 'P2', o: 'Operator A', s: 'done', due: 'Mon' },
      { id: 8, t: 'Draft monthly operating memo', p: 'P1', o: 'Operator B', s: 'todo', due: 'Fri' }
    ];
    var state; try { state = JSON.parse(store('ajw-ops') || 'null'); } catch (e) { state = null; }
    if (!Array.isArray(state) || state.length !== SEED.length) state = JSON.parse(JSON.stringify(SEED));
    var view = store('ajw-ops-view') || 'kanban', prio = 'all', focus = false;
    var NEXT = { todo: 'doing', doing: 'done', done: 'todo' }, PREV = { doing: 'todo', done: 'doing', todo: 'todo' }, LBL = { todo: 'Start', doing: 'Complete', done: 'Reopen' };
    var COLS = [['todo', 'To-Do'], ['doing', 'In Progress'], ['done', 'Done']];
    function save() { store('ajw-ops', JSON.stringify(state)); }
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
      var fb = $('[data-focus]'); if (fb) fb.setAttribute('aria-pressed', String(focus || isLE()));
    }
    board.addEventListener('click', function (e) {
      var f = e.target.closest('[data-fwd]'), b = e.target.closest('[data-back]'); var id = f ? +f.getAttribute('data-fwd') : b ? +b.getAttribute('data-back') : 0; if (!id) return;
      var t = state.filter(function (x) { return x.id === id; })[0]; t.s = f ? NEXT[t.s] : PREV[t.s]; save(); render();
      if (t.s === 'done') toast('DONE', t.t);
    });
    $$('[data-view]').forEach(function (b) { b.addEventListener('click', function () { view = b.getAttribute('data-view'); store('ajw-ops-view', view); render(); }); });
    $$('[data-prio]').forEach(function (b) { b.addEventListener('click', function () { prio = b.getAttribute('data-prio'); render(); }); });
    var fb = $('[data-focus]'); if (fb) fb.addEventListener('click', function () { if (isLE()) { setMode(false); focus = false; } else focus = !focus; render(); });
    function reset() { state = JSON.parse(JSON.stringify(SEED)); prio = 'all'; focus = false; save(); render(); toast('RESET', 'Sample board restored'); }
    var rb = $('[data-reset]'); if (rb) rb.addEventListener('click', reset);
    window.ajwResetBoard = reset;
    d.addEventListener('ajw:mode', render);
    render();
  }

  /* ---------- ACCESS ---------- */
  function initAccess() {
    var b = $('[data-passkey]'), st = $('[data-lock-status]'); if (!b || !st) return;
    b.addEventListener('click', function () {
      st.textContent = 'checking device enrollment…'; b.disabled = true;
      setTimeout(function () { st.innerHTML = '<span style="color:var(--warn)">No enrolled device found.</span> Access is provisioned privately — this public shell never handles credentials.'; b.disabled = false; }, 900);
    });
  }

  if (route === 'home') { initRadar(); initStreak(); }
  if (route === 'pillars') { initBlueprint(); initGate(); }
  if (route === 'ventures') initVentures();
  if (route === 'ops') initOps();
  if (route === 'access') initAccess();
  if (location.hash === '#cmdk') openK();
})();
