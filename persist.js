/* AJ World · Save / Undo state machine (staging, Dec 24 2026)
   States: idle → pending → saved | failed  (+ undo: saved → pending → undone | failed)
   Persistence modes:
     LOCAL PREVIEW  – default everywhere. Writes this browser's localStorage only. Nothing reaches AJOS.
     STAGING ENDPOINT – only on localhost/127.0.0.1 when a test endpoint is configured
                        (?ajwEndpoint=/qa-api or localStorage 'ajw-staging-endpoint'). Used by QA with
                        synthetic fixtures. Never honoured on a public host.
   Production two-way saves are BLOCKED until an authenticated backend/webhook is approved. */
(function () {
  'use strict';
  var d = document;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var LOCALHOST = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  function endpoint() {
    if (!LOCALHOST) return null;
    var q = null; try { q = new URLSearchParams(location.search).get('ajwEndpoint'); } catch (e) {}
    if (q) { try { localStorage.setItem('ajw-staging-endpoint', q); } catch (e) {} return q; }
    try { return localStorage.getItem('ajw-staging-endpoint') || null; } catch (e) { return null; }
  }
  function modeLabel() { return endpoint() ? 'STAGING ENDPOINT (synthetic fixtures)' : 'LOCAL PREVIEW'; }

  var bar = null, cur = null, seq = 0;
  function ensureBar() {
    if (bar) return bar;
    bar = d.createElement('div');
    bar.className = 'sv-bar';
    bar.setAttribute('role', 'status');
    bar.setAttribute('aria-live', 'polite');
    bar.setAttribute('data-sv-bar', '');
    bar.hidden = true;
    d.body.appendChild(bar);
    bar.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sv]'); if (!b || !cur) return;
      var a = b.getAttribute('data-sv');
      if (a === 'undo') undo(cur); else if (a === 'retry') { if (cur.retryUndo) { cur.retryUndo = false; cur.state = 'saved'; undo(cur); } else run(cur); } else if (a === 'copy') copy(cur); else if (a === 'close') { bar.hidden = true; }
    });
    return bar;
  }
  var IC = { pending: '…', saved: '✓', failed: '✕', undone: '↺', idle: '' };
  function paint(op, state, msg) {
    op.state = state;
    var b = ensureBar(); b.hidden = false;
    b.setAttribute('data-state', state);
    var local = !op.ep;
    var html = '<span class="sv-ic" aria-hidden="true">' + IC[state] + '</span><span class="sv-txt"><b class="mono">' + state.toUpperCase() + '</b> · ' + esc(msg) + '</span>' +
      '<span class="pv ' + (local ? 'pv-local' : 'pv-unverified') + ' mono"><span class="pv-ic" aria-hidden="true">' + (local ? '◐' : '?') + '</span>' + esc(local ? 'LOCAL PREVIEW' : 'STAGING ENDPOINT') + '</span><span class="sv-acts">';
    if (state === 'saved') html += '<button type="button" class="btn btn-sm" data-sv="undo">Undo</button>';
    if (state === 'failed') html += '<button type="button" class="btn btn-sm btn-primary" data-sv="retry">Retry</button>';
    if ((state === 'saved' || state === 'failed') && op.copyText) html += '<button type="button" class="btn btn-sm" data-sv="copy">Copy for Grok Bot</button>';
    html += '<button type="button" class="btn btn-sm sv-x" data-sv="close" aria-label="Dismiss save status">×</button></span>';
    b.innerHTML = html;
    if (op.onState) try { op.onState(state, msg); } catch (e) {}
    d.dispatchEvent(new CustomEvent('ajw:save', { detail: { id: op.id, kind: op.kind, state: state, mode: local ? 'local' : 'endpoint' } }));
  }
  function post(op, verb) {
    return fetch(op.ep + '/' + op.kind, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ op: verb, id: op.id, record: op.record }) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json().catch(function () { return {}; }); });
  }
  function run(op) {
    paint(op, 'pending', 'Saving ' + op.label + '…');
    try { op.apply(); } catch (e) {}
    if (!op.ep) {
      setTimeout(function () { if (op.state === 'pending') paint(op, 'saved', op.label + ' — saved in this browser only, not in AJOS.' + (op.copyText ? ' Copy it to Grok Bot to save for real.' : '')); }, 180);
      return;
    }
    post(op, 'save').then(function () { paint(op, 'saved', op.label + ' — saved to the staging endpoint.'); },
      function (e) { try { op.revert(); } catch (x) {} paint(op, 'failed', op.label + ' — not saved (' + e.message + '). Change rolled back.'); });
  }
  function undo(op) {
    if (op.state !== 'saved') return;
    paint(op, 'pending', 'Undoing ' + op.label + '…');
    if (!op.ep) { try { op.revert(); } catch (e) {} paint(op, 'undone', op.label + ' — undone.'); return; }
    post(op, 'undo').then(function () { try { op.revert(); } catch (e) {} paint(op, 'undone', op.label + ' — undone on the staging endpoint.'); },
      function (e) { op.state = 'saved'; paint(op, 'failed', 'Undo failed (' + e.message + '); ' + op.label + ' is still saved.'); op.retryUndo = true; });
  }
  function copy(op) {
    var t = op.copyText; if (!t) return;
    function ok() { var s = bar.querySelector('[data-sv="copy"]'); if (s) s.textContent = '✓ Copied'; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, fb); else fb();
    function fb() { var ta = d.createElement('textarea'); ta.value = t; d.body.appendChild(ta); ta.select(); try { d.execCommand('copy'); ok(); } catch (e) {} ta.remove(); }
  }
  /* commit({kind, label, record, apply, revert, copyText, onState}) */
  function commit(o) {
    var op = { id: 'op-' + Date.now() + '-' + (++seq), kind: o.kind, label: o.label, record: o.record || {}, apply: o.apply || function () {}, revert: o.revert || function () {}, copyText: o.copyText || '', onState: o.onState, ep: endpoint(), state: 'idle' };
    cur = op; run(op); return op;
  }
  window.AJWPersist = { commit: commit, endpoint: endpoint, modeLabel: modeLabel, current: function () { return cur; },
    productionWrites: 'BLOCKED · needs an authenticated backend/webhook (not configured)' };
})();
