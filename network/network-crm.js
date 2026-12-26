/* AJ World · Network & Arbitrage CRM Directory (v5)
   Public data: /data/network-directory.json (sanitized AJOS register: anonymized IDs, no names/emails/phones).
   Private names: AJ imports the private register JSON/CSV into THIS browser only (localStorage). Nothing here sends or writes anywhere. */
(function () {
  'use strict';
  var d = document, KEY = 'ajw-network-crm-v1', V = '20261225v5';
  var $ = function (s, r) { return (r || d).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var TIERS = ['Core', 'Founder', 'Investor / LP', 'Operator', 'Advisory / Legal', 'Deal Source', 'Miami / Local'];
  var INDS = ['AI / Tech', 'Finance / Capital', 'Real Estate', 'Consumer / Brands', 'Legal / Advisory', 'Media / Culture', 'Operations', 'Other'];
  var DEALF = [['has', 'Has Deals Together'], ['active', 'Active Deal'], ['none', 'No Deals Yet']];
  var STS = ['Open', 'In Progress', 'Closed'];
  var CAD = ['Every 14 days', 'Every 30 days', 'Every 45 days', 'Every 90 days', 'Per tier · tier unassigned'];
  var WARM = { 5: 'Core', 4: 'Strategic', 3: 'Active', 2: 'Active', 1: 'Dormant' };
  var DAY = 864e5;

  /* ---------- state ---------- */
  var S = load();
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}'); return { ov: o.ov || {}, local: o.local || [], priv: o.priv || {} }; } catch (e) { return { ov: {}, local: [], priv: {} }; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Browser storage is full or blocked — changes will not persist.'); } }
  var BASE = [], LIVE_TOTAL = null, F = { q: '', tier: '*', ind: '*', deal: '*', st: '*' }, VIEW = 'cards', SORT = 'touch';
  try { var pv = JSON.parse(localStorage.getItem(KEY + '-ui') || '{}'); if (pv.view) VIEW = pv.view; if (pv.sort) SORT = pv.sort; } catch (e) {}
  function saveUI() { try { localStorage.setItem(KEY + '-ui', JSON.stringify({ view: VIEW, sort: SORT })); } catch (e) {} }

  function people() {
    var list = BASE.map(function (b) { var p = Object.assign({}, b, S.priv[b.id] || {}, S.ov[b.id] || {}); p.kind = S.priv[b.id] ? 'private' : 'register'; return p; });
    S.local.forEach(function (l) { list.push(Object.assign({}, l, S.ov[l.id] || {}, { kind: 'local' })); });
    return list;
  }
  function lastTouch(p) { return p.last_touch || p.last_source_date || null; }
  function daysAgo(iso) { if (!iso) return null; var t = Date.parse(iso + 'T12:00:00'); if (isNaN(t)) return null; return Math.max(0, Math.floor((Date.now() - t) / DAY)); }
  function due(p) { if (p.status === 'Closed') return false; var n = daysAgo(lastTouch(p)); return n === null || n >= 30; }
  function displayName(p) { return p.name || p.label || p.id; }
  function hasDeals(p) { return p.deal_state === 'has' || p.deal_state === 'active'; }
  function today() { var n = new Date(); return n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0') + '-' + String(n.getDate()).padStart(2, '0'); }

  /* ---------- toast + Ask AJ AI handoff ---------- */
  var toastEl;
  function toast(m) { if (!toastEl) { toastEl = d.createElement('div'); toastEl.className = 'nw-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); d.body.appendChild(toastEl); } toastEl.textContent = m; toastEl.classList.add('is-on'); clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200); }
  function handoff(text) {
    text = String(text).replace(/\s+/g, ' ').trim().slice(0, 400);
    var inp = $('[data-ask-input]'), f = $('[data-ask-form]');
    if (!inp || !f) { if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('Copied for Grok Bot.'); }, function () { toast('Copy blocked — select the text manually.'); }); return; }
    inp.value = text; if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true }));
    toast('Queued in Ask AJ AI as a draft for review — nothing is sent from this site.');
  }

  /* ---------- filtering ---------- */
  function hay(p) { return [displayName(p), p.org_role, p.label, p.industry, p.tier_group, p.lane, (p.deal_stages || []).join(' '), (p.deals || []).join(' '), p.city, p.notes, p.status, p.id].join(' ').toLowerCase(); }
  function filtered() {
    var q = F.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var out = people().filter(function (p) {
      if (F.tier !== '*' && !(p.tier_group === F.tier || (F.tier === 'Core' && p.warmth == 5) || (F.tier === 'Miami / Local' && /miami|local/i.test(p.city || '')))) return false;
      if (F.ind !== '*' && p.industry !== F.ind) return false;
      if (F.deal !== '*' && p.deal_state !== F.deal) return false;
      if (F.st !== '*' && p.status !== F.st) return false;
      if (q.length) { var h = hay(p); for (var i = 0; i < q.length; i++) if (h.indexOf(q[i]) < 0) return false; }
      return true;
    });
    var key = { touch: function (p) { var n = daysAgo(lastTouch(p)); return n === null ? 1e9 : n; }, warmth: function (p) { return -(p.warmth || 0); }, name: function (p) { return displayName(p).toLowerCase(); }, deals: function (p) { return -((p.deals_linked || 0) + (p.deal_state === 'has' ? .5 : 0)); } }[SORT];
    out.sort(function (a, b) { var x = key(a), y = key(b); return x < y ? -1 : x > y ? 1 : 0; });
    return out;
  }

  /* ---------- render ---------- */
  var root;
  function chipRow(name, label, opts, cur) {
    return '<div class="nw-facet" role="group" aria-label="' + esc(label) + '"><span class="nw-facet-l mono">' + esc(label) + '</span><div class="nw-chips">' +
      [['*', 'All']].concat(opts).map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<button type="button" class="nw-chip' + (cur === v ? ' is-on' : '') + '" aria-pressed="' + (cur === v) + '" data-f="' + name + '" data-v="' + esc(v) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>';
  }
  function shell() {
    root = d.createElement('section'); root.className = 'wrap nw'; root.id = 'network-directory'; root.setAttribute('aria-label', 'Network directory');
    root.innerHTML =
      '<div class="nw-head"><div><p class="eyebrow"><span class="pulse" aria-hidden="true"></span>Network &amp; Arbitrage CRM · Directory</p><h2 class="nw-title">Search the <span class="serif">network.</span></h2>' +
      '<p class="nw-sub">53 real contacts from AJ’s private register, shown here as anonymized IDs with real tier group, industry, deal stage and last source date. Names and contact details never ship to this public site — <b>Import</b> the private register to see names in this browser only.</p></div>' +
      '<div class="nw-actions"><button type="button" class="btn btn-primary btn-sm" data-nw-add>+ Add Person</button><button type="button" class="btn btn-ghost btn-sm" data-nw-import>Import CSV / JSON</button><button type="button" class="btn btn-ghost btn-sm" data-nw-export="json">Export JSON</button><button type="button" class="btn btn-ghost btn-sm" data-nw-export="csv">Export CSV</button><input type="file" accept=".json,.csv,application/json,text/csv" hidden data-nw-file></div></div>' +
      '<div class="nw-kpis" data-nw-kpis></div>' +
      '<div class="nw-bar"><label class="nw-search"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><span class="sr-only">Search network</span><input type="search" data-nw-q placeholder="Search name, role, industry, deals, city, notes…" autocomplete="off"></label>' +
      '<div class="nw-viewsort"><div class="nw-seg" role="group" aria-label="View"><button type="button" data-nw-view="cards">Directory Cards</button><button type="button" data-nw-view="table">Compact Table</button></div>' +
      '<label class="nw-sort mono"><span>Sort</span><select data-nw-sort><option value="touch">Last Touch</option><option value="warmth">Warmth</option><option value="name">Name</option><option value="deals">Deals Count</option></select></label></div></div>' +
      '<div class="nw-facets" data-nw-facets></div>' +
      '<div class="nw-meta mono" data-nw-meta></div><div data-nw-list></div>' +
      '<p class="nw-foot mono">Source: AJOS Network register · sanitized for public view · industry inferred from linked deal cards · tiers &amp; warmth unassigned until AJ sets them · status, notes and touches you log are saved in this browser only (LOCAL) · outreach is T1: AJ approves every message.</p>';
    var hero = $('.page-hero'); if (hero) hero.insertAdjacentElement('afterend', root); else ($('main') || d.body).appendChild(root);
    var q = $('[data-nw-q]', root); q.value = F.q;
    q.addEventListener('input', function () { F.q = q.value; renderList(); });
    $('[data-nw-sort]', root).value = SORT;
    $('[data-nw-sort]', root).addEventListener('change', function (e) { SORT = e.target.value; saveUI(); renderList(); });
    root.addEventListener('click', onClick); root.addEventListener('change', onChange);
    $('[data-nw-file]', root).addEventListener('change', onFile);
  }
  function renderFacets() {
    $('[data-nw-facets]', root).innerHTML = chipRow('tier', 'Tier / Relationship', TIERS, F.tier) + chipRow('ind', 'Industry', INDS, F.ind) + chipRow('deal', 'Deals Done', DEALF, F.deal) + chipRow('st', 'Status', STS, F.st);
    $$('[data-nw-view]', root).forEach(function (b) { var on = b.getAttribute('data-nw-view') === VIEW; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  }
  function renderKPIs() {
    var all = people(), localN = S.local.length;
    var tot = (LIVE_TOTAL != null ? LIVE_TOTAL : BASE.length) + localN;
    var act = all.filter(function (p) { return p.deal_state === 'active'; }).length, co = all.filter(function (p) { return p.deal_state === 'has'; }).length;
    var dueN = all.filter(due).length;
    var w = { Core: 0, Strategic: 0, Active: 0, Dormant: 0, Unrated: 0 }; all.forEach(function (p) { w[WARM[p.warmth] || 'Unrated']++; });
    var st = { Open: 0, 'In Progress': 0, Closed: 0 }; all.forEach(function (p) { st[p.status] = (st[p.status] || 0) + 1; });
    function seg(o, cls) { var t = 0, k; for (k in o) t += o[k]; return '<div class="nw-stack ' + cls + '">' + Object.keys(o).map(function (k, i) { return o[k] ? '<i class="s' + i + '" style="flex:' + o[k] + '" title="' + esc(k + ': ' + o[k]) + '"></i>' : ''; }).join('') + '</div>'; }
    $('[data-nw-kpis]', root).innerHTML =
      '<button type="button" class="nw-kpi nw-kpi-hero" data-kpi="all"><span class="nw-kl mono">Total tracked network</span><b class="nw-kv">' + tot + '</b><span class="nw-ks">' + (LIVE_TOTAL != null ? LIVE_TOTAL : BASE.length) + ' in live register' + (localN ? ' + ' + localN + ' local' : '') + '</span></button>' +
      '<button type="button" class="nw-kpi" data-kpi="deals"><span class="nw-kl mono">Active deals / co-investments</span><b class="nw-kv">' + act + '<small> / ' + co + '</small></b><span class="nw-ks">' + act + ' on a live deal · ' + co + ' already invested together</span></button>' +
      '<button type="button" class="nw-kpi' + (dueN ? ' is-warn' : '') + '" data-kpi="due"><span class="nw-kl mono">Follow-up due (30d+)</span><b class="nw-kv">' + dueN + '</b><span class="nw-ks">no touch in 30+ days or never logged</span></button>' +
      '<div class="nw-kpi"><span class="nw-kl mono">Warmth / tier</span>' + seg(w, 'warm') + '<span class="nw-legend mono"><span><i class="s0"></i>Core ' + w.Core + '</span><span><i class="s1"></i>Strategic ' + w.Strategic + '</span><span><i class="s2"></i>Active ' + w.Active + '</span><span><i class="s3"></i>Dormant ' + w.Dormant + '</span><span><i class="s4"></i>Unrated ' + w.Unrated + '</span></span></div>' +
      '<div class="nw-kpi"><span class="nw-kl mono">Open / In Progress / Closed</span><b class="nw-kv nw-kv-sm">' + st.Open + ' <small>/</small> ' + st['In Progress'] + ' <small>/</small> ' + st.Closed + '</b>' + seg(st, 'sts') + '</div>';
  }
  function badge(p) { return p.kind === 'local' ? '<span class="nw-badge nw-b-local mono">LOCAL ENTRY</span>' : p.kind === 'private' ? '<span class="nw-badge nw-b-priv mono">PRIVATE · THIS BROWSER</span>' : '<span class="nw-badge nw-b-reg mono">LIVE REGISTER</span>'; }
  function dealChips(p) {
    var c = (p.deals && p.deals.length ? p.deals.map(function (x) { return x.replace(/^\d+_/, '').replace(/[-_]/g, ' '); }) : []).concat(p.deal_stages || []);
    if (!c.length) return '<span class="nw-none">No deals yet</span>';
    return c.map(function (x) { return '<span class="nw-dchip">' + esc(x) + '</span>'; }).join('');
  }
  function warmBar(p) { var w = p.warmth || 0, h = ''; for (var i = 1; i <= 5; i++) h += '<button type="button" class="nw-w' + (i <= w ? ' on' : '') + '" data-warm="' + i + '" data-id="' + esc(p.id) + '" aria-label="Set warmth ' + i + ' of 5"></button>'; return '<span class="nw-warm" role="group" aria-label="Warmth ' + (w || 'unrated') + ' of 5">' + h + '</span><span class="nw-wl">' + (w ? esc(WARM[w]) : 'Unrated') + '</span>'; }
  function stSel(p) { return '<div class="nw-st" role="group" aria-label="Status">' + STS.map(function (s) { return '<button type="button" class="nw-stb st-' + s.replace(/\s/g, '').toLowerCase() + (p.status === s ? ' is-on' : '') + '" aria-pressed="' + (p.status === s) + '" data-status="' + s + '" data-id="' + esc(p.id) + '">' + s + '</button>'; }).join('') + '</div>'; }
  function touchTxt(p) { var lt = lastTouch(p), n = daysAgo(lt); return lt ? esc(lt) + ' · <b>' + (n === 0 ? 'today' : n + 'd ago') + '</b>' + (p.last_touch ? '' : ' <span class="nw-muted">(source date)</span>') : '<span class="nw-muted">Never logged</span>'; }
  function card(p) {
    var cid = esc(p.id);
    return '<article class="nw-card' + (due(p) ? ' is-due' : '') + '" data-pid="' + cid + '">' +
      '<header class="nw-ch"><div class="nw-av mono" aria-hidden="true">' + esc((displayName(p).replace(/^N-/, '').match(/[A-Za-z0-9]/g) || ['?']).slice(0, 2).join('').toUpperCase()) + '</div><div class="nw-who"><h3>' + esc(displayName(p)) + '</h3><p>' + esc(p.org_role || p.lane || '') + (p.city ? ' · ' + esc(p.city) : '') + '</p></div>' + badge(p) + '</header>' +
      '<div class="nw-pills"><span class="nw-pill nw-tier">' + esc(p.tier_group || 'Unassigned') + '</span><span class="nw-pill nw-ind">' + esc(p.industry || 'Other') + '</span>' + (due(p) ? '<span class="nw-pill nw-due">Follow-up due</span>' : '') + '</div>' +
      '<div class="nw-sec"><span class="nw-sl mono">Deals done together</span><div class="nw-dchips">' + dealChips(p) + '</div></div>' +
      '<dl class="nw-kgrid"><div><dt>Last touch</dt><dd>' + touchTxt(p) + '</dd></div><div><dt>Warmth</dt><dd>' + warmBar(p) + '</dd></div><div><dt>Cadence</dt><dd><select class="nw-cad" data-cad-id="' + cid + '" aria-label="Follow-up cadence">' + CAD.map(function (c) { return '<option' + (p.cadence === c ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></dd></div><div><dt>Intros given / received</dt><dd class="nw-intros"><button type="button" data-intro="given" data-id="' + cid + '" aria-label="Add intro given">+</button><b>' + (p.intros_given || 0) + ' / ' + (p.intros_received || 0) + '</b><button type="button" data-intro="received" data-id="' + cid + '" aria-label="Add intro received">+</button></dd></div></dl>' +
      '<div class="nw-sec"><span class="nw-sl mono">Status</span>' + stSel(p) + '</div>' +
      '<details class="nw-notes"' + (p.notes ? ' open' : '') + '><summary class="mono">Notes' + (p.touches && p.touches.length ? ' · ' + p.touches.length + ' touch' + (p.touches.length > 1 ? 'es' : '') + ' logged' : '') + '</summary><textarea rows="2" data-notes-id="' + cid + '" placeholder="Context, asks, nuances… (saved in this browser)">' + esc(p.notes || '') + '</textarea>' + (p.touches && p.touches.length ? '<ul class="nw-tlog">' + p.touches.slice(-3).reverse().map(function (t) { return '<li><span class="mono">' + esc(t.d) + '</span> ' + esc(t.t) + '</li>'; }).join('') + '</ul>' : '') + '</details>' +
      '<footer class="nw-cf"><button type="button" class="btn btn-sm btn-ghost" data-touch="' + cid + '">Log Touch</button><button type="button" class="btn btn-sm btn-primary" data-ask="' + cid + '">Send Follow-Up to Ask AJ AI</button>' + (p.kind === 'local' ? '<button type="button" class="nw-del" data-del="' + cid + '" aria-label="Remove local entry">Remove</button>' : '') + '</footer></article>';
  }
  function table(list) {
    return '<div class="nw-twrap"><table class="nw-table"><thead><tr><th>Name / Label</th><th>Tier</th><th>Industry</th><th>Deals</th><th>Last touch</th><th>Warmth</th><th>Status</th><th></th></tr></thead><tbody>' +
      list.map(function (p) { var cid = esc(p.id); return '<tr data-pid="' + cid + '" class="' + (due(p) ? 'is-due' : '') + '"><td><b>' + esc(displayName(p)) + '</b>' + badge(p) + '<br><span class="nw-muted">' + esc(p.org_role || p.lane || '') + '</span></td><td>' + esc(p.tier_group || '—') + '</td><td>' + esc(p.industry || '—') + '</td><td>' + esc((p.deal_stages || []).join(', ') || (hasDeals(p) ? 'Yes' : '—')) + '</td><td>' + touchTxt(p) + '</td><td>' + warmBar(p) + '</td><td>' + stSel(p) + '</td><td class="nw-tact"><button type="button" class="btn btn-sm btn-ghost" data-touch="' + cid + '">Log Touch</button><button type="button" class="btn btn-sm btn-ghost" data-ask="' + cid + '">Ask AJ AI</button></td></tr>'; }).join('') + '</tbody></table></div>';
  }
  function renderList() {
    var list = filtered(), box = $('[data-nw-list]', root);
    var active = ['tier', 'ind', 'deal', 'st'].filter(function (k) { return F[k] !== '*'; }).length + (F.q.trim() ? 1 : 0);
    $('[data-nw-meta]', root).innerHTML = '<span><b>' + list.length + '</b> of ' + people().length + ' shown</span>' + (active ? '<button type="button" class="nw-clear" data-nw-clear>Clear ' + active + ' filter' + (active > 1 ? 's' : '') + '</button>' : '');
    if (!list.length) { box.innerHTML = '<div class="nw-empty"><b>No one matches.</b><span>Clear a filter, or add this person with <button type="button" class="nw-linkbtn" data-nw-add>+ Add Person</button>.</span></div>'; return; }
    box.innerHTML = VIEW === 'table' ? table(list) : '<div class="nw-grid">' + list.map(card).join('') + '</div>';
  }
  function renderAll() { renderFacets(); renderKPIs(); renderList(); }

  /* ---------- mutations ---------- */
  function find(id) { return people().filter(function (p) { return p.id === id; })[0]; }
  function setOv(id, patch) {
    var loc = S.local.filter(function (l) { return l.id === id; })[0];
    if (loc) Object.assign(loc, patch); else S.ov[id] = Object.assign(S.ov[id] || {}, patch);
    save();
  }
  function onClick(e) {
    var t = e.target.closest('button'); if (!t) return;
    if (t.hasAttribute('data-f')) { F[t.getAttribute('data-f')] = t.getAttribute('data-v'); renderFacets(); renderList(); return; }
    if (t.hasAttribute('data-nw-clear')) { F = { q: '', tier: '*', ind: '*', deal: '*', st: '*' }; $('[data-nw-q]', root).value = ''; renderFacets(); renderList(); return; }
    if (t.hasAttribute('data-kpi')) { var k = t.getAttribute('data-kpi'); F = { q: '', tier: '*', ind: '*', deal: k === 'deals' ? 'active' : '*', st: '*' }; $('[data-nw-q]', root).value = ''; if (k === 'due') { SORT = 'touch'; $('[data-nw-sort]', root).value = 'touch'; } renderFacets(); renderList(); $('[data-nw-list]', root).scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (t.hasAttribute('data-nw-view')) { VIEW = t.getAttribute('data-nw-view'); saveUI(); renderFacets(); renderList(); return; }
    if (t.hasAttribute('data-status')) { var id = t.getAttribute('data-id'), s = t.getAttribute('data-status'); setOv(id, { status: s }); renderKPIs(); renderList(); toast(displayName(find(id)) + ' → ' + s + ' (saved in this browser)'); return; }
    if (t.hasAttribute('data-warm')) { var wid = t.getAttribute('data-id'), w = +t.getAttribute('data-warm'), cur = find(wid); setOv(wid, { warmth: cur && cur.warmth === w ? null : w }); renderKPIs(); renderList(); return; }
    if (t.hasAttribute('data-intro')) { var iid = t.getAttribute('data-id'), kk = 'intros_' + t.getAttribute('data-intro'), p0 = find(iid), pt = {}; pt[kk] = ((p0 && p0[kk]) || 0) + 1; setOv(iid, pt); renderList(); return; }
    if (t.hasAttribute('data-touch')) { var tid = t.getAttribute('data-touch'), p = find(tid), note = window.prompt('Log a touch with ' + displayName(p) + ' — what happened? (optional)', ''); if (note === null) return; var tl = (p.touches || []).slice(); tl.push({ d: today(), t: note || 'Touch logged' }); setOv(tid, { last_touch: today(), touches: tl.slice(-20), status: p.status === 'Open' ? 'In Progress' : p.status }); renderKPIs(); renderList(); toast('Touch logged for ' + displayName(p) + ' · today'); return; }
    if (t.hasAttribute('data-ask')) { var ap = find(t.getAttribute('data-ask')); handoff('Network follow-up draft for ' + displayName(ap) + ' (' + (ap.tier_group || '') + ', ' + (ap.industry || '') + '; last touch ' + (lastTouch(ap) || 'never') + '; status ' + ap.status + '). Stage a warm follow-up for AJ to review — T1, do not send.' + (ap.notes ? ' Notes: ' + ap.notes : '')); return; }
    if (t.hasAttribute('data-del')) { var did = t.getAttribute('data-del'); if (!window.confirm('Remove this local entry from this browser?')) return; S.local = S.local.filter(function (l) { return l.id !== did; }); save(); renderAll(); return; }
    if (t.hasAttribute('data-nw-add')) { openDrawer(); return; }
    if (t.hasAttribute('data-nw-import')) { $('[data-nw-file]', root).click(); return; }
    if (t.hasAttribute('data-nw-export')) { exportData(t.getAttribute('data-nw-export')); return; }
  }
  function onChange(e) {
    var t = e.target;
    if (t.hasAttribute('data-notes-id')) { setOv(t.getAttribute('data-notes-id'), { notes: t.value.slice(0, 2000) }); toast('Note saved in this browser.'); }
    if (t.hasAttribute('data-cad-id')) { setOv(t.getAttribute('data-cad-id'), { cadence: t.value }); }
  }

  /* ---------- add drawer ---------- */
  var dr;
  function opt(a, sel) { return a.map(function (x) { var v = Array.isArray(x) ? x[0] : x, l = Array.isArray(x) ? x[1] : x; return '<option value="' + esc(v) + '"' + (v === sel ? ' selected' : '') + '>' + esc(l) + '</option>'; }).join(''); }
  function openDrawer() {
    if (!dr) {
      dr = d.createElement('div'); dr.className = 'nw-drawer'; dr.hidden = true; dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-modal', 'true'); dr.setAttribute('aria-label', 'Add person');
      dr.innerHTML = '<div class="nw-scrim" data-dr-close></div><form class="nw-panel" data-dr-form><div class="nw-ph"><h3>Add person</h3><button type="button" class="nw-x" data-dr-close aria-label="Close">×</button></div>' +
        '<p class="nw-pnote">Saved as a <b>LOCAL ENTRY</b> in this browser only. Don’t store phone numbers or emails here — keep those in the Vault.</p>' +
        '<label>Name<input name="name" required maxlength="80" autocomplete="off"></label><label>Role &amp; organization<input name="org_role" maxlength="120" autocomplete="off"></label>' +
        '<div class="nw-two"><label>Tier / relationship<select name="tier_group">' + opt(TIERS, 'Founder') + '</select></label><label>Industry<select name="industry">' + opt(INDS, 'AI / Tech') + '</select></label></div>' +
        '<div class="nw-two"><label>Deals together<select name="deal_state">' + opt(DEALF, 'none') + '</select></label><label>City<input name="city" maxlength="60" placeholder="Miami"></label></div>' +
        '<label>Deals done together (comma-separated)<input name="deals" maxlength="200" placeholder="e.g. Positron SPV, Telly"></label>' +
        '<div class="nw-two"><label>Warmth (1–5)<select name="warmth"><option value="">Unrated</option>' + opt([['5', '5 · Core'], ['4', '4 · Strategic'], ['3', '3 · Active'], ['2', '2 · Active'], ['1', '1 · Dormant']]) + '</select></label><label>Last touch<input type="date" name="last_touch"></label></div>' +
        '<label>Notes<textarea name="notes" rows="3" maxlength="2000"></textarea></label>' +
        '<div class="nw-pf"><button type="button" class="btn btn-ghost btn-sm" data-dr-close>Cancel</button><button type="submit" class="btn btn-primary btn-sm">Add to directory</button></div></form>';
      d.body.appendChild(dr);
      dr.addEventListener('click', function (e) { if (e.target.closest('[data-dr-close]')) closeDrawer(); });
      dr.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
      $('[data-dr-form]', dr).addEventListener('submit', function (e) {
        e.preventDefault(); var fd = new FormData(e.target), g = function (k) { return String(fd.get(k) || '').trim(); };
        var deals = g('deals') ? g('deals').split(',').map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 12) : [];
        var p = { id: 'L-' + Date.now().toString(36), name: g('name'), org_role: g('org_role'), tier_group: g('tier_group'), industry: g('industry'), deal_state: g('deal_state'), deals: deals, deals_linked: deals.length, deal_stages: [], city: g('city'), warmth: g('warmth') ? +g('warmth') : null, last_touch: g('last_touch') || null, notes: g('notes'), cadence: 'Every 30 days', intros_given: 0, intros_received: 0, status: 'Open', touches: [], lane: 'Local entry', source: 'Local entry (this browser)' };
        if (!p.name) return; if (deals.length && p.deal_state === 'none') p.deal_state = 'has';
        S.local.push(p); save(); closeDrawer(); e.target.reset(); renderAll(); toast(p.name + ' added as a LOCAL ENTRY.');
      });
    }
    dr.hidden = false; d.documentElement.classList.add('nw-lock'); setTimeout(function () { var i = $('input[name=name]', dr); if (i) i.focus(); }, 30);
  }
  function closeDrawer() { if (dr) dr.hidden = true; d.documentElement.classList.remove('nw-lock'); }

  /* ---------- import / export ---------- */
  var PRIV_KEYS = ['name', 'org_role', 'deals', 'city'];
  var BAD = /(@|\+?\d[\d\s().-]{8,}\d)/;
  function clean(v) { return typeof v === 'string' ? v.replace(/\S+@\S+/g, '').replace(/\+?\d[\d\s().-]{8,}\d/g, '').trim().slice(0, 200) : v; }
  function ingest(rows) {
    var merged = 0, added = 0, ids = {}; BASE.forEach(function (b) { ids[b.id] = 1; });
    rows.forEach(function (r) {
      if (!r || typeof r !== 'object') return;
      var name = clean(r.name || r.Name || r.label || ''); if (!name) return;
      if (r.id && ids[r.id]) { var o = {}; PRIV_KEYS.forEach(function (k) { if (r[k] != null) o[k] = Array.isArray(r[k]) ? r[k].map(clean) : clean(r[k]); }); o.name = name; S.priv[r.id] = o; merged++; return; }
      var deals = Array.isArray(r.deals) ? r.deals : String(r.deals || '').split(/[;,|]/).map(function (s) { return s.trim(); }).filter(Boolean);
      S.local.push({ id: 'L-' + Date.now().toString(36) + added, name: name, org_role: clean(r.org_role || r.role || r.company || ''), tier_group: TIERS.indexOf(r.tier_group || r.tier) >= 0 ? (r.tier_group || r.tier) : 'Deal Source', industry: INDS.indexOf(r.industry) >= 0 ? r.industry : 'Other', deal_state: ['has', 'active', 'none'].indexOf(r.deal_state) >= 0 ? r.deal_state : (deals.length ? 'has' : 'none'), deals: deals.map(clean).slice(0, 12), deals_linked: deals.length, deal_stages: [], city: clean(r.city || ''), warmth: +r.warmth >= 1 && +r.warmth <= 5 ? +r.warmth : null, last_touch: /^\d{4}-\d{2}-\d{2}$/.test(r.last_touch || '') ? r.last_touch : null, notes: clean(r.notes || ''), cadence: 'Every 30 days', intros_given: 0, intros_received: 0, status: STS.indexOf(r.status) >= 0 ? r.status : 'Open', touches: [], lane: 'Local entry', source: 'Imported (this browser)' });
      added++;
    });
    save(); renderAll(); toast('Import: ' + merged + ' register names matched privately, ' + added + ' new LOCAL ENTRIES. Emails/phones were stripped.');
  }
  function parseCSV(t) {
    var rows = [], row = [], f = '', q = false, i, c;
    for (i = 0; i < t.length; i++) { c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c; }
    if (f || row.length) { row.push(f); rows.push(row); }
    var h = (rows.shift() || []).map(function (x) { return x.trim().toLowerCase().replace(/[^a-z_]/g, '_'); });
    return rows.filter(function (r) { return r.join('').trim(); }).map(function (r) { var o = {}; h.forEach(function (k, j) { o[k] = r[j]; }); return o; });
  }
  function onFile(e) {
    var file = e.target.files && e.target.files[0]; if (!file) return;
    var rd = new FileReader(); rd.onload = function () { try { var txt = String(rd.result); if (/\.csv$/i.test(file.name) || !/^\s*[\[{]/.test(txt)) ingest(parseCSV(txt)); else { var j = JSON.parse(txt); ingest(Array.isArray(j) ? j : (j.contacts || j.people || [])); } } catch (err) { toast('Could not read that file: ' + err.message); } e.target.value = ''; }; rd.readAsText(file);
  }
  function exportData(kind) {
    var list = people().map(function (p) { return { id: p.id, name: displayName(p), org_role: p.org_role || '', tier_group: p.tier_group, industry: p.industry, deal_state: p.deal_state, deals: (p.deals || []).join('; '), deal_stages: (p.deal_stages || []).join('; '), city: p.city || '', last_touch: lastTouch(p) || '', warmth: p.warmth || '', cadence: p.cadence || '', intros_given: p.intros_given || 0, intros_received: p.intros_received || 0, status: p.status, notes: p.notes || '', entry: p.kind }; });
    var body, type;
    if (kind === 'csv') { var cols = Object.keys(list[0] || { id: 1 }); body = cols.join(',') + '\n' + list.map(function (r) { return cols.map(function (c) { var v = String(r[c] == null ? '' : r[c]); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(','); }).join('\n'); type = 'text/csv'; }
    else { body = JSON.stringify({ exported: new Date().toISOString(), contacts: list }, null, 1); type = 'application/json'; }
    var a = d.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: type })); a.download = 'ajworld-network-' + today() + '.' + kind; d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    toast('Exported ' + list.length + ' contacts as ' + kind.toUpperCase() + '.');
  }

  /* ---------- boot ---------- */
  function boot() {
    shell(); renderFacets();
    $('[data-nw-list]', root).innerHTML = '<div class="nw-empty"><b>Loading register…</b></div>';
    Promise.all([
      fetch('/data/network-directory.json?v=' + V, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : { contacts: [] }; }).catch(function () { return { contacts: [] }; }),
      fetch('/data/live.json?v=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
    ]).then(function (res) {
      BASE = (res[0].contacts || []).map(function (c) { return Object.assign({ status: 'Open' }, c); });
      var L = res[1]; LIVE_TOTAL = L && L.lanes && L.lanes.network && typeof L.lanes.network.contacts_indexed === 'number' ? L.lanes.network.contacts_indexed : null;
      renderAll();
    });
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();
  window.AJW_NETWORK = { people: people, filter: function (f) { Object.assign(F, f); renderFacets(); renderList(); } };
})();
