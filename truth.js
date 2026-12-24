/* AJ World · truth & action layer (staging, Dec 24 2026)
   - HTTP "Not Secure" banner, feed loading / error / stale banners
   - DEMO / ILLUSTRATIVE fences on every sample section (collapsed in Live Mode where a real panel exists)
   - Action-first Home (Live Mode): Today queue (next step · owner · due · status), wellness, decisions, blocked
   - Real Low-Energy Mode on the queue (1–2 feasible moves, deferrals shown without guilt)
   - Per-lane daily panels from the sanitized feed; honest copy about simulator / privacy mask / shared connectors
   - Roving keyboard focus for tablists
   Reads window.AJW_LIVE (set by app.js). Writes nothing outside this browser. */
(function () {
  'use strict';
  var d = document, root = d.documentElement, body = d.body, route = body.getAttribute('data-route');
  var T = window.AJWT; if (!T) return;
  var esc = T.esc, pv = T.pv;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function el(tag, attrs, html) { var n = d.createElement(tag); for (var k in (attrs || {})) n.setAttribute(k, attrs[k]); if (html != null) n.innerHTML = html; return n; }
  var LOCALHOST = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  function mode() { return T.mode(); }
  function L() { return window.AJW_LIVE || { status: 'off' }; }
  function main() { return $('#main'); }

  /* ---------- 1. HTTP banner ---------- */
  (function httpBanner() {
    var force = LOCALHOST && /[?&]ajwTestHttp=1\b/.test(location.search);
    if (!((location.protocol === 'http:' && !LOCALHOST) || force)) return;
    var b = el('div', { class: 'sec-banner', role: 'alert', 'data-http-banner': '' },
      '<span class="pv pv-blocked mono"><span class="pv-ic" aria-hidden="true">⚠</span>NOT SECURE · HTTP</span><span>This page is served without HTTPS. Don’t type passwords, reused PINs or other sensitive details here until HTTPS is active.</span>');
    var hud = $('.hud'); if (hud && hud.parentNode) hud.insertAdjacentElement('afterend', b); else body.insertBefore(b, body.firstChild);
  })();

  /* ---------- 2. feed banner ---------- */
  function feedBanner() {
    $$('[data-feed-banner]').forEach(function (n) { n.remove(); });
    var s = L(), m = main(); if (!m || mode() !== 'live' || s.status === 'off' || s.status === 'ok') return;
    var h = '';
    if (s.status === 'loading') h = '<div class="feed-banner fb-loading" role="status" data-feed-banner>' + pv('pending', 'LOADING') + '<span>Loading the live AJOS feed…</span></div>';
    else if (s.status === 'err') h = '<div class="feed-banner fb-err" role="alert" data-feed-banner>' + pv('blocked', 'FEED ERROR') + '<span>Live feed failed to load (' + esc(s.err || 'unknown error') + '). Nothing from AJOS is shown instead of guessing.</span><button type="button" class="btn btn-sm btn-primary" data-live-retry>Retry</button></div>';
    else if (s.status === 'stale' && s.data) h = '<div class="feed-banner fb-stale" role="status" data-feed-banner>' + pv('stale', 'STALE · ' + T.fmtAge(T.feedAgeH(s.data)) + ' old') + '<span>Last sync ' + esc(s.data.updated_at_label || 'unknown') + '. Numbers may be out of date until the next sync runs.</span></div>';
    m.insertAdjacentHTML('afterbegin', h);
  }
  d.addEventListener('click', function (e) { if (e.target.closest('[data-live-retry]') && !e.target.closest('[data-live-panel]')) T.retry(); });

  /* ---------- 3. demo fences ---------- */
  var FENCES = {
    home: [{ sel: '.home-bento .b-leverage', also: '.home-bento .b-streak', label: 'Sample moves and streak', collapse: true }],
    warehouse: [{ sel: 'main > section.section:not(.wh-compose-sec):not(.wk-page)', label: 'Illustrative Kanban board', collapse: true, extra: 'Moves here stay in this browser.', liveExtra: 'Real tickets are in the live board panel above.' }],
    'chaos-capital': [{ sel: '#pipeline', label: 'Anonymized pipeline + allocation chart', collapse: true, extra: 'The allocation percentages are illustrative, not AJ’s real portfolio allocation.' }],
    legal: [{ sel: '#matters', label: 'Sample matter checklist', collapse: true }, { sel: '#gate', label: 'Teaching demo — Approval Gate Simulator (Demo Only)', collapse: true, sim: true, extra: 'This simulator does not send, sign, transfer or block anything. Real approvals are a rule AJ’s bots follow, not something this site enforces.' }],
    network: [{ sel: '#queue', label: 'Example follow-ups and intros', collapse: true, extra: 'Requires AJ review before sending — nothing on this page sends a message.' }],
    social: [{ sel: '.lane-content', label: 'Sample social lane', collapse: false }]
  };
  function fences() {
    var list = FENCES[route] || [], live = mode() === 'live';
    list.forEach(function (f, i) {
      var sec = $(f.sel); if (!sec) return;
      var extraNodes = f.also ? $$(f.also) : [];
      var id = 'demo-' + route + '-' + i;
      sec.id = sec.id || id; sec.setAttribute('data-demo-section', '');
      var fence = $('[data-fence="' + id + '"]');
      if (!fence) {
        fence = el('div', { class: 'demo-fence' + (f.sim ? ' sim' : ''), 'data-fence': id });
        sec.insertAdjacentElement('beforebegin', fence);
        $$('.demo-tag', sec).concat(extraNodes.reduce(function (a, n) { return a.concat($$('.demo-tag', n)); }, [])).forEach(function (t) {
          if (t.hasAttribute('data-pv-done')) return; t.setAttribute('data-pv-done', '');
          t.innerHTML = '<span aria-hidden="true">◇ </span>' + (f.sim ? 'SIMULATOR (DEMO ONLY) · ' : 'DEMO · ') + t.innerHTML;
          t.classList.add('pv-demo-tag');
        });
      }
      var key = 'ajw-fence-' + id, open;
      try { open = sessionStorage.getItem(key); } catch (e) { open = null; }
      var collapsed = live && f.collapse && open !== '1';
      fence.innerHTML = pv('demo', f.sim ? 'SIMULATOR (DEMO ONLY)' : 'DEMO / ILLUSTRATIVE') + '<span class="df-txt"><b>' + esc(f.label) + '</b> — sample data, not AJ’s real records.' + (f.extra ? ' ' + esc(f.extra) : '') + (live && f.liveExtra ? ' ' + esc(f.liveExtra) : '') + '</span>' +
        (live && f.collapse ? '<button type="button" class="btn btn-sm" data-fence-toggle="' + id + '" aria-expanded="' + !collapsed + '" aria-controls="' + esc(sec.id) + '">' + (collapsed ? 'Show illustrative preview' : 'Hide illustrative preview') + '</button>' : '');
      [sec].concat(extraNodes).forEach(function (n) { n.hidden = collapsed; n.classList.toggle('is-demo', true); });
    });
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-fence-toggle]'); if (!b) return;
    var id = b.getAttribute('data-fence-toggle'), open = b.getAttribute('aria-expanded') !== 'true';
    try { sessionStorage.setItem('ajw-fence-' + id, open ? '1' : '0'); } catch (x) {}
    fences(); var nb = $('[data-fence-toggle="' + id + '"]'); if (nb) nb.focus();
  });

  /* ---------- helpers ---------- */
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function todayET() { try { return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); } }
  function dUTC(s) { var p = s.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])); }
  function fmtDue(iso) {
    if (!iso) return 'Today · no date set';
    var x = dUTC(iso), n = Math.round((x - dUTC(todayET())) / 864e5);
    var rel = n === 0 ? 'today' : n === 1 ? 'tomorrow' : n < 0 ? Math.abs(n) + 'd overdue' : 'in ' + n + 'd';
    return WD[x.getUTCDay()] + ', ' + MON[x.getUTCMonth()] + ' ' + x.getUTCDate() + ' · ' + rel;
  }
  function statusPill(s) {
    var m = { open: ['◯', 'Open'], overdue: ['⚠', 'Overdue'], done: ['✓', 'Done'], awaiting: ['◔', 'Awaiting AJ'], blocked: ['⊘', 'Blocked'], needsAuth: ['⊘', 'Needs sign-in'], pending: ['…', 'Pending'] }[s] || ['•', s];
    return '<span class="st-txt st-' + esc(s) + '"><span aria-hidden="true">' + m[0] + ' </span>' + esc(m[1]) + '</span>';
  }
  function meta(rows) { return '<dl class="q-meta">' + rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function cardH(ix, title, badge, inner, extraCls) { return '<article class="card t-card ' + (extraCls || '') + '"><div class="card-head"><div class="card-title"><span class="ix">' + ix + '</span>' + title + '</div>' + badge + '</div>' + inner + '</article>'; }
  function feedBadge() { var s = L(); return s.status === 'loading' ? pv('pending', 'LOADING') : s.status === 'err' ? pv('blocked', 'FEED ERROR') : s.data ? T.liveBadge(s.data) : pv('unverified', 'NOT LOADED'); }
  function srcLine(D, id) { var f = (D.feeds || []).filter(function (x) { return x.id === id; })[0]; return f ? '<p class="src-line mono">SOURCE · ' + esc(f.label) + ' · ' + esc(f.method) + (f.source_modified_label ? ' · source updated ' + esc(f.source_modified_label) : '') + '</p>' : ''; }

  /* ---------- 4. action-first home ---------- */
  var DEC_STEP = { chaos_capital: 'Say yes/no on the pending Wave 5 rooms in Grok Bot chat', network: 'Tag contacts A/B/C (start with 10)', wellness: 'Set sleep hours + hydration target', legal: 'Pick personal counsel (queue item 1)', warehouse: 'Review the portal; approve or hold the intro message' };
  function hkHome() { var hk = $('#wellnessKpis'), hero = $('.hero-home'); if (hk && hero && hk.parentNode !== hero) hero.appendChild(hk); }
  function renderToday() {
    hkHome();
    $$('[data-truth-today]').forEach(function (n) { n.remove(); });
    root.classList.remove('ajw-today');
    if (route !== 'home') return;
    if (mode() !== 'live') { hkHome(); return; }
    var s = L(), D = s.data, le = T.isLE(), m = main(); if (!m) return;
    var t = todayET(), x = dUTC(t);
    var sec = el('section', { class: 'wrap today-sec', 'data-truth-today': '', 'aria-labelledby': 'todayTitle' });
    var head = '<div class="today-head"><div><p class="eyebrow mono">AJ · ACTION FIRST</p><h1 id="todayTitle">Today · ' + WD[x.getUTCDay()] + ', ' + MON[x.getUTCMonth()] + ' ' + x.getUTCDate() + '</h1></div><div class="today-acts">' + feedBadge() +
      '<button type="button" class="btn btn-sm le-btn" data-mode-toggle-t aria-pressed="' + le + '">' + (le ? '◐ Low-Energy on · show full queue' : '◑ Low-Energy Mode') + '</button></div></div>';
    if (!D) {
      sec.innerHTML = head + '<div class="today-grid"><article class="card t-card" ' + (s.status === 'loading' ? 'aria-busy="true"' : 'role="alert"') + '><p class="live-note">' + (s.status === 'loading' ? 'Loading today’s queue…' : 'Today’s queue is unavailable because the live feed failed to load. Nothing is guessed.') + '</p>' + (s.status === 'err' ? '<button type="button" class="btn btn-sm btn-primary" data-live-retry>Retry live feed</button>' : '<div class="skel-row"></div><div class="skel-row short"></div>') + '</article></div>';
      m.insertBefore(sec, m.firstChild); root.classList.add('ajw-today'); return;
    }
    var Q = D.today_queue || [], keep = (D.low_energy && D.low_energy.keep_ranks) || Q.slice(0, 2).map(function (q) { return q.rank; });
    var shown = le ? Q.filter(function (q) { return keep.indexOf(q.rank) >= 0; }).slice(0, 2) : Q, deferred = le ? Q.filter(function (q) { return shown.indexOf(q) < 0; }) : [];
    var qHTML = Q.length ? '<ol class="q-list" data-today-queue aria-label="' + (le ? 'Low-Energy queue, ' + shown.length + ' moves' : 'Today queue, ' + Q.length + ' items') + '">' + shown.map(function (q, i) {
      return '<li class="q-item" data-q-rank="' + q.rank + '"><span class="q-rank mono" aria-hidden="true">0' + (i + 1) + '</span><div><div class="t">' + esc(q.title) + (q.priority ? ' <span class="tier">' + esc(q.priority) + '</span>' : '') + '</div>' +
        meta([['Next step', esc(q.next_step)], ['Owner', esc(q.owner)], ['Due', esc(fmtDue(q.due))], ['Status', statusPill(q.status)]]) + '</div></li>';
    }).join('') + '</ol>' : '<p class="live-note">No items in the To Do Today bucket.</p>';
    if (le) qHTML += '<p class="le-note-t"><b>Low-Energy Mode:</b> ' + shown.length + ' of ' + Q.length + ' moves. ' + (deferred.length ? 'Deferred without guilt: ' + deferred.map(function (q) { return esc(q.title); }).join(' · ') + '.' : '') + '</p>';
    var decs = (D.open_decisions || []);
    var dHTML = '<ul class="q-list compact">' + decs.map(function (x) { return '<li class="q-item"><div><div class="t">' + esc(x.title) + ' <span class="tier ' + esc(String(x.gate).toLowerCase()) + '">' + esc(x.gate) + '</span></div>' + meta([['Next step', esc(DEC_STEP[x.lane] || 'Decide in Grok Bot chat')], ['Owner', 'AJ'], ['Due', 'Unset'], ['Status', statusPill('awaiting')]]) + '</div></li>'; }).join('') + '</ul>';
    var B = D.blocked || [];
    var bHTML = '<ul class="q-list compact">' + B.map(function (b) { return '<li class="q-item"><div><div class="t">' + pv(b.status === 'pending' ? 'stale' : 'blocked', b.status === 'needsAuth' ? 'NEEDS SIGN-IN' : String(b.status).toUpperCase()) + ' ' + esc(b.name) + '</div>' + meta([['Needs', esc(b.needs)], ['Next step', esc(b.next_step)], ['Owner', esc(b.owner)]]) + '</div></li>'; }).join('') + '</ul>' + (B.some(function (b) { return b.observed_label; }) ? '<p class="src-line mono">CONNECTIONS OBSERVED ' + esc(B.filter(function (b) { return b.observed_label; })[0].observed_label) + ' (read-only status check)</p>' : '');
    sec.innerHTML = head + '<div class="today-grid">' +
      cardH('01', le ? 'Low-Energy queue' : 'Prioritized Today queue', T.liveBadge(D), qHTML + srcLine(D, 'todo_today') + '<p class="src-line mono">TITLES ARE SANITIZED CATEGORY LABELS · FULL ITEMS STAY IN PRIVATE AJOS</p>', 'q-card') +
      '<div class="t-slot" data-hk-slot></div>' +
      (le ? '' : cardH('03', 'Decisions awaiting AJ', T.liveBadge(D), dHTML)) +
      (le ? '' : cardH('04', 'Blocked routines & connections', pv('blocked', B.length + ' BLOCKED / PENDING'), bHTML)) +
      '</div>' + (le ? '<p class="le-note-t">Decisions (' + decs.length + ') and blocked items (' + B.length + ') are hidden in Low-Energy Mode.</p>' : '');
    m.insertBefore(sec, m.firstChild);
    var hk = $('#wellnessKpis'), slot = $('[data-hk-slot]', sec); if (hk && slot) slot.appendChild(hk);
    var hkt = $('[data-hk-tag]'); if (hkt) { hkt.className = 'pv pv-live mono'; hkt.innerHTML = '<span class="pv-ic" aria-hidden="true">●</span>LIVE · AJOS LOG · taps = LOCAL PREVIEW'; }
    root.classList.add('ajw-today');
  }
  d.addEventListener('click', function (e) { if (e.target.closest('[data-mode-toggle-t]')) { T.setMode(!T.isLE()); var b = $('[data-mode-toggle-t]'); if (b) b.focus(); } });

  /* ---------- 5. lane panels ---------- */
  function lanePanel() {
    $$('[data-truth-lane]').forEach(function (n) { n.remove(); });
    var live = mode() === 'live', s = L(), D = s.data, h = '';
    if (route === 'social') {
      h = cardH('MASK', 'What the privacy mask does — and doesn’t', pv('local', 'PRESENTATION MASK ONLY'),
        '<p class="mask-claim"><b>Presentation mask only (screen-sharing blur) — does not enforce authentication or connector isolation; lane separation across bots is instruction-only.</b></p><ul class="truth-list"><li><b>Hides:</b> the text and cards of this lane on your screen (blur + overlay) in this browser, for screen-sharing.</li><li><b>Does not:</b> change any data access, connector permission or what any of AJ’s bots can read.</li><li><b>Lane separation:</b> member connectors are shared across AJ’s bots, so keeping social data out of business, legal and Warehouse work is an instruction the bots follow — presentation isolation, not enforced access isolation.</li></ul>');
    }
    if (live && D) {
      var Lx = D.lanes || {};
      if (route === 'warehouse' && Lx.warehouse) {
        var w = Lx.warehouse, sc = w.sheet_check, link = ((D.drive_links || {}).warehouse || [])[0];
        h += cardH('BOARD', 'Live board · shared Warehouse Sheet', T.liveBadge(D),
          '<div class="tbl-wrap"><table class="live-table t-table"><caption class="sr-only">Warehouse tickets</caption><thead><tr><th scope="col">Ticket</th><th scope="col">Status</th><th scope="col">Owner</th><th scope="col">Priority</th><th scope="col">Due</th></tr></thead><tbody>' +
          (w.tickets || []).map(function (t) { return '<tr><td class="mono">' + esc(t.id) + '</td><td>' + statusPill(t.status === 'To-Do' ? 'open' : t.status === 'Done' ? 'done' : 'pending').replace('Open', 'To-Do').replace('Pending', esc(t.status)) + '</td><td>' + esc(t.owner || w.owner_label || '—') + '</td><td>' + esc(t.priority || 'Unset') + '</td><td>' + esc(t.due || 'Unset') + '</td></tr>'; }).join('') + '</tbody></table></div>' +
          '<p class="recon">' + (sc ? (sc.matches_feed && sc.ids_match ? pv('live', 'RECONCILED') : pv('stale', 'MISMATCH')) + ' Sheet check (read-only) ' + esc(sc.observed_label) + ': ' + sc.rows + ' rows · ' + sc.todo + ' To-Do · IDs ' + (sc.ids_match ? 'match' : 'do not match') + ' the feed.' : pv('unverified', 'SHEET NOT CHECKED') + ' The shared Sheet has not been cross-checked in this feed.') + '</p>' +
          '<p class="live-note"><b>Needs dates:</b> priority set on ' + (w.priority_set || 0) + ' of ' + w.tickets_total + ', due date on ' + (w.due_set || 0) + ' of ' + w.tickets_total + '. Next step: AJ sets priority + due for each ticket (owner: AJ). Status words: To-Do · In Progress · Done (the illustrative board uses the same words). Ticket titles stay private.</p>' +
          (link ? '<a class="btn btn-sm btn-primary" href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">Open live Sheet ↗ <span class="sr-only">(owner login, new tab)</span></a>' : '') + srcLine(D, 'warehouse_board'));
      }
      if (route === 'chaos-capital' && Lx.chaos_capital) {
        var c = Lx.chaos_capital, b1 = c.batch1 || {};
        h += cardH('ROOMS', 'Data-room completeness', T.liveBadge(D),
          '<dl class="q-meta wide"><div><dt>Active rooms</dt><dd>' + c.data_rooms_active + ' of ' + c.target_rooms + ' target</dd></div><div><dt>Task/status docs (Batch 1)</dt><dd>' + (b1.rooms_with_tasks_doc != null ? b1.rooms_with_tasks_doc : '—') + ' rooms</dd></div><div><dt>Rooms with open items</dt><dd>' + (b1.rooms_with_open_items != null ? b1.rooms_with_open_items : '—') + '</dd></div><div><dt>Rooms still to review</dt><dd>' + (b1.rooms_remaining != null ? b1.rooms_remaining : '—') + '</dd></div><div><dt>Rooms with ≥1 file</dt><dd>' + c.rooms_populated + ' / ' + c.data_rooms_active + '</dd></div><div><dt>Wave 5 pending</dt><dd>' + c.wave5_pending + ' (awaiting AJ)</dd></div></dl>' +
          '<p class="live-note"><b>Next step:</b> approve Batch 2 (next 10 rooms) in Grok Bot chat · <b>Owner:</b> AJ · <b>Status:</b> ' + statusPill('awaiting') + '. The allocation chart below is DEMO / ILLUSTRATIVE, not the real portfolio.</p>' + srcLine(D, 'room_matrix'));
      }
      if (route === 'legal' && Lx.legal) {
        var g = Lx.legal;
        var chk = [[g.evidence_files_archived > 0, 'Evidence archived privately', g.evidence_files_archived + ' files'], [/prepared/.test(g.counsel_brief || ''), 'Counsel handoff brief', 'prepared (private)'], [!!g.counsel_assigned, 'Personal counsel assigned', g.counsel_assigned ? 'assigned' : 'unassigned']];
        var done = chk.filter(function (x) { return x[0]; }).length;
        h += cardH('READY', 'Evidence readiness · from real records', T.liveBadge(D),
          '<ul class="truth-list chk">' + chk.map(function (x) { return '<li>' + (x[0] ? '<span class="st-txt st-done"><span aria-hidden="true">✓ </span>Done</span>' : '<span class="st-txt st-overdue"><span aria-hidden="true">✕ </span>Missing</span>') + ' ' + esc(x[1]) + ' — ' + esc(x[2]) + '</li>'; }).join('') + '</ul>' +
          '<p class="live-note"><b>Readiness:</b> ' + done + ' of ' + chk.length + ' evidence-backed steps. <b>Next step:</b> assign personal counsel · <b>Owner:</b> AJ · <b>Status:</b> ' + statusPill('awaiting') + '. The T0/T1/T2 widget below is a <b>Simulator (Demo Only)</b>.</p>');
      }
      if (route === 'network' && Lx.network) {
        var n = Lx.network;
        h += cardH('REGISTER', 'Real register counts', T.liveBadge(D),
          '<dl class="q-meta wide"><div><dt>Contacts indexed</dt><dd>' + n.contacts_indexed + '</dd></div><div><dt>Tiers unassigned</dt><dd>' + n.tiers_unassigned + '</dd></div><div><dt>Tier A / B / C</dt><dd>' + n.tiers.A + ' / ' + n.tiers.B + ' / ' + n.tiers.C + '</dd></div></dl>' +
          '<p class="review-stamp">' + pv('blocked', 'REQUIRES AJ REVIEW BEFORE SENDING') + ' Every outbound message is drafted for AJ’s review first; this site cannot send anything.</p>' +
          '<p class="live-note"><b>Next step:</b> tag 10 contacts A/B/C in Grok Bot chat · <b>Owner:</b> AJ. The follow-ups below are examples, not real contacts.</p>' + srcLine(D, 'network_register'));
      }
    }
    if (!h) return;
    var sec = el('section', { class: 'wrap truth-lane', 'data-truth-lane': '', 'aria-label': 'Daily workflow' }, '<div class="live-grid one">' + h + '</div>');
    /* action first: the real daily panel sits above the lane's hero */
    var ph = $('.page-hero');
    if (ph) ph.insertAdjacentElement('beforebegin', sec); else if (main()) main().insertBefore(sec, main().firstChild);
  }

  /* ---------- 6. keyboard: roving tablists ---------- */
  d.addEventListener('keydown', function (e) {
    var tab = e.target.closest && e.target.closest('[role="tab"]'); if (!tab) return;
    var list = tab.closest('[role="tablist"]'); if (!list) return;
    var tabs = $$('[role="tab"]', list), i = tabs.indexOf(tab), j = -1;
    if (e.key === 'ArrowRight') j = (i + 1) % tabs.length; else if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length; else if (e.key === 'Home') j = 0; else if (e.key === 'End') j = tabs.length - 1;
    if (j < 0) return; e.preventDefault(); tabs[j].click(); setTimeout(function () { var n = $('[data-wk-view="' + tabs[j].getAttribute('data-wk-view') + '"]') || tabs[j]; n.focus(); }, 0);
  });

  function all() { feedBanner(); fences(); renderToday(); lanePanel(); }
  d.addEventListener('ajw:live', function () { setTimeout(all, 0); });
  d.addEventListener('ajw:mode', function () { setTimeout(function () { renderToday(); }, 0); });
  all();
})();
