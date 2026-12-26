/* AJ World · Warehouse Ops Command Center (v3, Dec 25 2026)
   - 3D walkthrough loader overlay + Prompt Bar driving the real on-scene controls via a same-origin postMessage bridge
   - Spatial pins (LOCAL PIN) anchored to the walkthrough camera pose
   - Questions & Nuances from Larry + 3-column Kanban (To-Do | In Progress | Done) from /data/live.json only
   - Operating Standards & Trackers (maintenance cadence, supplies par levels, zones) saved in this browser only
   Nothing here writes to the Sheet. Handoffs go through the Ask AJ AI dock (copy command for Grok Bot). */
(function () {
  'use strict';
  var d = document, body = d.body;
  if (body.getAttribute('data-route') !== 'warehouse') return;
  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k, def) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : def; } catch (e) { return def; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function etNow() { try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date()) + ' ET'; } catch (e) { return new Date().toLocaleString(); } }
  function etParts() { try { var p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).split('-'); return { y: +p[0], m: +p[1], d: +p[2] }; } catch (e) { var n = new Date(); return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() }; } }

  /* ---------- toast + Ask AJ AI handoff ---------- */
  var toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = d.createElement('div'); toastEl.className = 'wh-toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3200);
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function () { toast('Copied to clipboard.'); }, function () { toast('Copy blocked by the browser — select and copy manually.'); });
    toast('Copy not available in this browser.');
  }
  function handoff(text) {
    text = String(text).replace(/\s+/g, ' ').trim().slice(0, 400);
    var inp = $('[data-ask-input]'), f = $('[data-ask-form]');
    if (!inp || !f) { copyText(text); return; }
    inp.value = text;
    if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true }));
    toast('Queued in Ask AJ AI — use “Copy Command for Grok Bot” to send it. Nothing was written to the Sheet.');
  }
  window.AJW_WH_HANDOFF = handoff;

  /* =========================================================
     1. 3D WALKTHROUGH: loader + prompt bar + pins
     ========================================================= */
  var frame = $('#walkFrame'), stage = $('#walkStage'), loader = $('#walkLoader');
  var bridge = { ready: false, dest: [], state: null, seq: 0, cb: {} };
  var t0 = Date.now(), loadTick = null;
  function hideLoader() { if (!loader || loader.classList.contains('is-done')) return; loader.classList.add('is-done'); clearInterval(loadTick); setTimeout(function () { loader.hidden = true; }, 600); }
  if (loader) {
    var secs = $('[data-walk-secs]', loader), slow = $('[data-walk-slow]', loader);
    loadTick = setInterval(function () { var s = Math.round((Date.now() - t0) / 1000); if (secs) secs.textContent = s + 's'; if (s >= 20 && slow) slow.hidden = false; }, 500);
  }
  setTimeout(hideLoader, 15000); // hard safety: never leave the overlay covering the 3D view
  if (frame) {
    frame.addEventListener('load', function () { setTimeout(hideLoader, 250); if (!bridge.ready) send('state'); });
    try { if (frame.contentDocument && frame.contentDocument.readyState === 'complete' && /corner walk/i.test(frame.contentDocument.title)) hideLoader(); } catch (e) {}
  }
  // Handshake: the viewer may finish before this deferred script attaches its listeners, so ping until it answers.
  (function () { var tries = 0, t = setInterval(function () { if (bridge.ready || ++tries > 40) { clearInterval(t); return; } try { if (frame && frame.contentDocument && frame.contentDocument.readyState === 'complete') send('state'); } catch (e) { send('state'); } }, 750); })();
  function send(cmd, extra, cb) {
    if (!frame || !frame.contentWindow) return false;
    var id = ++bridge.seq, m = { target: 'ajw-walk', cmd: cmd, id: id };
    for (var k in (extra || {})) m[k] = extra[k];
    if (cb) bridge.cb[id] = cb;
    try { frame.contentWindow.postMessage(m, location.origin && location.origin !== 'null' ? location.origin : '*'); return true; } catch (e) { return false; }
  }
  window.addEventListener('message', function (e) {
    if (!frame || e.source !== frame.contentWindow) return;
    var m = e.data; if (!m || m.source !== 'ajw-walk') return;
    if (m.type === 'frame') { hideLoader(); if (m.first || m.renderer === 'cpu') setStatus('3D view live · ' + (m.renderer === 'webgl2' ? 'GPU (WebGL2)' : 'CPU-safe') + ' renderer · first frame ' + ((m.ms || 0) / 1000).toFixed(1) + 's', 'ok'); return; }
    if (m.type === 'error') { hideLoader(); setStatus('3D viewer error: ' + (m.info || 'unknown') + ' — try Open in New Tab.', 'warn'); return; }
    if (m.type === 'ready') { bridge.ready = true; bridge.dest = m.destinations || []; bridge.state = m.state; hideLoader(); renderDestChips(); setStatus('3D viewer connected · ' + bridge.dest.length + ' destinations ready', 'ok'); renderPins(); return; }
    if (m.type === 'result') {
      bridge.ready = true; bridge.state = m.state || bridge.state;
      if (!bridge.dest.length && m.destinations && m.destinations.length) { bridge.dest = m.destinations; hideLoader(); renderDestChips(); setStatus('3D viewer connected · ' + bridge.dest.length + ' destinations ready' + (m.renderer ? ' · ' + (m.renderer === 'webgl2' ? 'GPU (WebGL2)' : 'CPU-safe') + ' renderer' : ''), 'ok'); }
      var cb = bridge.cb[m.id]; if (cb) { delete bridge.cb[m.id]; cb(m); }
      renderPins();
    }
  });

  /* ---- status line ---- */
  var pStatus = $('#walkPromptStatus');
  function setStatus(msg, kind) { if (!pStatus) return; pStatus.textContent = msg; pStatus.className = 'wh-prompt-status mono' + (kind ? ' is-' + kind : ''); }

  /* ---- prompt parsing ---- */
  var FX = [['brighter', /^(brighter|bright|more light|lights? up|brighten)$/], ['moody', /^(moody|mood|dark|darker|dim|night|lights? down)$/], ['warm', /^(warm|warmer|warm studio( light)?|studio|warm light|golden)$/], ['daylight', /^(daylight|day|day light|natural|cool)$/], ['contrast', /^(high contrast|contrast|punchy|crisp)$/], ['reset', /^(reset|normal|default|reset lighting|clear)$/]];
  var FXLABEL = { brighter: 'Brighter', moody: 'Moody', warm: 'Warm studio light', daylight: 'Daylight', contrast: 'High contrast', reset: 'Default lighting' };
  function needBridge() { if (!bridge.ready) { setStatus('3D viewer is still loading — try again in a moment.', 'warn'); return false; } return true; }
  function run(raw) {
    var t = String(raw || '').trim(); if (!t) return;
    var q = t.toLowerCase().replace(/[.!]+$/, '').replace(/\s+/g, ' ').trim();
    var pm = t.match(/^\s*(pin|task|note|maintenance)\s*[:\-]\s*(.+)$/i);
    if (pm) { startDrop((pm[1].toLowerCase() === 'task' ? 'Task: ' : pm[1].toLowerCase() === 'maintenance' ? 'Maintenance: ' : '') + pm[2].trim()); return; }
    if (/^(drop (a )?(maintenance )?pin|pin|drop pin here|add pin)$/.test(q)) { startDrop(/maintenance/.test(q) ? 'Maintenance check' : ''); return; }
    if (/^(clear pins|remove pins|delete pins)$/.test(q)) { if (confirm('Remove all local pins from this browser?')) { lsSet(PIN_KEY, []); renderPins(); setStatus('All local pins removed.', 'ok'); } return; }
    for (var i = 0; i < FX.length; i++) if (FX[i][1].test(q.replace(/ lighting$/, '').replace(/^(make it |go |set )/, ''))) { if (!needBridge()) return; var f = FX[i][0]; send('fx', { fx: f }, function (m) { setStatus(m.ok ? 'Lighting · ' + FXLABEL[f] : m.info, m.ok ? 'ok' : 'warn'); markFx(f); }); return; }
    if (!needBridge()) return;
    var simple = [[/^(front door|home|entrance|start|go home|back to start)$/, 'home'], [/^(stairs?|stair view|next stairs?|cycle stairs?)$/, 'stairs'], [/^(behind (the )?dinosaur|corner|corner walk)$/, 'corner'], [/^(photos?|photo compare|compare|reference photos?)$/, 'photos'], [/^(map|toggle map|show map|hide map|plan)$/, 'map'], [/^(help|\?|how)$/, 'help'], [/^(close|close help|esc)$/, 'close'], [/^(hide controls|show controls|controls|toggle controls|clean view)$/, 'controls'], [/^(where am i|state|status|location)$/, 'state']];
    for (var j = 0; j < simple.length; j++) if (simple[j][0].test(q)) { var c = simple[j][1]; send(c, null, function (m) { setStatus(m.ok ? (c === 'state' ? 'You are at · ' + (m.state && m.state.place || 'unknown') : '✓ ' + m.info + (m.state && m.state.place ? ' · ' + m.state.place : '')) : m.info, m.ok ? 'ok' : 'warn'); }); return; }
    var name = q.replace(/^(go ?to|goto|take me to|walk to|jump to|show( me)?|view)\s+(the\s+)?/, '');
    var hit = matchDest(name);
    if (hit) { send('goto', { name: hit }, function (m) { setStatus(m.ok ? '✓ Jumped to ' + m.info : m.info, m.ok ? 'ok' : 'warn'); }); return; }
    setStatus('Not a walkthrough command. Try “front door”, “stairs”, “warm”, “pin: leak by bar”, or a Go to… place.', 'warn');
    showAskOffer(t);
  }
  function matchDest(name) {
    var n = name.toLowerCase().replace(/[’']/g, ''), L = bridge.dest;
    for (var i = 0; i < L.length; i++) if (L[i].toLowerCase().replace(/[’']/g, '') === n) return L[i];
    for (i = 0; i < L.length; i++) if (n.length >= 3 && L[i].toLowerCase().replace(/[’']/g, '').indexOf(n) === 0) return L[i];
    for (i = 0; i < L.length; i++) if (n.length >= 4 && L[i].toLowerCase().replace(/[’']/g, '').indexOf(n) >= 0) return L[i];
    return null;
  }
  function markFx(f) { $$('[data-walk-fx]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-walk-fx') === f)); }); }
  var askOffer = $('#walkAskOffer');
  function showAskOffer(t) { if (!askOffer) return; askOffer.hidden = false; askOffer.innerHTML = '<span>Send “' + esc(t.slice(0, 80)) + '” to Ask AJ AI instead?</span><button type="button" class="btn btn-sm btn-ghost" data-walk-ask>Send to Ask AJ AI</button>'; askOffer.setAttribute('data-text', t); }

  var pForm = $('#walkPrompt'), pInput = $('#walkPromptInput');
  if (pForm) pForm.addEventListener('submit', function (e) { e.preventDefault(); if (askOffer) askOffer.hidden = true; run(pInput.value); pInput.select(); });
  d.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-walk-cmd]'); if (chip) { if (pInput) pInput.value = chip.getAttribute('data-walk-cmd'); if (askOffer) askOffer.hidden = true; run(chip.getAttribute('data-walk-cmd')); return; }
    var dc = e.target.closest('[data-walk-dest]'); if (dc) { if (!needBridge()) return; var nm = dc.getAttribute('data-walk-dest'); send('goto', { name: nm }, function (m) { setStatus(m.ok ? '✓ Jumped to ' + m.info : m.info, m.ok ? 'ok' : 'warn'); }); if (dc.closest('#whOps')) stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    if (e.target.closest('[data-walk-ask]')) { handoff(askOffer.getAttribute('data-text') || ''); askOffer.hidden = true; return; }
    if (e.target.closest('[data-walk-drop]')) { startDrop(''); return; }
  });
  function renderDestChips() {
    var box = $('#walkDest'); if (!box || !bridge.dest.length) return;
    box.innerHTML = '<span class="wh-mini-lbl mono">GO TO · ' + bridge.dest.length + ' PLACES</span>' + bridge.dest.map(function (n) { return '<button type="button" class="wh-dchip" data-walk-dest="' + esc(n) + '">' + esc(n) + '</button>'; }).join('');
    var dl = $('#walkDestList'); if (dl) dl.innerHTML = bridge.dest.map(function (n) { return '<option value="' + esc(n) + '">'; }).join('') + ['front door', 'stairs', 'behind dinosaur', 'photos', 'map', 'help', 'brighter', 'moody', 'warm', 'daylight', 'high contrast', 'reset', 'pin: ', 'task: ', 'hide controls', 'where am i'].map(function (n) { return '<option value="' + n + '">'; }).join('');
  }

  /* ---- spatial pins ---- */
  var PIN_KEY = 'ajw-wh-pins-v1', pinLayer = $('#walkPins'), capture = $('#walkCapture'), pendingNote = null;
  function pins() { return lsGet(PIN_KEY, []); }
  function startDrop(note) {
    if (!needBridge()) return;
    pendingNote = note;
    if (capture) { capture.hidden = false; capture.querySelector('[data-cap-txt]').textContent = 'Click anywhere on the 3D view to drop pin #' + (nextPinNo()) + (note ? ' · “' + note.slice(0, 60) + '”' : '') + ' — Esc to cancel'; }
    stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setStatus('Drop mode: click the spot in the 3D view.', 'info');
  }
  function nextPinNo() { var p = pins(); return p.reduce(function (m, x) { return Math.max(m, x.n || 0); }, 0) + 1; }
  function stopDrop() { if (capture) capture.hidden = true; pendingNote = null; }
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && capture && !capture.hidden) { stopDrop(); setStatus('Pin drop cancelled.', ''); } });
  if (capture) capture.addEventListener('click', function (e) {
    if (e.target.closest('[data-cap-cancel]')) { stopDrop(); setStatus('Pin drop cancelled.', ''); return; }
    var r = capture.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, note = pendingNote;
    stopDrop();
    send('state', null, function (m) {
      var s = m.state || {};
      if (!note) { note = (prompt('Pin note (what needs attention here?)', '') || '').trim(); if (!note) note = 'Check this spot'; }
      var list = pins(), p = { n: nextPinNo(), note: note.slice(0, 200), px: +px.toFixed(4), py: +py.toFixed(4), x: s.x, y: s.y, yaw: s.yaw, pitch: s.pitch, place: String(s.place || '').replace(/\s*\/\s*ESTIMATED\s*$/i, '').trim(), at: etNow() };
      list.push(p); lsSet(PIN_KEY, list); renderPins();
      setStatus('📍 Pin #' + p.n + ' dropped at ' + (p.place || 'this view') + ' · saved in this browser (LOCAL PIN)', 'ok');
    });
  });
  function near(p, s) { if (!s || p.x == null) return false; var dy = Math.atan2(Math.sin(p.yaw - s.yaw), Math.cos(p.yaw - s.yaw)); return Math.hypot(p.x - s.x, p.y - s.y) < 1.4 && Math.abs(dy) < .4 && Math.abs((p.pitch || 0) - (s.pitch || 0)) < .35; }
  function pinText(p) { return 'Warehouse task for Larry: ' + p.note + ' — location: ' + (p.place || '3D walkthrough') + ' (3D pin #' + p.n + ', dropped ' + p.at + '). Please add to the Warehouse board as To-Do.'; }
  function renderPins() {
    var list = pins(), s = bridge.state;
    if (pinLayer) pinLayer.innerHTML = list.filter(function (p) { return near(p, s); }).map(function (p) { return '<button type="button" class="wh-pin" style="left:' + (p.px * 100) + '%;top:' + (p.py * 100) + '%" data-pin-focus="' + p.n + '" title="' + esc(p.note) + '"><b>' + p.n + '</b><span>' + esc(p.note.slice(0, 42)) + '</span></button>'; }).join('');
    var box = $('#walkPinList'); if (!box) return;
    if (!list.length) { box.innerHTML = '<p class="wh-empty-sm">No pins yet. Type <b>pin: leak under bar sink</b> or tap <b>Drop Maintenance Pin</b>, then click the spot in the 3D view.</p>'; return; }
    box.innerHTML = '<div class="wh-pin-h"><span class="mono">SPATIAL PINS · ' + list.length + '</span><span class="wh-tag wh-tag-local mono">LOCAL PIN</span></div>' + list.map(function (p) {
      var here = near(p, s);
      return '<div class="wh-pin-row' + (here ? ' is-here' : '') + '" id="pin-' + p.n + '"><span class="wh-pin-n">' + p.n + '</span><div class="wh-pin-b"><b>' + esc(p.note) + '</b><span class="mono">' + esc(p.place || '3D view') + ' · ' + esc(p.at) + (here ? ' · IN VIEW' : '') + '</span></div><div class="wh-pin-a"><button type="button" class="btn btn-sm btn-ghost" data-pin-go="' + p.n + '">View</button><button type="button" class="btn btn-sm btn-primary" data-pin-send="' + p.n + '">Send to Larry’s To-Do</button><button type="button" class="wh-x" data-pin-del="' + p.n + '" aria-label="Delete pin ' + p.n + '">×</button></div></div>';
    }).join('');
  }
  d.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-pin-go]'))) { var p = pins().filter(function (x) { return x.n == b.getAttribute('data-pin-go'); })[0]; if (p && needBridge()) { send('pose', { x: p.x, y: p.y, yaw: p.yaw, pitch: p.pitch }, function (m) { setStatus(m.ok ? 'Showing pin #' + p.n + ' · ' + (p.place || '') : m.info, m.ok ? 'ok' : 'warn'); }); stage.scrollIntoView({ behavior: 'smooth', block: 'center' }); } return; }
    if ((b = e.target.closest('[data-pin-send]'))) { var p2 = pins().filter(function (x) { return x.n == b.getAttribute('data-pin-send'); })[0]; if (p2) handoff(pinText(p2)); return; }
    if ((b = e.target.closest('[data-pin-del]'))) { var n = b.getAttribute('data-pin-del'); lsSet(PIN_KEY, pins().filter(function (x) { return x.n != n; })); renderPins(); return; }
    if ((b = e.target.closest('[data-pin-focus]'))) { var row = $('#pin-' + b.getAttribute('data-pin-focus')); if (row) { row.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); row.classList.add('flash'); setTimeout(function () { row.classList.remove('flash'); }, 1200); } }
  });
  setInterval(function () { if (bridge.ready && !d.hidden && pins().length) send('state'); }, 1200);
  renderPins();

  /* =========================================================
     2. LIVE BOARD: Larry's questions + Kanban
     ========================================================= */
  var ops = $('#whOps');
  var DRAFT_KEY = 'ajw-wh-drafts-v1';
  function drafts() { return lsGet(DRAFT_KEY, []); }
  function first(o, keys) { for (var i = 0; i < keys.length; i++) { var v = o[keys[i]]; if (v != null && v !== '' && !(Array.isArray(v) && !v.length)) return v; } return null; }
  function arr(v) { return v == null ? [] : Array.isArray(v) ? v.filter(Boolean).map(String) : String(v).split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean); }
  function col(s) { s = String(s || '').toLowerCase(); return /done|complete|closed|resolved/.test(s) ? 'done' : /progress|doing|started|working|active/.test(s) ? 'prog' : 'todo'; }
  function unset(v) { return !v || /^unset/i.test(String(v)); }
  function norm(t, w) {
    return { id: t.id, status: t.status || 'To-Do', col: col(t.status), title: first(t, ['title', 'name', 'task', 'summary']), priority: t.priority || 'Unset', zone: first(t, ['zone', 'area', 'location']), due: t.due || 'Unset', owner: t.owner || w.owner_label || '—', notes: arr(first(t, ['larry_notes', 'operator_notes', 'notes'])), questions: arr(first(t, ['larry_questions', 'operator_questions', 'questions', 'nuances'])) };
  }
  var view = lsGet('ajw-wh-view', 'kanban'), filt = '*', query = '', openDrawer = null;
  function liveData() { var L = window.AJW_LIVE, T = window.AJWT; if (!L || !L.data || (T && T.mode && T.mode() !== 'live')) return null; return L.data; }
  function isHigh(t) { return /high|urgent|p1|critical|asap/i.test(t.priority); }
  function myDrafts(id) { return drafts().filter(function (x) { return x.ticket === id; }); }
  function needsAJ(t) { return unset(t.priority) || unset(t.due) || t.questions.length > 0 || myDrafts(t.id).some(function (x) { return x.kind === 'Question'; }); }
  function hasNotes(t) { return t.notes.length > 0 || t.questions.length > 0 || myDrafts(t.id).length > 0; }
  function pass(t) {
    if (filt === 'aj' && !needsAJ(t)) return false; if (filt === 'notes' && !hasNotes(t)) return false; if (filt === 'high' && !isHigh(t)) return false;
    if (query) { var hay = [t.id, t.title, t.status, t.priority, t.zone, t.due, t.owner].concat(t.notes, t.questions, myDrafts(t.id).map(function (x) { return x.text; })).join(' ').toLowerCase(); if (hay.indexOf(query) < 0) return false; }
    return true;
  }
  function pillS(t) { return '<span class="wh-st wh-st-' + t.col + ' mono">' + esc(t.status) + '</span>'; }
  function draftList(id) {
    var ds = myDrafts(id); if (!ds.length) return '';
    return '<ul class="wh-drafts">' + ds.map(function (x) { return '<li><span class="wh-tag wh-tag-local mono">LOCAL DRAFT</span><b>' + esc(x.kind) + ':</b> ' + esc(x.text) + ' <span class="mono wh-dim">' + esc(x.at) + '</span><button type="button" class="wh-link" data-draft-send="' + esc(x.key) + '">Send to Ask AJ AI</button><button type="button" class="wh-x" data-draft-del="' + esc(x.key) + '" aria-label="Delete draft">×</button></li>'; }).join('') + '</ul>';
  }
  function drawer(id) {
    return '<form class="wh-drawer" data-drawer-form="' + esc(id) + '"' + (openDrawer === id ? '' : ' hidden') + '><div class="wh-seg" role="radiogroup" aria-label="Type"><label><input type="radio" name="k-' + esc(id) + '" value="Note" checked> Note</label><label><input type="radio" name="k-' + esc(id) + '" value="Question"> Question / nuance</label></div><textarea rows="2" maxlength="300" placeholder="e.g. Larry: which shelf height for the new racks?" aria-label="Note or question for ' + esc(id) + '"></textarea><div class="wh-drawer-a"><button type="submit" class="btn btn-sm btn-ghost">Save local draft</button><button type="button" class="btn btn-sm btn-primary" data-drawer-send>Save + Send to Ask AJ AI</button></div><p class="wh-fine">Saved only in this browser (LOCAL DRAFT). The live Sheet changes only after AJ approves the update via Grok Bot.</p></form>';
  }
  function card(t) {
    return '<article class="wh-card" data-tid="' + esc(t.id) + '"><div class="wh-card-h"><span class="wh-id mono">' + esc(t.id) + '</span>' + pillS(t) + '</div>' +
      '<h4 class="wh-title">' + (t.title ? esc(t.title) : '<span class="wh-private">Title kept private in the public feed</span>') + '</h4>' +
      '<dl class="wh-meta"><div><dt>Priority</dt><dd class="' + (unset(t.priority) ? 'wh-unset' : isHigh(t) ? 'wh-hi' : '') + '">' + esc(t.priority) + '</dd></div><div><dt>Due</dt><dd class="' + (unset(t.due) ? 'wh-unset' : '') + '">' + esc(t.due) + '</dd></div><div><dt>Owner</dt><dd>' + esc(t.owner) + '</dd></div>' + (t.zone ? '<div><dt>Zone</dt><dd>' + esc(t.zone) + '</dd></div>' : '') + '</dl>' +
      '<div class="wh-notes"><div><span class="wh-nl mono">LARRY’S NOTES</span>' + (t.notes.length ? '<ul>' + t.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '<p class="wh-none">None synced yet</p>') + '</div>' +
      '<div><span class="wh-nl mono">QUESTIONS / NUANCES</span>' + (t.questions.length ? '<ul class="wh-q">' + t.questions.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '<p class="wh-none">None flagged</p>') + '</div></div>' +
      draftList(t.id) +
      '<button type="button" class="wh-add" data-drawer-toggle="' + esc(t.id) + '" aria-expanded="' + (openDrawer === t.id) + '">+ Note / Question</button>' + drawer(t.id) + '</article>';
  }
  function renderBoard() {
    if (!ops) return;
    var D = liveData(), box = $('#whBoard'), qbox = $('#whQuestions');
    if (!box) return;
    if (!D || !D.lanes || !D.lanes.warehouse) {
      var st = window.AJW_LIVE && window.AJW_LIVE.status;
      box.innerHTML = '<div class="wh-loading"><span class="wh-spin" aria-hidden="true"></span>' + (st === 'err' ? 'Live feed failed to load — nothing is shown instead of guessing.' : (window.AJWT && window.AJWT.mode && window.AJWT.mode() !== 'live') ? 'Unlock with your PIN to load the live board.' : 'Loading the live Warehouse board…') + '</div>';
      if (qbox) qbox.innerHTML = ''; return;
    }
    body.classList.add('wh-v3');
    var w = D.lanes.warehouse, T = (w.tickets || []).map(function (t) { return norm(t, w); });
    var C = { todo: [], prog: [], done: [] }; T.forEach(function (t) { C[t.col].push(t); });
    var V = T.filter(pass), VC = { todo: [], prog: [], done: [] }; V.forEach(function (t) { VC[t.col].push(t); });
    var link = ((D.drive_links || {}).warehouse || [])[0], sc = w.sheet_check;
    // questions spotlight
    if (qbox) {
      var Q = []; T.forEach(function (t) { t.questions.forEach(function (q) { Q.push({ id: t.id, q: q, local: false }); }); });
      var LQ = drafts().filter(function (x) { return x.kind === 'Question'; });
      qbox.innerHTML = '<div class="wh-qcard"><div class="wh-qh"><div><p class="wh-eyebrow mono">LIVE · FROM THE WAREHOUSE SHEET</p><h3>Questions &amp; Nuances <span class="serif">from Larry</span></h3></div><span class="wh-qcount mono' + (Q.length ? ' is-hot' : '') + '">' + Q.length + ' OPEN</span></div>' +
        (Q.length ? '<ul class="wh-qlist">' + Q.map(function (x) { return '<li><a href="#" data-jump-ticket="' + esc(x.id) + '" class="wh-id mono">' + esc(x.id) + '</a><span>' + esc(x.q) + '</span><button type="button" class="btn btn-sm btn-ghost" data-answer="' + esc(x.id) + '" data-q="' + esc(x.q) + '">Answer via Ask AJ AI</button></li>'; }).join('') + '</ul>'
          : '<p class="wh-qempty">No open questions flagged by Larry in the last sync' + (sc && sc.observed_label ? ' (' + esc(sc.observed_label) + ')' : '') + ' — use <b>“+ Note / Question”</b> on any ticket, or add a <b>Larry Questions</b> column in the Warehouse Sheet so they show up here automatically.</p>') +
        (LQ.length ? '<div class="wh-qlocal"><span class="wh-tag wh-tag-local mono">LOCAL DRAFT</span> ' + LQ.length + ' question' + (LQ.length > 1 ? 's' : '') + ' logged in this browser, not yet on the Sheet: ' + LQ.map(function (x) { return '<b>' + esc(x.ticket) + '</b> “' + esc(x.text.slice(0, 70)) + '”'; }).join(' · ') + '</div>' : '') +
        '<div class="wh-qlog"><button type="button" class="btn btn-sm btn-primary" data-qlog-open>+ Log Note / Question</button>' + (link ? '<a class="btn btn-sm btn-ghost" href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">Open Warehouse Sheet ↗</a>' : '') + '</div>' +
        '<form class="wh-qform" data-qlog-form hidden><select aria-label="Ticket">' + T.map(function (t) { return '<option>' + esc(t.id) + '</option>'; }).join('') + '<option value="General">General (no ticket)</option></select><select aria-label="Type"><option>Question</option><option>Note</option></select><input type="text" maxlength="300" placeholder="What does Larry need to know or ask?" aria-label="Note or question"><button type="submit" class="btn btn-sm btn-ghost">Save local draft</button><button type="button" class="btn btn-sm btn-primary" data-qlog-send>Save + Send</button></form></div>';
    }
    var h = '<div class="wh-board-h"><div><p class="wh-eyebrow mono">LIVE BOARD · ' + esc(D.updated_at_label || '') + '</p><h3>Warehouse <span class="serif">Kanban.</span></h3></div>' +
      '<div class="wh-view" role="group" aria-label="Board view"><button type="button" class="ux-pill" data-wh-view="kanban" aria-pressed="' + (view === 'kanban') + '">Kanban</button><button type="button" class="ux-pill" data-wh-view="table" aria-pressed="' + (view === 'table') + '">Table</button></div></div>' +
      '<div class="ux-filter wh-filter"><label class="wh-q"><span class="sr-only">Search tickets</span><input type="search" data-wh-q placeholder="Search tickets, notes, owners…" value="' + esc(query) + '"></label><div class="ux-pills">' +
      [['*', 'All', T.length], ['aj', 'Needs AJ', T.filter(needsAJ).length], ['notes', 'Has Notes', T.filter(hasNotes).length], ['high', 'High Priority', T.filter(isHigh).length]].map(function (p) { return '<button type="button" class="ux-pill" data-wh-filt="' + p[0] + '" aria-pressed="' + (filt === p[0]) + '">' + p[1] + ' <b>' + p[2] + '</b></button>'; }).join('') + '</div></div>';
    if (view === 'kanban') {
      h += '<div class="wh-kanban">' + [['todo', 'To-Do', 'amber'], ['prog', 'In Progress', 'blue'], ['done', 'Done', 'emerald']].map(function (c) {
        var items = VC[c[0]];
        return '<section class="wh-col wh-col-' + c[0] + '" aria-label="' + c[1] + '"><header class="wh-col-h"><span class="wh-dot wh-' + c[2] + '"></span><h4>' + c[1] + '</h4><span class="wh-cnt wh-' + c[2] + ' mono">' + C[c[0]].length + '</span></header><div class="wh-col-b">' +
          (items.length ? items.map(card).join('') : '<div class="wh-col-empty">' + (C[c[0]].length ? 'No matches for this filter' : c[0] === 'todo' ? 'Nothing waiting' : c[0] === 'prog' ? 'Nothing in progress yet — when Larry sets a row to <b>In Progress</b> in the Sheet it moves here next sync.' : 'Nothing done yet — rows marked <b>Done</b> in the Sheet land here.') + '</div>') + '</div></section>';
      }).join('') + '</div>';
    } else {
      h += '<div class="tbl-wrap"><table class="wh-table"><caption class="sr-only">Warehouse tickets</caption><thead><tr><th>Ticket</th><th>Title</th><th>Status</th><th>Priority</th><th>Zone</th><th>Due</th><th>Owner</th><th>Larry’s notes</th><th>Questions</th></tr></thead><tbody>' +
        (V.length ? V.map(function (t) { return '<tr><td class="mono">' + esc(t.id) + '</td><td>' + (t.title ? esc(t.title) : '<span class="wh-private">Private</span>') + '</td><td>' + pillS(t) + '</td><td>' + esc(t.priority) + '</td><td>' + esc(t.zone || '—') + '</td><td>' + esc(t.due) + '</td><td>' + esc(t.owner) + '</td><td>' + (t.notes.length ? esc(t.notes.join(' · ')) : '<span class="wh-none">None synced</span>') + (myDrafts(t.id).length ? ' <span class="wh-tag wh-tag-local mono">+' + myDrafts(t.id).length + ' LOCAL</span>' : '') + '</td><td>' + (t.questions.length ? esc(t.questions.join(' · ')) : '<span class="wh-none">None</span>') + '</td></tr>'; }).join('') : '<tr><td colspan="9" class="wh-none">No tickets match this filter.</td></tr>') + '</tbody></table></div>';
    }
    h += '<div class="wh-recon">' + (sc ? '<span class="wh-st ' + (sc.matches_feed && sc.ids_match ? 'wh-st-done' : 'wh-st-todo') + ' mono">' + (sc.matches_feed && sc.ids_match ? 'RECONCILED' : 'MISMATCH') + '</span> Sheet check (read-only) ' + esc(sc.observed_label) + ': ' + sc.rows + ' rows · IDs ' + (sc.ids_match ? 'match' : 'do not match') + ' the feed.' : 'Sheet not cross-checked in this feed.') +
      ' <b>Needs dates:</b> priority set on ' + (w.priority_set || 0) + ' of ' + w.tickets_total + ', due date on ' + (w.due_set || 0) + ' of ' + w.tickets_total + '.' + (link ? ' <a href="' + esc(link.url) + '" target="_blank" rel="noopener noreferrer">Open live Sheet ↗</a>' : '') + '</div>';
    box.innerHTML = h;
  }
  function addDraft(ticket, kind, text) { text = String(text || '').trim(); if (!text) return null; var x = { key: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), ticket: ticket, kind: kind, text: text.slice(0, 300), at: etNow() }; var L = drafts(); L.push(x); lsSet(DRAFT_KEY, L); return x; }
  function draftText(x) { return 'Warehouse ' + (x.kind === 'Question' ? 'question from Larry' : 'note') + ' on ' + x.ticket + ': ' + x.text + ' — please add to the Larry ' + (x.kind === 'Question' ? 'Questions' : 'Notes') + ' column on the Warehouse board for my approval.'; }
  if (ops) {
    ops.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-wh-view]'))) { view = b.getAttribute('data-wh-view'); lsSet('ajw-wh-view', view); renderBoard(); return; }
      if ((b = e.target.closest('[data-wh-filt]'))) { filt = b.getAttribute('data-wh-filt'); renderBoard(); return; }
      if ((b = e.target.closest('[data-drawer-toggle]'))) { var id = b.getAttribute('data-drawer-toggle'); openDrawer = openDrawer === id ? null : id; renderBoard(); var f = $('[data-drawer-form="' + id + '"] textarea', ops); if (f) f.focus(); return; }
      if ((b = e.target.closest('[data-drawer-send]'))) { var fm = b.closest('form'); var x = saveDrawer(fm); if (x) handoff(draftText(x)); return; }
      if ((b = e.target.closest('[data-draft-send]'))) { var k = b.getAttribute('data-draft-send'), dx = drafts().filter(function (y) { return y.key === k; })[0]; if (dx) handoff(draftText(dx)); return; }
      if ((b = e.target.closest('[data-draft-del]'))) { var k2 = b.getAttribute('data-draft-del'); lsSet(DRAFT_KEY, drafts().filter(function (y) { return y.key !== k2; })); renderBoard(); return; }
      if ((b = e.target.closest('[data-qlog-open]'))) { var qf = $('[data-qlog-form]', ops); qf.hidden = !qf.hidden; if (!qf.hidden) $('input', qf).focus(); return; }
      if ((b = e.target.closest('[data-qlog-send]'))) { var x2 = saveQlog(b.closest('form')); if (x2) handoff(draftText(x2)); return; }
      if ((b = e.target.closest('[data-answer]'))) { handoff('Answer for Larry on ' + b.getAttribute('data-answer') + ' — his question: “' + b.getAttribute('data-q') + '”. My answer: '); return; }
      if ((b = e.target.closest('[data-jump-ticket]'))) { e.preventDefault(); var c = $('[data-tid="' + b.getAttribute('data-jump-ticket') + '"]', ops); if (c) { c.scrollIntoView({ behavior: 'smooth', block: 'center' }); c.classList.add('flash'); setTimeout(function () { c.classList.remove('flash'); }, 1300); } return; }
    });
    ops.addEventListener('submit', function (e) {
      var f = e.target;
      if (f.hasAttribute('data-drawer-form')) { e.preventDefault(); if (saveDrawer(f)) toast('Saved as LOCAL DRAFT in this browser.'); }
      if (f.hasAttribute('data-qlog-form')) { e.preventDefault(); if (saveQlog(f)) toast('Saved as LOCAL DRAFT in this browser.'); }
    });
    ops.addEventListener('input', function (e) { if (e.target.hasAttribute('data-wh-q')) { query = e.target.value.trim().toLowerCase(); var pos = e.target.selectionStart; renderBoard(); var n = $('[data-wh-q]', ops); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) {} } } });
  }
  function saveDrawer(f) { var id = f.getAttribute('data-drawer-form'), k = (f.querySelector('input[type=radio]:checked') || {}).value || 'Note', ta = f.querySelector('textarea'); var x = addDraft(id, k, ta.value); if (!x) { ta.focus(); toast('Type a note or question first.'); return null; } openDrawer = null; renderBoard(); return x; }
  function saveQlog(f) { var s = f.querySelectorAll('select'), i = f.querySelector('input'); var x = addDraft(s[0].value, s[1].value, i.value); if (!x) { i.focus(); toast('Type a note or question first.'); return null; } renderBoard(); return x; }

  /* =========================================================
     3. OPERATING STANDARDS & TRACKERS (local only)
     ========================================================= */
  var AREAS = ['Floors & Show-Floor Detailing', 'Lighting & AV Systems', 'HVAC & Humidity/Climate', 'Motorcycles & Vehicles', 'Art & Sculpture Care', 'Security, Cameras & Access', 'Loading Dock, Doors & Exterior'];
  var CAD = {
    Daily: ['Dust-mop show floor and walk lanes; spot-clean spills and tire marks', 'Lights-on walk: log any dead bulbs or flicker; power-on test projector/AV', 'Read thermostat + hygrometer (target 65–72°F, 40–55% RH); log out-of-range', 'Look under every bike/vehicle for drips; confirm battery tenders show green', 'Visual check of art and sculptures for damage, drips or direct sun', 'Review overnight camera alerts + access log; confirm doors locked/armed at close', 'Roll-up doors fully closed and sealed; trash out; quick exterior walk'],
    Weekly: ['Full mop or auto-scrub; detail turf, rugs and stair treads', 'Test exit and emergency lights; wipe projector intake and AV dust', 'Empty and rinse dehumidifier buckets; vacuum supply/return vents', 'Tire pressures on all bikes (incl. the MV Agusta) and vehicles; log tender voltage', 'Dry soft-brush/microfiber dust sculptures, frames and the dinosaur', 'Wipe camera lenses; confirm every view live and recordings retained', 'Check door tracks and weather seals; inspect pest bait stations'],
    Monthly: ['Inspect floor sealer/epoxy wear; deep-clean restrooms and grout', 'Replace failed bulbs to spec; re-check dimmer scenes', 'Inspect/replace HVAC filters; flush condensate lines', 'Start and run each bike ~15 min; check oil, coolant and brake fluid', 'Condition photo-log of key pieces; check for UV fading or humidity damage', 'Test alarm panel and sensors; audit access codes and key holders', 'Roll-up door safety-eye and auto-reverse test; exterior pest treatment'],
    Quarterly: ['Professional polish / re-seal of show floor as needed', 'Full fixture and AV audit; firmware and inventory refresh', 'HVAC professional service and coil cleaning', 'Fuel stabilizer for stored vehicles; tire and brake inspection', 'Conservator-grade check on high-value pieces; refresh insurance photos', 'Review camera coverage + retention; extinguisher and sprinkler tags current', 'Dock door spring/cable service; roof and gutter inspection']
  };
  function periodKey(p) {
    var t = etParts(), dt = new Date(Date.UTC(t.y, t.m - 1, t.d));
    if (p === 'Daily') return t.y + '-' + t.m + '-' + t.d;
    if (p === 'Weekly') { var day = (dt.getUTCDay() + 6) % 7; dt.setUTCDate(dt.getUTCDate() - day + 3); var fy = new Date(Date.UTC(dt.getUTCFullYear(), 0, 4)); return dt.getUTCFullYear() + '-W' + (1 + Math.round(((dt - fy) / 864e5 - 3 + (fy.getUTCDay() + 6) % 7) / 7)); }
    if (p === 'Monthly') return t.y + '-' + t.m;
    return t.y + '-Q' + (Math.floor((t.m - 1) / 3) + 1);
  }
  var cad = lsGet('ajw-wh-cad-tab', 'Daily');
  function chk() { return lsGet('ajw-wh-check-v1', {}); }
  function renderMaint() {
    var box = $('#whMaint'); if (!box) return;
    var C = chk(), pk = periodKey(cad), items = CAD[cad], done = items.filter(function (_, i) { return C[cad + '|' + pk + '|' + i]; }).length;
    box.innerHTML = '<div class="wh-tr-h"><div><span class="wh-tag wh-tag-std mono">OPERATING STANDARD</span><h4>Recurring Maintenance &amp; Visual Standards</h4></div><span class="wh-tag wh-tag-local mono">LOCAL CHECKLIST</span></div>' +
      '<div class="wh-tabs" role="tablist" aria-label="Cadence">' + Object.keys(CAD).map(function (k) { return '<button type="button" role="tab" class="ux-pill" data-cad="' + k + '" aria-selected="' + (k === cad) + '" aria-pressed="' + (k === cad) + '">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="wh-prog"><div class="wh-prog-t"><i style="width:' + Math.round(done / items.length * 100) + '%"></i></div><span class="mono">' + done + ' / ' + items.length + ' this ' + ({ Daily: 'day', Weekly: 'week', Monthly: 'month', Quarterly: 'quarter' })[cad] + ' · ' + pk + '</span></div>' +
      '<ul class="wh-checks">' + items.map(function (txt, i) { var on = !!C[cad + '|' + pk + '|' + i]; return '<li class="' + (on ? 'is-on' : '') + '"><label><input type="checkbox" data-chk="' + i + '"' + (on ? ' checked' : '') + '><span class="wh-area mono">' + esc(AREAS[i]) + '</span><span class="wh-ct">' + esc(txt) + '</span></label><button type="button" class="wh-link" data-chk-ticket="' + i + '">Create Ticket for Larry</button></li>'; }).join('') + '</ul>' +
      '<p class="wh-fine">Standards template, not live data. Ticks reset automatically each period and stay in this browser.</p>';
  }
  var SUP = [
    ['Detailing & Surface Care', [['Microfiber towels (plush + glass)', 'par 48'], ['Waterless wash / quick detailer', 'par 4 bottles'], ['Floor cleaner concentrate', 'par 2 gal'], ['Ammonia-free glass cleaner', 'par 4'], ['Soft dusting brushes (art-safe)', 'par 6']]],
    ['Lighting Bulbs & Fixtures', [['Spare LED lamps by type', 'par ≈10% of installed'], ['Projector lamp / filter set', 'par 1 set'], ['Fixture drivers & fuses', 'par 2 each']]],
    ['HVAC & Air Filters', [['HVAC filters (each size)', 'par 1 full change'], ['Dehumidifier filters', 'par 2'], ['Hygrometer / sensor batteries', 'par 4']]],
    ['Shop & Packing Supplies', [['Battery tender + leads', 'par 1 spare'], ['Oil, coolant & brake fluid for bikes', 'par 1 service each'], ['Moving blankets & stretch wrap', 'par 6 / 2 rolls'], ['Gaffer & painter’s tape', 'par 4 rolls'], ['Contractor bags', 'par 1 box']]],
    ['Restroom & Hospitality Stock', [['Toilet paper & paper towels', 'par 2 weeks'], ['Hand soap', 'par 4'], ['Water & electrolytes', 'par 2 cases'], ['Cups, napkins, trash liners', 'par 1 month']]]
  ];
  var SST = ['', 'Stocked', 'Low', 'Reorder'];
  function sup() { return lsGet('ajw-wh-sup-v1', {}); }
  function renderSup() {
    var box = $('#whSup'); if (!box) return;
    var S = sup(), cnt = { Stocked: 0, Low: 0, Reorder: 0 }, need = [];
    SUP.forEach(function (g, gi) { g[1].forEach(function (it, ii) { var v = S[gi + '.' + ii]; if (v) cnt[v]++; if (v === 'Low' || v === 'Reorder') need.push(it[0]); }); });
    box.innerHTML = '<div class="wh-tr-h"><div><span class="wh-tag wh-tag-std mono">OPERATING STANDARD</span><h4>Supplies &amp; Consumables · Par Levels</h4></div><span class="wh-tag wh-tag-local mono">LOCAL TRACKER</span></div>' +
      '<div class="wh-supsum mono"><span class="ok">' + cnt.Stocked + ' STOCKED</span><span class="lo">' + cnt.Low + ' LOW</span><span class="re">' + cnt.Reorder + ' REORDER</span>' + (need.length ? '<button type="button" class="btn btn-sm btn-primary" data-sup-all>Send ' + need.length + ' Reorder' + (need.length > 1 ? 's' : '') + ' to Larry</button>' : '') + '</div>' +
      SUP.map(function (g, gi) { return '<div class="wh-supg"><h5>' + esc(g[0]) + '</h5><ul>' + g[1].map(function (it, ii) { var k = gi + '.' + ii, v = S[k] || ''; return '<li><div class="wh-supi"><b>' + esc(it[0]) + '</b><span class="mono wh-dim">' + esc(it[1]) + '</span></div><div class="wh-supa"><button type="button" class="wh-sp wh-sp-' + (v ? v.toLowerCase() : 'none') + '" data-sup="' + k + '" title="Tap to cycle Stocked → Low → Reorder">' + (v || 'Not checked') + '</button>' + (v === 'Low' || v === 'Reorder' ? '<button type="button" class="wh-link" data-sup-send="' + k + '">Send Reorder to Larry</button>' : '') + '</div></li>'; }).join('') + '</ul></div>'; }).join('') +
      '<p class="wh-fine">Suggested par levels — adjust to the real inventory. Status lives in this browser; reorders go through Ask AJ AI as Needs Order tickets for AJ’s approval (nothing is purchased from this page).</p>';
  }
  var ZONES = [['Entry & Exterior', ['Front door', 'Exterior mural']], ['Lounge, Kitchen & Games', ['Family room', 'Kitchen', 'Ping-pong']], ['Service & Restrooms', ['Laundry', 'Bathroom lobby', 'Single WC', 'Multi-stall', 'Men’s room']], ['Gallery & Show Floor', ['Art passage', 'Turf entrance', 'Dinosaur', 'Behind dinosaur', 'Bar & hot tub']], ['Stairs & Mezzanine', ['Screen stairs', 'Screen landing', 'Rear passage', 'Bedroom stairs']], ['Office & Private Rooms', ['Raised office', 'Bedroom 3', 'Rear bedroom', 'Primary bedroom', 'Store (inferred)']]];
  function renderZones() {
    var box = $('#whZones'); if (!box) return;
    box.innerHTML = '<div class="wh-tr-h"><div><span class="wh-tag wh-tag-std mono">REFERENCE</span><h4>Zone Directory &amp; Larry Handoff</h4></div></div>' +
      '<p class="wh-fine" style="margin-top:0">Zones come from the 3D model’s Go to… list (layout estimated). Tap any place to jump there in the walkthrough.</p>' +
      '<div class="wh-zones">' + ZONES.map(function (z) { return '<div class="wh-zone"><h5>' + esc(z[0]) + '</h5><div>' + z[1].map(function (p) { return '<button type="button" class="wh-dchip" data-walk-dest="' + esc(p) + '">' + esc(p) + '</button>'; }).join('') + '</div></div>'; }).join('') + '</div>' +
      '<ol class="wh-flow"><li><b>Larry updates the Warehouse Sheet.</b> One row per ticket: ID · Title · Status (To-Do / In Progress / Done) · Priority · Zone · Due · Owner · Larry Notes · Larry Questions.</li><li><b>AJOS drains it one-way</b> into the sanitized live feed — this board never writes back.</li><li><b>This board sorts every row</b> into To-Do / In Progress / Done and surfaces Larry’s questions at the top.</li><li><b>AJ replies or adds work</b> with “+ Note / Question”, pins or checklists → Ask AJ AI → Grok Bot prepares the Sheet update for AJ’s approval.</li></ol>';
  }
  if (ops) {
    ops.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-cad]'))) { cad = b.getAttribute('data-cad'); lsSet('ajw-wh-cad-tab', cad); renderMaint(); return; }
      if ((b = e.target.closest('[data-chk-ticket]'))) { var i = +b.getAttribute('data-chk-ticket'); handoff('Create Warehouse ticket for Larry (' + cad + ' standard · ' + AREAS[i] + '): ' + CAD[cad][i] + '. Add to the Warehouse board as To-Do.'); return; }
      if ((b = e.target.closest('[data-sup]'))) { var S = sup(), k = b.getAttribute('data-sup'); S[k] = SST[(SST.indexOf(S[k] || '') + 1) % SST.length]; if (!S[k]) delete S[k]; lsSet('ajw-wh-sup-v1', S); renderSup(); return; }
      if ((b = e.target.closest('[data-sup-send]'))) { var p = b.getAttribute('data-sup-send').split('.'), it = SUP[+p[0]][1][+p[1]], st = sup()[b.getAttribute('data-sup-send')]; handoff('We need to order ' + it[0] + ' for the warehouse (' + st + ', ' + it[1] + '). Larry: please add a Needs Order ticket.'); return; }
      if ((b = e.target.closest('[data-sup-all]'))) { var S2 = sup(), need = []; SUP.forEach(function (g, gi) { g[1].forEach(function (it, ii) { var v = S2[gi + '.' + ii]; if (v === 'Low' || v === 'Reorder') need.push(it[0] + ' (' + v + ')'); }); }); handoff('We need to order for the warehouse: ' + need.join('; ') + '. Larry: please add Needs Order tickets.'); return; }
    });
    ops.addEventListener('change', function (e) {
      var c = e.target.closest('[data-chk]'); if (!c) return;
      var C = chk(), k = cad + '|' + periodKey(cad) + '|' + c.getAttribute('data-chk'); if (c.checked) C[k] = etNow(); else delete C[k]; lsSet('ajw-wh-check-v1', C); renderMaint();
    });
  }

  function all() { renderBoard(); renderMaint(); renderSup(); renderZones(); }
  d.addEventListener('ajw:live', function () { setTimeout(renderBoard, 30); });
  d.addEventListener('ajw:mode', function () { setTimeout(renderBoard, 30); });
  var wasLocked = d.documentElement.classList.contains('ajw-locked');
  new MutationObserver(function () { var l = d.documentElement.classList.contains('ajw-locked'); if (l !== wasLocked) { wasLocked = l; setTimeout(renderBoard, 30); } }).observe(d.documentElement, { attributes: true, attributeFilter: ['class'] });
  all();
})();
