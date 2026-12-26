/* AJ World · Dynamic status controls (Open → In Progress → Closed) · v5 Dec 25 2026
   Additive: enhances existing status pills on Home (Today queue + Decisions awaiting AJ) and exposes
   window.AJWStatus for /chaos-capital/. Changes live in this browser (localStorage) and are marked LOCAL;
   "Sync via Ask AJ AI" pre-fills the Ask AJ AI bar so a bot can write the change back to AJOS. */
(function () {
  'use strict';
  var d = document, KEY = 'ajw-status-v1';
  var ST = [['open', 'Open'], ['in-progress', 'In Progress'], ['closed', 'Closed']];
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} }
  var store = load();
  (function () { if (d.getElementById('sc-style')) return; var st = d.createElement('style'); st.id = 'sc-style'; st.textContent = ".sc{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px;max-width:100%}\n.sc-seg{display:inline-flex;border:1px solid var(--line2);border-radius:999px;background:rgba(255,255,255,.03);padding:2px;max-width:100%}\n.sc-opt{appearance:none;border:0;background:transparent;color:var(--muted);font:600 11.5px/1 var(--sans);letter-spacing:.01em;padding:6px 9px;border-radius:999px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;white-space:nowrap;min-height:28px;transition:background .15s,color .15s}\n.sc-opt:hover{color:var(--text)}\n.sc-opt:focus-visible{outline:2px solid var(--accent);outline-offset:1px}\n.sc-dot{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.55}\n.sc-opt.sc-open[aria-checked=true]{background:rgba(240,166,90,.18);color:#F6C38C;box-shadow:inset 0 0 0 1px rgba(240,166,90,.45)}\n.sc-opt.sc-in-progress[aria-checked=true]{background:rgba(125,166,255,.18);color:#A9C3FF;box-shadow:inset 0 0 0 1px rgba(125,166,255,.45)}\n.sc-opt.sc-closed[aria-checked=true]{background:rgba(111,212,176,.16);color:#8BE3C4;box-shadow:inset 0 0 0 1px rgba(111,212,176,.45)}\n.sc-opt[aria-checked=true] .sc-dot{opacity:1}\n.sc-local{display:inline-flex;align-items:center;gap:4px;font-size:10px;letter-spacing:.08em;color:var(--accent)}\n.sc-local i,.sc-loc i{width:6px;height:6px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px var(--accent-a);display:inline-block}\n.sc-local[hidden],.sc-sync[hidden]{display:none}\n.sc-sync,.sc-reset{appearance:none;border:1px solid rgba(217,183,126,.35);background:var(--accent-a);color:var(--accent-2);font-size:10.5px;letter-spacing:.04em;border-radius:999px;padding:5px 9px;cursor:pointer;white-space:nowrap}\n.sc-sync:hover,.sc-reset:hover{border-color:var(--accent)}\n.sc-reset{background:transparent;color:var(--muted);border-color:var(--line2)}\n.sc-bar{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px}\n.sc-cnt{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted);border:1px solid var(--line2);border-radius:999px;padding:3px 10px}\n.sc-cnt b{font-variant-numeric:tabular-nums;font-size:13px}\n.sc-cnt.sc-open b{color:#F6C38C}.sc-cnt.sc-in-progress b{color:#A9C3FF}.sc-cnt.sc-closed b{color:#8BE3C4}\n.sc-cnt.sc-loc{color:var(--accent);border-color:rgba(217,183,126,.35);font-size:10.5px;letter-spacing:.06em}\n.q-meta>div:has(.sc){grid-column:1/-1}\n.q-item[data-sc-item=closed] .t{text-decoration:line-through;text-decoration-color:rgba(139,227,196,.6);color:var(--muted)}\n.q-item[data-sc-item=in-progress]{border-color:rgba(125,166,255,.35)}\n.q-item[data-sc-item=closed]{border-color:rgba(111,212,176,.3);opacity:.85}\n[data-ask-dock].sc-flash .ask-bar{box-shadow:0 0 0 2px var(--accent),0 16px 48px rgba(0,0,0,.55)}\n@media (max-width:420px){.sc-opt{padding:6px 7px;font-size:11px}}"; d.head.appendChild(st); })();
  function etNow() { try { return new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date()) + ' ET'; } catch (e) { return new Date().toISOString(); } }
  function label(s) { for (var i = 0; i < ST.length; i++) if (ST[i][0] === s) return ST[i][1]; return 'Open'; }
  function norm(s) { s = String(s || '').toLowerCase().replace(/[_\s]+/g, '-'); if (/progress|working|pending-review/.test(s)) return 'in-progress'; if (/done|closed|complete|exited|resolved/.test(s)) return 'closed'; return 'open'; }
  function hash(s) { var h = 5381; s = String(s); for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function get(key, def) { var e = store[key]; return e ? e.s : norm(def); }
  function isLocal(key) { return !!store[key]; }
  function set(key, s, meta) {
    s = norm(s); var prev = store[key];
    if (meta && meta.def && norm(meta.def) === s && prev) delete store[key];
    else store[key] = { s: s, at: etNow(), title: (meta && meta.title) || (prev && prev.title) || key };
    save(store); refresh(key);
    d.dispatchEvent(new CustomEvent('ajw:status', { detail: { key: key, status: s, title: (meta && meta.title) || '' } }));
  }
  function askPrefill(text) {
    text = String(text).replace(/\s+/g, ' ').trim().slice(0, 400);
    var inp = d.querySelector('[data-ask-input]');
    if (!inp) { try { navigator.clipboard.writeText(text); } catch (e) {} return false; }
    inp.value = text; inp.dispatchEvent(new Event('input', { bubbles: true }));
    try { inp.focus({ preventScroll: true }); } catch (e) { inp.focus(); }
    var dock = inp.closest('[data-ask-dock]'); if (dock) { dock.classList.add('sc-flash'); setTimeout(function () { dock.classList.remove('sc-flash'); }, 1200); }
    return true;
  }
  function syncText(key, title, s) { return 'Update status in AJOS: "' + title + '" → ' + label(s) + ' (changed on ajworld.ai ' + ((store[key] && store[key].at) || etNow()) + ')'; }
  /* control markup */
  function control(key, title, def, opts) {
    var s = get(key, def), loc = isLocal(key), compact = opts && opts.compact;
    return '<span class="sc" data-sc-key="' + esc(key) + '" data-sc-title="' + esc(title) + '" data-sc-def="' + esc(norm(def)) + '" data-sc-status="' + s + '">' +
      '<span class="sc-seg" role="radiogroup" aria-label="Status for ' + esc(title) + '">' +
      ST.map(function (x) { return '<button type="button" class="sc-opt sc-' + x[0] + '" role="radio" aria-checked="' + (x[0] === s) + '" data-sc-set="' + x[0] + '">' + (compact ? '<span class="sc-dot" aria-hidden="true"></span><span class="sc-l">' + x[1] + '</span>' : x[1]) + '</button>'; }).join('') +
      '</span><span class="sc-local mono" ' + (loc ? '' : 'hidden') + ' title="Changed in this browser only — not yet synced to AJOS"><i aria-hidden="true"></i>LOCAL</span>' +
      '<button type="button" class="sc-sync mono" data-sc-sync ' + (loc ? '' : 'hidden') + ' title="Pre-fill Ask AJ AI with this status change">⇄ Sync via Ask AJ AI</button></span>';
  }
  function refresh(key) {
    Array.prototype.forEach.call(d.querySelectorAll('.sc[data-sc-key]'), function (n) {
      if (key && n.getAttribute('data-sc-key') !== key) return;
      var k = n.getAttribute('data-sc-key'), s = get(k, n.getAttribute('data-sc-def')), loc = isLocal(k);
      n.setAttribute('data-sc-status', s);
      Array.prototype.forEach.call(n.querySelectorAll('[data-sc-set]'), function (b) { b.setAttribute('aria-checked', String(b.getAttribute('data-sc-set') === s)); });
      n.querySelector('.sc-local').hidden = !loc; n.querySelector('[data-sc-sync]').hidden = !loc;
      var item = n.closest('.q-item'); if (item) item.setAttribute('data-sc-item', s);
    });
    counters();
  }
  function counts(scope) {
    var c = { open: 0, 'in-progress': 0, closed: 0 };
    Array.prototype.forEach.call((scope || d).querySelectorAll('.sc[data-sc-key]'), function (n) { if (n.closest('[data-sc-ignore]')) return; c[n.getAttribute('data-sc-status')]++; });
    return c;
  }
  function counters() {
    Array.prototype.forEach.call(d.querySelectorAll('[data-sc-counts]'), function (bar) {
      var scope = bar.getAttribute('data-sc-counts') ? d.querySelector(bar.getAttribute('data-sc-counts')) : (bar.closest('section') || d);
      var c = counts(scope), n = 0; Array.prototype.forEach.call((scope || d).querySelectorAll('.sc[data-sc-key]'), function (x) { if (isLocal(x.getAttribute('data-sc-key'))) n++; });
      bar.innerHTML = '<span class="sc-cnt sc-open"><b>' + c.open + '</b> Open</span><span class="sc-cnt sc-in-progress"><b>' + c['in-progress'] + '</b> In Progress</span><span class="sc-cnt sc-closed"><b>' + c.closed + '</b> Closed</span>' +
        (n ? '<span class="sc-cnt sc-loc mono"><i aria-hidden="true"></i>' + n + ' LOCAL</span><button type="button" class="sc-reset mono" data-sc-reset>Reset local</button>' : '');
    });
    d.dispatchEvent(new CustomEvent('ajw:status-counts'));
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sc-set]');
    if (b) { var n = b.closest('.sc'); set(n.getAttribute('data-sc-key'), b.getAttribute('data-sc-set'), { title: n.getAttribute('data-sc-title'), def: n.getAttribute('data-sc-def') }); return; }
    var y = e.target.closest('[data-sc-sync]');
    if (y) { var m = y.closest('.sc'), k = m.getAttribute('data-sc-key'); askPrefill(syncText(k, m.getAttribute('data-sc-title'), get(k, m.getAttribute('data-sc-def')))); return; }
    var r = e.target.closest('[data-sc-reset]');
    if (r) { var scope = r.closest('[data-sc-counts]'); var sel = scope && scope.getAttribute('data-sc-counts'); var root = sel ? d.querySelector(sel) : (r.closest('section') || d);
      Array.prototype.forEach.call(root.querySelectorAll('.sc[data-sc-key]'), function (x) { delete store[x.getAttribute('data-sc-key')]; }); save(store); refresh(); d.dispatchEvent(new CustomEvent('ajw:status', { detail: { reset: true } })); }
  });
  /* keyboard: arrows move inside a segmented control */
  d.addEventListener('keydown', function (e) {
    var b = e.target.closest && e.target.closest('[data-sc-set]'); if (!b || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    var opts = Array.prototype.slice.call(b.parentNode.querySelectorAll('[data-sc-set]')), i = opts.indexOf(b) + (e.key === 'ArrowRight' ? 1 : -1);
    if (opts[i]) { e.preventDefault(); opts[i].click(); var n = d.querySelector('.sc[data-sc-key="' + b.closest('.sc').getAttribute('data-sc-key') + '"] [data-sc-set="' + opts[i].getAttribute('data-sc-set') + '"]'); if (n) n.focus(); }
  });
  /* Home enhancer: replace read-only status pills in the Today queue + Decisions awaiting AJ */
  var route = d.body.getAttribute('data-route') || '';
  function enhanceHome() {
    var sec = d.querySelector('[data-truth-today]'); if (!sec) return;
    var pills = sec.querySelectorAll('.q-item .st-txt:not([data-sc-done])'); if (!pills.length) return;
    Array.prototype.forEach.call(pills, function (p) {
      p.setAttribute('data-sc-done', '');
      var item = p.closest('.q-item'), card = p.closest('.t-card'), t = item.querySelector('.t'), title = t ? t.textContent.replace(/\s+/g, ' ').trim() : 'Item';
      var group = card && card.classList.contains('q-card') ? 'today' : 'decision';
      var cls = (p.className.match(/st-([\w-]+)/) || [])[1] || 'open', def = cls === 'done' ? 'closed' : 'open';
      var key = 'home:' + group + ':' + hash(title);
      var wrap = d.createElement('span'); wrap.innerHTML = control(key, title, def, { compact: true });
      p.replaceWith(wrap.firstChild);
    });
    Array.prototype.forEach.call(sec.querySelectorAll('.t-card'), function (card) {
      if (!card.querySelector('.sc[data-sc-key]') || card.querySelector('[data-sc-counts]')) return;
      if (!card.id) card.id = 'sc-card-' + Math.random().toString(36).slice(2, 8);
      var bar = d.createElement('div'); bar.className = 'sc-bar'; bar.setAttribute('data-sc-counts', '#' + card.id); bar.setAttribute('aria-live', 'polite');
      var head = card.querySelector('.card-head'); if (head) head.after(bar); else card.prepend(bar);
    });
    refresh();
  }
  var pend = 0;
  function sched() { if (pend) return; pend = requestAnimationFrame(function () { pend = 0; if (route === 'home') enhanceHome(); }); }
  new MutationObserver(sched).observe(d.body, { childList: true, subtree: true });
  d.addEventListener('ajw:live', sched); d.addEventListener('ajw:mode', sched);
  window.addEventListener('storage', function (e) { if (e.key === KEY) { store = load(); refresh(); } });
  sched();
  window.AJWStatus = { STATES: ST, get: get, set: set, isLocal: isLocal, control: control, counts: counts, label: label, norm: norm, askPrefill: askPrefill, refresh: refresh, entry: function (k) { return store[k] || null; } };
})();
