/* AJ World · Chaos Capital Portfolio (v5, Dec 25 2026)
   Data: /data/chaos-capital-portfolio.json (AJOS deal cards + gap matrix + live Drive file counts).
   Edits, added companies and status changes are saved in this browser only (LOCAL EDIT / LOCAL);
   "Sync via Ask AJ AI" pre-fills the Ask AJ AI bar so a bot can write the change back to AJOS. Nothing is invented:
   unknown values stay "Pending". */
(function () {
  'use strict';
  var d = document, body = d.body;
  if (body.getAttribute('data-route') !== 'chaos-capital') return;
  var EK = 'ajw-cc-edits-v1', AK = 'ajw-cc-added-v1', VK = 'ajw-cc-view';
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function etNow() { try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date()) + ' ET'; } catch (e) { return new Date().toISOString(); } }
  var S = window.AJWStatus;
  var DATA = null, edits = lsGet(EK, {}), added = lsGet(AK, []);
  var ui = { q: '', f: 'all', sort: 'no', dir: 1, view: lsGet(VK, null) || (window.innerWidth < 760 ? 'cards' : 'table') };
  var FIELDS = ['position', 'est_value', 'lifecycle', 'strategy', 'notes'];
  var ROOM_ORDER = { 'Populated': 0, 'Empty (tasks doc only)': 1, 'Empty': 2, 'Not created': 3 };
  var ST_ORDER = { open: 0, 'in-progress': 1, closed: 2 };
  function isPending(v) { return !v || /^pending/i.test(String(v).trim()); }
  function companies() {
    var base = (DATA && DATA.companies || []).map(function (c) { return merge(c, false); });
    return base.concat(added.map(function (c) { return merge(c, true); }));
  }
  function merge(c, isAdded) {
    var o = {}; for (var k in c) o[k] = c[k];
    o.id = String(c.id || c.no); o.added = isAdded; o.notes = c.notes || '';
    var e = edits[o.id]; o.edited = !!e && !isAdded;
    if (e) FIELDS.forEach(function (f) { if (e[f] != null) o[f] = e[f]; });
    o.edited_at = e && e.at; o.skey = 'cc:' + o.id; o.st = S ? S.get(o.skey, c.status || 'open') : (c.status || 'open');
    return o;
  }
  function roomCls(r) { return r === 'Populated' ? 'pop' : r === 'Not created' ? 'none' : r === 'Empty' ? 'empty' : 'task'; }
  function roomTxt(r) { return r === 'Empty (tasks doc only)' ? 'Empty · tasks doc' : r; }
  function money(s) { var m = String(s || '').replace(/,/g, '').match(/\$\s?(\d+(?:\.\d+)?)\s*([kKmM]|million|thousand)?/); if (!m) return null; var n = parseFloat(m[1]), u = (m[2] || '').toLowerCase(); if (u === 'k' || u === 'thousand') n *= 1e3; if (u === 'm' || u === 'million') n *= 1e6; return n; }
  function fmt$(n) { return n >= 1e6 ? '$' + (n / 1e6).toFixed(n % 1e6 ? 2 : 0) + 'M' : '$' + Math.round(n).toLocaleString('en-US'); }

  /* ---------- shell ---------- */
  var sec = d.createElement('section');
  sec.className = 'wrap cc-ops'; sec.id = 'ccPortfolio'; sec.setAttribute('aria-labelledby', 'ccTitle');
  sec.innerHTML = '<div class="cc-head"><div><p class="eyebrow mono"><span class="pulse" aria-hidden="true"></span>CHAOS CAPITAL · PORTFOLIO</p><h2 id="ccTitle">Every company. <span class="serif">Every position.</span></h2></div><p class="cc-sync mono" data-cc-sync>Loading portfolio…</p></div>' +
    '<div class="cc-kpis" data-cc-kpis></div>' +
    '<div class="cc-tools"><label class="cc-search"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-3.5-3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input type="search" data-cc-q placeholder="Search company, position, lifecycle, strategy…" aria-label="Search portfolio"></label>' +
    '<div class="cc-tool-r"><label class="cc-sort mono"><span>Sort</span><select data-cc-sort aria-label="Sort portfolio"><option value="no"># Room</option><option value="company">Company</option><option value="room">Data Room</option><option value="lifecycle">Lifecycle</option><option value="status">Status</option></select></label>' +
    '<div class="cc-view" role="group" aria-label="View"><button type="button" data-cc-view="table">Table</button><button type="button" data-cc-view="cards">Cards</button></div>' +
    '<button type="button" class="btn btn-sm btn-primary" data-cc-add>+ Add Company</button>' +
    '<button type="button" class="btn btn-sm btn-ghost" data-cc-export="json">Export JSON</button><button type="button" class="btn btn-sm btn-ghost" data-cc-export="csv">Export CSV</button></div></div>' +
    '<div class="cc-pills" role="group" aria-label="Filter portfolio" data-cc-pills></div>' +
    '<p class="cc-meta mono" data-cc-meta aria-live="polite"></p>' +
    '<div class="cc-list" data-cc-list></div>' +
    '<p class="src-line mono" data-cc-src></p>' +
    '<div class="cc-drawer-bg" data-cc-bg hidden></div><aside class="cc-drawer" data-cc-drawer hidden role="dialog" aria-modal="true" aria-labelledby="ccDrawerT"></aside>';
  function mount() {
    var main = $('#main'); if (!main) return;
    if (sec.parentNode === main) return;
    var hero = $('.page-hero', main);
    if (hero && hero.nextSibling) main.insertBefore(sec, hero.nextSibling); else main.appendChild(sec);
  }
  mount();
  new MutationObserver(function () { if (!sec.isConnected) mount(); }).observe(body, { childList: true, subtree: true });

  var FILTERS = [['all', 'All'], ['populated', 'Populated Room'], ['empty', 'Empty Room'], ['noroom', 'No Room Yet'], ['needsval', 'Needs Valuation'], ['open', 'Open'], ['in-progress', 'In Progress'], ['closed', 'Closed'], ['local', 'Local Edits']];
  function match(c) {
    var f = ui.f;
    if (f === 'populated' && c.data_room !== 'Populated') return false;
    if (f === 'empty' && !/^Empty/.test(c.data_room)) return false;
    if (f === 'noroom' && c.data_room !== 'Not created') return false;
    if (f === 'needsval' && !isPending(c.est_value)) return false;
    if ((f === 'open' || f === 'in-progress' || f === 'closed') && c.st !== f) return false;
    if (f === 'local' && !(c.edited || c.added || (S && S.isLocal(c.skey)))) return false;
    if (ui.q) { var hay = [c.no, c.company, c.position, c.est_value, c.lifecycle, c.strategy, c.pipeline, c.data_room, c.next_step, c.notes].join(' ').toLowerCase(); if (hay.indexOf(ui.q) < 0) return false; }
    return true;
  }
  function cmp(a, b) {
    var k = ui.sort, x, y;
    if (k === 'company') { x = a.company.toLowerCase(); y = b.company.toLowerCase(); }
    else if (k === 'room') { x = ROOM_ORDER[a.data_room] != null ? ROOM_ORDER[a.data_room] : 9; y = ROOM_ORDER[b.data_room] != null ? ROOM_ORDER[b.data_room] : 9; }
    else if (k === 'lifecycle') { x = isPending(a.lifecycle) ? '~' : a.lifecycle.toLowerCase(); y = isPending(b.lifecycle) ? '~' : b.lifecycle.toLowerCase(); }
    else if (k === 'status') { x = ST_ORDER[a.st]; y = ST_ORDER[b.st]; }
    else { x = Number(a.no) || 999; y = Number(b.no) || 999; }
    if (x < y) return -1 * ui.dir; if (x > y) return 1 * ui.dir;
    return (Number(a.no) || 999) - (Number(b.no) || 999);
  }
  function badges(c) {
    return (c.candidate ? ' <span class="cc-tag cc-cand mono">WAVE 5 CANDIDATE</span>' : '') +
      (c.added ? ' <span class="cc-tag cc-local mono"><i></i>LOCAL ADD</span>' : '') +
      (c.edited ? ' <span class="cc-tag cc-local mono" title="Edited in this browser ' + esc(c.edited_at || '') + '"><i></i>LOCAL EDIT</span>' : '');
  }
  function val(v, cls) { return isPending(v) ? '<span class="cc-pend">' + esc(v || 'Pending') + '</span>' : '<span class="' + (cls || '') + '">' + esc(v) + '</span>'; }
  function nameCell(c) {
    var link = c.drive_folder_id ? ' <a class="cc-drive" href="https://drive.google.com/drive/folders/' + esc(c.drive_folder_id) + '" target="_blank" rel="noopener" title="Open data room in Google Drive (owner login required)" aria-label="Open ' + esc(c.company) + ' data room in Google Drive">↗</a>' : '';
    return '<div class="cc-name"><span class="cc-no mono">' + (c.no ? (c.added ? '+' : '#' + String(c.no).padStart(2, '0')) : '+') + '</span><span class="cc-co">' + esc(c.company) + link + badges(c) + '</span></div><div class="cc-sub mono">' + esc(c.pipeline || '') + (c.room_files != null && c.data_room !== 'Not created' && !c.added ? ' · ' + c.room_files + ' file' + (c.room_files === 1 ? '' : 's') + ' in room' : '') + '</div>';
  }
  function statusCell(c) { return S ? S.control(c.skey, c.company, c.status || 'open', { compact: true }) : esc(c.st); }
  function render() {
    if (!DATA) return;
    var all = companies(), rows = all.filter(match).sort(cmp);
    $('[data-cc-pills]', sec).innerHTML = FILTERS.map(function (f) {
      var n = f[0] === 'all' ? all.length : all.filter(function (c) { var o = ui.f; ui.f = f[0]; var q = ui.q; ui.q = ''; var r = match(c); ui.f = o; ui.q = q; return r; }).length;
      return '<button type="button" class="cc-pill' + (ui.f === f[0] ? ' is-on' : '') + ' cc-pf-' + f[0] + '" data-cc-f="' + f[0] + '" aria-pressed="' + (ui.f === f[0]) + '">' + f[1] + ' <b>' + n + '</b></button>';
    }).join('');
    $('[data-cc-meta]', sec).textContent = 'Showing ' + rows.length + ' of ' + all.length + ' companies' + (ui.q ? ' · search “' + ui.q + '”' : '');
    $$('[data-cc-view]', sec).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cc-view') === ui.view)); });
    $('[data-cc-sort]', sec).value = ui.sort;
    var list = $('[data-cc-list]', sec);
    if (!rows.length) { list.innerHTML = '<p class="cc-empty">No companies match. <button type="button" class="btn btn-sm btn-ghost" data-cc-clear>Clear filters</button></p>'; kpis(all); return; }
    if (ui.view === 'table') {
      var th = function (k, l) { return k ? '<th scope="col"><button type="button" class="cc-th" data-cc-sortby="' + k + '" aria-label="Sort by ' + l + '">' + l + (ui.sort === k ? (ui.dir > 0 ? ' ↑' : ' ↓') : '') + '</button></th>' : '<th scope="col">' + l + '</th>'; };
      list.innerHTML = '<div class="cc-tbl-wrap" tabindex="0" aria-label="Portfolio table (scrolls sideways)"><table class="cc-tbl"><thead><tr>' + th('company', 'Company') + th('room', 'Data Room') + th('', 'Position') + th('', 'Est. Value') + th('lifecycle', 'Lifecycle') + th('', 'Strategy') + th('status', 'Status') + th('', '<span class="sr-only">Edit</span>') + '</tr></thead><tbody>' +
        rows.map(function (c) {
          return '<tr data-cc-row="' + esc(c.id) + '" data-st="' + c.st + '"><td>' + nameCell(c) + '</td><td><span class="cc-room cc-room-' + roomCls(c.data_room) + '">' + esc(roomTxt(c.data_room)) + '</span></td><td class="cc-pos">' + val(c.position) + (c.notes ? '<div class="cc-note">✎ ' + esc(c.notes) + '</div>' : '') + '</td><td>' + val(c.est_value, 'cc-val') + '</td><td>' + val(c.lifecycle) + '</td><td>' + val(c.strategy) + '</td><td>' + statusCell(c) + '</td><td><button type="button" class="btn btn-sm btn-ghost cc-edit" data-cc-edit="' + esc(c.id) + '" aria-label="Edit ' + esc(c.company) + '">Edit</button></td></tr>';
        }).join('') + '</tbody></table></div>';
    } else {
      list.innerHTML = '<div class="cc-cards">' + rows.map(function (c) {
        return '<article class="cc-card" data-cc-row="' + esc(c.id) + '" data-st="' + c.st + '"><div class="cc-card-h">' + nameCell(c) + '<span class="cc-room cc-room-' + roomCls(c.data_room) + '">' + esc(roomTxt(c.data_room)) + '</span></div>' +
          '<dl class="cc-dl"><div class="cc-dl-w"><dt>Position</dt><dd>' + val(c.position) + '</dd></div><div><dt>Est. Value</dt><dd>' + val(c.est_value, 'cc-val') + '</dd></div><div><dt>Lifecycle</dt><dd>' + val(c.lifecycle) + '</dd></div><div><dt>Strategy</dt><dd>' + val(c.strategy) + '</dd></div><div><dt>Next step</dt><dd>' + esc(c.next_step || '—') + '</dd></div>' + (c.notes ? '<div class="cc-dl-w"><dt>Notes</dt><dd>' + esc(c.notes) + '</dd></div>' : '') + '</dl>' +
          '<div class="cc-card-f">' + statusCell(c) + '<button type="button" class="btn btn-sm btn-ghost cc-edit" data-cc-edit="' + esc(c.id) + '" aria-label="Edit ' + esc(c.company) + '">Edit</button></div></article>';
      }).join('') + '</div>';
    }
    kpis(all);
  }
  function kpis(all) {
    var D = DATA, real = all.filter(function (c) { return !c.added; });
    var created = real.filter(function (c) { return c.data_room !== 'Not created'; }), pop = created.filter(function (c) { return c.data_room === 'Populated'; }).length;
    var emp = created.length - pop, taskOnly = created.filter(function (c) { return c.data_room === 'Empty (tasks doc only)'; }).length;
    var tracked = all.length, target = D.target_companies || 41;
    var cnt = { open: 0, 'in-progress': 0, closed: 0 }; all.forEach(function (c) { cnt[c.st]++; });
    var documented = real.filter(function (c) { return /\$\s?\d/.test(c.position || ''); }).length;
    var valued = all.filter(function (c) { return !isPending(c.est_value); }), vsum = 0, vn = 0, rsum = 0, rn = 0;
    valued.forEach(function (c) { var m = money(c.est_value); if (m == null) return; if (/realized/i.test(c.est_value)) { rsum += m; rn++; } else { vsum += m; vn++; } });
    var localVal = all.filter(function (c) { return (c.edited || c.added) && !isPending(c.est_value); }).length;
    var pct = function (a, b) { return b ? Math.round(a / b * 100) : 0; };
    var tot = cnt.open + cnt['in-progress'] + cnt.closed || 1;
    $('[data-cc-kpis]', sec).innerHTML =
      '<article class="cc-k cc-k-hero"><p class="cc-k-l mono">TOTAL COMPANIES</p><p class="cc-k-v">' + tracked + '<span> / ' + target + ' target</span></p><div class="cc-bar"><i style="width:' + pct(tracked, target) + '%"></i></div><p class="cc-k-s">' + created.length + ' with rooms · ' + real.filter(function (c) { return c.candidate; }).length + ' Wave 5 candidates' + (all.length - real.length ? ' · ' + (all.length - real.length) + ' added locally' : '') + ' · ' + Math.max(0, target - tracked) + ' still unnamed</p></article>' +
      '<article class="cc-k"><p class="cc-k-l mono">DATA ROOMS CREATED</p><p class="cc-k-v">' + created.length + '<span> / ' + target + '</span></p><p class="cc-k-s">' + (D.rooms_not_created != null ? D.rooms_not_created : target - created.length) + ' slots without a room · #10 merged into #8 · #37–#41 await AJ</p></article>' +
      '<article class="cc-k"><p class="cc-k-l mono">POPULATED vs EMPTY</p><p class="cc-k-v"><em class="c-sig">' + pop + '</em><span> / </span><em class="c-warn">' + emp + '</em></p><div class="cc-bar cc-bar-2"><i style="width:' + pct(pop, created.length) + '%"></i></div><p class="cc-k-s">' + pop + ' hold deal docs · ' + emp + ' have none (' + taskOnly + ' hold only a tasks doc)</p></article>' +
      '<article class="cc-k"><p class="cc-k-l mono">VERIFIED POSITION VALUE</p><p class="cc-k-v cc-k-sm">' + (vn ? fmt$(vsum) : 'Pending valuation') + '</p><p class="cc-k-s">' + (vn ? vn + ' position' + (vn === 1 ? '' : 's') + ' valued' + (localVal ? ' (' + localVal + ' LOCAL)' : '') + ' · ' : 'No current valuations on file · ') + documented + ' with a documented $ cost basis' + (rn ? ' · realized ' + fmt$(rsum) + ' (' + rn + ' exit)' : '') + '</p></article>' +
      '<article class="cc-k cc-k-st"><p class="cc-k-l mono">STATUS</p><div class="cc-stk"><span class="s-open" style="flex:' + cnt.open + '"></span><span class="s-prog" style="flex:' + cnt['in-progress'] + '"></span><span class="s-closed" style="flex:' + cnt.closed + '"></span></div><p class="cc-k-st-row"><span class="c-open"><b>' + cnt.open + '</b> Open</span><span class="c-prog"><b>' + cnt['in-progress'] + '</b> In Progress</span><span class="c-closed"><b>' + cnt.closed + '</b> Closed</span></p></article>';
  }

  /* ---------- drawer ---------- */
  var drawer = $('[data-cc-drawer]', sec), bg = $('[data-cc-bg]', sec), cur = null, lastFocus = null;
  var LIFE = ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Growth', 'Public', 'SAFE', 'Convertible note', 'Fund LP', 'Real-estate LP', 'Exited', 'Pending'];
  var STRAT = ['Hold', 'Follow-on', 'Secondary / Exit', 'Monitor', 'Pass', 'Exited', 'Pending'];
  function openDrawer(id) {
    var c = id ? companies().filter(function (x) { return x.id === id; })[0] : null; cur = c; lastFocus = d.activeElement;
    var isNew = !c, f = function (k, l, v, list, ph) { return '<label class="cc-f"><span class="mono">' + l + '</span><input name="' + k + '" value="' + esc(v || '') + '"' + (list ? ' list="cc-dl-' + k + '"' : '') + ' placeholder="' + esc(ph || 'Pending') + '" autocomplete="off"></label>'; };
    drawer.innerHTML = '<div class="cc-dr-h"><div><p class="eyebrow mono">' + (isNew ? 'ADD COMPANY · LOCAL' : (c.added ? 'LOCAL COMPANY' : '#' + String(c.no).padStart(2, '0') + ' · ' + esc(roomTxt(c.data_room)))) + '</p><h3 id="ccDrawerT">' + (isNew ? 'Add a portfolio company' : esc(c.company)) + '</h3></div><button type="button" class="cc-x" data-cc-close aria-label="Close editor">×</button></div>' +
      '<form class="cc-form" data-cc-form>' +
      (isNew || c.added ? f('company', 'Company', c ? c.company : '', null, 'Company name') + '<label class="cc-f"><span class="mono">Data room</span><select name="data_room">' + ['Not created', 'Empty', 'Populated'].map(function (r) { return '<option' + (c && c.data_room === r ? ' selected' : '') + '>' + r + '</option>'; }).join('') + '</select></label>' : '') +
      f('position', 'Position (cost basis / ownership)', c && c.position, null, 'e.g. $100,000 SAFE · 1.5%') + f('est_value', 'Est. Value', c && c.est_value, null, 'e.g. $250,000 (Pending if unknown)') +
      f('lifecycle', 'Lifecycle stage', c && c.lifecycle, 1) + f('strategy', 'Strategy', c && c.strategy, 1) +
      '<label class="cc-f cc-f-w"><span class="mono">Notes</span><textarea name="notes" rows="3" placeholder="Context, next step, who to ask…">' + esc(c && c.notes || '') + '</textarea></label>' +
      '<datalist id="cc-dl-lifecycle">' + LIFE.map(function (x) { return '<option value="' + x + '">'; }).join('') + '</datalist><datalist id="cc-dl-strategy">' + STRAT.map(function (x) { return '<option value="' + x + '">'; }).join('') + '</datalist>' +
      (c && !c.added ? '<p class="cc-dr-src mono">AJOS: ' + esc(c.pipeline || '') + ' · next step: ' + esc(c.next_step || '—') + '</p>' : '') +
      '<p class="cc-dr-note">Saved in this browser only (LOCAL EDIT). Use “Save &amp; Sync” to hand the change to Ask AJ AI so a bot can update AJOS.</p>' +
      '<div class="cc-dr-acts"><button type="submit" class="btn btn-sm btn-primary" data-cc-save>Save</button><button type="button" class="btn btn-sm btn-ghost" data-cc-savesync>Save &amp; Sync via Ask AJ AI</button>' +
      (c && c.edited ? '<button type="button" class="btn btn-sm btn-ghost" data-cc-revert>Revert to AJOS data</button>' : '') + (c && c.added ? '<button type="button" class="btn btn-sm btn-ghost cc-del" data-cc-del>Remove</button>' : '') + '</div></form>';
    drawer.hidden = false; bg.hidden = false; body.classList.add('cc-dr-open');
    var first = $('input', drawer); if (first) setTimeout(function () { first.focus(); }, 30);
  }
  function closeDrawer() { drawer.hidden = true; bg.hidden = true; body.classList.remove('cc-dr-open'); cur = null; if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) {} }
  function saveForm(sync) {
    var fm = $('[data-cc-form]', drawer), v = {}; $$('input,select,textarea', fm).forEach(function (n) { if (n.name) v[n.name] = n.value.trim(); });
    var id, title;
    if (!cur || cur.added) {
      if (!v.company) { var ci = $('[name=company]', fm); ci.focus(); ci.setAttribute('aria-invalid', 'true'); return; }
      id = cur ? cur.id : 'L' + Date.now().toString(36);
      var rec = { id: id, no: null, company: v.company, data_room: v.data_room || 'Not created', room_files: 0, pipeline: 'Added on ajworld.ai', position: v.position || 'Pending', est_value: v.est_value || 'Pending', lifecycle: v.lifecycle || 'Pending', strategy: v.strategy || 'Pending', notes: v.notes || '', status: 'open', next_step: 'Confirm with AJ; build data room', added_at: etNow() };
      added = added.filter(function (x) { return x.id !== id; }).concat([rec]); lsSet(AK, added); title = v.company;
    } else {
      id = cur.id; var e = { at: etNow() }, base = (DATA.companies || []).filter(function (x) { return String(x.no) === id; })[0] || {};
      FIELDS.forEach(function (f) { var nv = v[f] != null ? v[f] : ''; if (f === 'notes' ? nv !== (base.notes || '') : (nv || 'Pending') !== (base[f] || 'Pending')) e[f] = f === 'notes' ? nv : (nv || 'Pending'); });
      if (Object.keys(e).length > 1) edits[id] = e; else delete edits[id];
      lsSet(EK, edits); title = cur.company;
    }
    closeDrawer(); render();
    if (sync && S) S.askPrefill('Update Chaos Capital portfolio in AJOS: ' + title + ' → Position: ' + (v.position || 'Pending') + '; Est. Value: ' + (v.est_value || 'Pending') + '; Lifecycle: ' + (v.lifecycle || 'Pending') + '; Strategy: ' + (v.strategy || 'Pending') + (v.notes ? '; Notes: ' + v.notes : '') + ' (edited on ajworld.ai ' + etNow() + ')');
  }
  sec.addEventListener('submit', function (e) { if (e.target.closest('[data-cc-form]')) { e.preventDefault(); saveForm(false); } });
  sec.addEventListener('click', function (e) {
    var t = e.target, b;
    if ((b = t.closest('[data-cc-f]'))) { ui.f = b.getAttribute('data-cc-f'); render(); return; }
    if ((b = t.closest('[data-cc-view]'))) { ui.view = b.getAttribute('data-cc-view'); lsSet(VK, ui.view); render(); return; }
    if ((b = t.closest('[data-cc-sortby]'))) { var k = b.getAttribute('data-cc-sortby'); ui.dir = ui.sort === k ? -ui.dir : 1; ui.sort = k; render(); var nb = $('[data-cc-sortby="' + k + '"]', sec); if (nb) nb.focus(); return; }
    if ((b = t.closest('[data-cc-edit]'))) { openDrawer(b.getAttribute('data-cc-edit')); return; }
    if (t.closest('[data-cc-add]')) { openDrawer(null); return; }
    if (t.closest('[data-cc-close]') || t.closest('[data-cc-bg]')) { closeDrawer(); return; }
    if (t.closest('[data-cc-savesync]')) { saveForm(true); return; }
    if (t.closest('[data-cc-revert]') && cur) { delete edits[cur.id]; lsSet(EK, edits); closeDrawer(); render(); return; }
    if (t.closest('[data-cc-del]') && cur) { var rid = cur.id; added = added.filter(function (x) { return x.id !== rid; }); lsSet(AK, added); closeDrawer(); render(); return; }
    if (t.closest('[data-cc-clear]')) { ui.f = 'all'; ui.q = ''; $('[data-cc-q]', sec).value = ''; render(); return; }
    if ((b = t.closest('[data-cc-export]'))) { exportData(b.getAttribute('data-cc-export')); return; }
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !drawer.hidden) closeDrawer(); });
  var qt = 0; $('[data-cc-q]', sec).addEventListener('input', function (e) { clearTimeout(qt); var v = e.target.value; qt = setTimeout(function () { ui.q = v.trim().toLowerCase(); render(); }, 120); });
  $('[data-cc-sort]', sec).addEventListener('change', function (e) { ui.sort = e.target.value; ui.dir = 1; render(); });
  d.addEventListener('ajw:status', function () { var a = d.activeElement, key = a && a.closest && a.closest('.sc') && a.closest('.sc').getAttribute('data-sc-key'), opt = a && a.getAttribute && a.getAttribute('data-sc-set'); render(); if (key) { var n = sec.querySelector('.sc[data-sc-key="' + key + '"] [data-sc-set="' + opt + '"]'); if (n) n.focus(); } });

  function exportData(kind) {
    var rows = companies().map(function (c) { return { no: c.no, company: c.company, data_room: c.data_room, room_files: c.room_files, pipeline: c.pipeline, position: c.position, est_value: c.est_value, lifecycle: c.lifecycle, strategy: c.strategy, status: S ? S.label(c.st) : c.st, notes: c.notes, next_step: c.next_step, local_edit: !!(c.edited || c.added) }; });
    var blob, name = 'chaos-capital-portfolio-' + new Date().toISOString().slice(0, 10);
    if (kind === 'csv') {
      var cols = Object.keys(rows[0] || { no: 1 }), q = function (v) { v = v == null ? '' : String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      blob = new Blob([cols.join(',') + '\n' + rows.map(function (r) { return cols.map(function (k) { return q(r[k]); }).join(','); }).join('\n')], { type: 'text/csv' }); name += '.csv';
    } else { blob = new Blob([JSON.stringify({ exported_at: new Date().toISOString(), source_synced_at: DATA.synced_at, companies: rows }, null, 2)], { type: 'application/json' }); name += '.json'; }
    var a = d.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  fetch('/data/chaos-capital-portfolio.json?v=20261225v5', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) {
    DATA = j;
    $('[data-cc-sync]', sec).innerHTML = '<span class="pv pv-live mono"><span class="pv-ic" aria-hidden="true">●</span>AJOS + DRIVE</span> synced ' + esc(j.synced_at_label || j.synced_at);
    $('[data-cc-src]', sec).textContent = 'SOURCE · ' + (j.sources || []).join(' · ') + ' · ' + (j.valuation_note || '') + ' Edits & status changes on this page are LOCAL to this browser until synced via Ask AJ AI.';
    render();
  }).catch(function (e) {
    $('[data-cc-sync]', sec).textContent = 'Portfolio feed failed to load (' + e.message + ')';
    $('[data-cc-list]', sec).innerHTML = '<p class="cc-empty">The portfolio dataset could not be loaded. Nothing is guessed.</p>';
  });
})();
