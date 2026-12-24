/* AJ World · Ask AJ AI — persistent bottom voice + text bar (staging, Dec 24 2026)
   - Pinned dock on every tab with a tab-aware lane chip ("Ask AJ AI · Warehouse", …)
   - Web Speech API mic (SpeechRecognition / webkitSpeechRecognition) with listening pulse; falls back to typing
   - Client-side parser -> structured command { lane, intent, text, needs_order, kpis, timestamp }
   - If window.AJWORLD_API_BASE is configured: POST <base>/api/command (authenticated private backend)
   - If not configured (current static host): shows the parsed command honestly and offers
     "Copy Command for Grok Bot". Nothing is written anywhere from this page. */
(function () {
  'use strict';
  var d = document, body = d.body;
  var route = body.getAttribute('data-route') || 'home';
  var LANES = { home: ['home', 'Home'], wellness: ['wellness', 'Wellness'], warehouse: ['warehouse', 'Warehouse'], 'chaos-capital': ['chaos_capital', 'Chaos Capital'], legal: ['legal', 'Legal'], network: ['network', 'Network'], social: ['social', 'Social'] };
  var laneInfo = LANES[route] || ['home', 'Home'];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- parser ---------- */
  var LANE_WORDS = [
    ['warehouse', /\b(warehouse|dock|pallet|forklift|bay door|loading|inventory|larry)\b/i],
    ['wellness', /\b(workout|gym|diet|cardio|peptides?|testosterone|supplements?|sleep|hydrat\w*|wellness|training|cold plunge|sauna)\b/i],
    ['chaos_capital', /\b(chaos capital|portfolio|data ?rooms?|diligence|wave \d|batch \d)\b/i],
    ['legal', /\b(legal|counsel|lawyer|attorney|docusign|equity matter|evidence)\b/i],
    ['network', /\b(network|contacts?|follow[- ]?ups?|intros?|tier [abc])\b/i],
    ['social', /\b(social|dating|date night)\b/i]
  ];
  var KPI_WORDS = [['workout', /\b(workout|gym|trained|lift\w*)\b/i], ['diet', /\b(diet|ate clean|nutrition)\b/i], ['cardio', /\b(cardio|run|ran|running|bike|cycling|swim\w*)\b/i], ['peptides_test', /\b(peptides?|testosterone|trt)\b/i], ['supplements', /\b(supplements?|vitamins?)\b/i]];
  var ORDER_RE = /\b(order|orders|ordered|ordering|re-?order|buy|buying|purchase|purchasing|restock|restocking)\b|\bneeds? ordering\b|\brunning (low|out)\b|\bout of\b|\blow on\b/i;
  function parse(text, tabLane) {
    var t = String(text || '').trim();
    var lane = tabLane || 'home', laneSource = 'tab';
    if (lane === 'home') {
      for (var i = 0; i < LANE_WORDS.length; i++) if (LANE_WORDS[i][1].test(t)) { lane = LANE_WORDS[i][0]; laneSource = 'text'; break; }
    }
    var needs_order = ORDER_RE.test(t);
    var kpis = KPI_WORDS.filter(function (k) { return k[1].test(t); }).map(function (k) { return k[0]; });
    var intent;
    if (lane === 'warehouse') intent = needs_order ? 'warehouse_needs_order' : /\b(ticket|add|create|log|new task|task)\b/i.test(t) ? 'warehouse_ticket' : /\?$|^(what|which|show|list|how many|status)\b/i.test(t) ? 'warehouse_status' : 'warehouse_ticket';
    else if (lane === 'wellness') intent = 'wellness_checkin';
    else if (lane === 'chaos_capital') intent = 'chaos_capital_request';
    else if (lane === 'legal') intent = 'legal_request';
    else if (lane === 'network') intent = 'network_request';
    else if (lane === 'social') intent = 'social_request';
    else intent = needs_order ? 'warehouse_needs_order' : /^(what|which|show|list|how|status)\b|\?$/i.test(t) ? 'question' : 'general_request';
    if (intent === 'warehouse_needs_order' && lane === 'home') { lane = 'warehouse'; laneSource = 'text'; }
    return { lane: lane, intent: intent, text: t, needs_order: needs_order, kpis: kpis, timestamp: new Date().toISOString(), lane_source: laneSource };
  }
  var INTENT_LABEL = { warehouse_needs_order: 'Warehouse Ticket', warehouse_ticket: 'Warehouse Ticket', warehouse_status: 'Warehouse Status', wellness_checkin: 'Wellness Check-in', chaos_capital_request: 'Chaos Capital Request', legal_request: 'Legal Request', network_request: 'Network Request', social_request: 'Social Request', question: 'Question', general_request: 'Request' };
  function summary(p) {
    var s = (INTENT_LABEL[p.intent] || p.intent) + ' · Needs Order: ' + p.needs_order;
    if (p.lane === 'wellness' && p.kpis.length) s += ' · KPIs: ' + p.kpis.join(', ');
    return s;
  }
  function grokText(p) {
    var L = { warehouse: 'Warehouse', wellness: 'Wellness', chaos_capital: 'Chaos Capital', legal: 'Legal', network: 'Network', social: 'Social', home: 'Home' }[p.lane] || p.lane;
    return 'Ask AJ AI command for Grok Bot (' + L + '):\n' +
      '- Lane: ' + p.lane + '\n- Intent: ' + p.intent + '\n- Text: ' + p.text + '\n- Needs Order: ' + p.needs_order + '\n- KPIs: ' + (p.kpis.length ? p.kpis.join(', ') : 'none') + '\n- Timestamp: ' + p.timestamp + '\n' +
      (p.lane === 'warehouse' ? 'Please check the Warehouse board for duplicates and prepare the ticket' + (p.needs_order ? ' flagged Needs Order' : '') + ' for my approval before writing it to the shared Sheet.' : 'Please handle this in Grok Bot chat; any write needs my approval.');
  }

  /* ---------- dock ---------- */
  var MIC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6"/></svg>';
  var SEND = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var dock = d.createElement('div');
  dock.className = 'ask-dock';
  dock.id = 'askAj';
  dock.setAttribute('data-ask-dock', '');
  dock.setAttribute('role', 'region');
  dock.setAttribute('aria-label', 'Ask AJ AI');
  dock.innerHTML =
    '<div class="ask-tray" data-ask-tray hidden role="status" aria-live="polite"></div>' +
    '<form class="ask-bar" data-ask-form autocomplete="off">' +
      '<span class="ask-chip mono" data-ask-chip>Ask AJ AI · ' + esc(laneInfo[1]) + '</span>' +
      '<button type="button" class="ask-mic" data-ask-mic aria-label="Speak to Ask AJ AI" aria-pressed="false" title="Speak">' + MIC + '</button>' +
      '<input class="ask-input" data-ask-input type="text" maxlength="400" enterkeyhint="send" aria-label="Ask AJ AI command" placeholder="' + esc(route === 'warehouse' ? 'Say or type e.g. “we need to order new dock rollers”' : 'Ask AJ AI · ' + laneInfo[1] + ' — speak or type') + '">' +
      '<button type="submit" class="ask-send" data-ask-send aria-label="Send to Ask AJ AI">' + SEND + '<span class="ask-send-txt">Send</span></button>' +
    '</form>';
  body.appendChild(dock);
  body.classList.add('has-ask-dock');

  var form = dock.querySelector('[data-ask-form]'), input = dock.querySelector('[data-ask-input]'), mic = dock.querySelector('[data-ask-mic]'), tray = dock.querySelector('[data-ask-tray]');
  var lastPayload = null, lastCopy = '';

  function apiBase() { var b = window.AJWORLD_API_BASE; return (typeof b === 'string' && /^https:\/\/[^\s]+$/.test(b)) ? b.replace(/\/+$/, '') : null; }
  function setPad() { var h = dock.getBoundingClientRect().height; d.documentElement.style.setProperty('--ask-h', Math.ceil(h) + 'px'); }
  if (window.ResizeObserver) new ResizeObserver(setPad).observe(dock); else window.addEventListener('resize', setPad);
  setPad();

  function renderTray(p, state, detail) {
    var base = apiBase();
    var h = '<div class="ask-tray-h"><span class="ask-sum mono" data-ask-summary>' + esc(summary(p)) + '</span><button type="button" class="ask-x" data-ask-close aria-label="Close Ask AJ AI result">×</button></div>' +
      '<div class="ask-text">“' + esc(p.text) + '”</div>' +
      '<pre class="ask-json mono" data-ask-json>' + esc(JSON.stringify(p, null, 1)) + '</pre>';
    if (!base) {
      h += '<p class="ask-status" data-ask-status><b>Live write endpoint not connected yet</b> — connect private backend to write directly to Google Sheets &amp; @Warehouse Ops Bot. Nothing was written from this page.</p>' +
        '<div class="ask-acts"><button type="button" class="btn btn-sm btn-primary" data-ask-copy>⧉ Copy Command for Grok Bot</button></div>';
    } else if (state === 'sending') {
      h += '<p class="ask-status" data-ask-status>Sending to the private backend…</p>';
    } else if (state === 'ok') {
      h += '<p class="ask-status ok" data-ask-status>Sent to the private backend' + (detail ? ' · ' + esc(detail) : '') + '.</p>';
    } else {
      h += '<p class="ask-status err" data-ask-status>Not sent — the private backend did not accept it' + (detail ? ' (' + esc(detail) + ')' : '') + '. Nothing was written.</p>' +
        '<div class="ask-acts"><button type="button" class="btn btn-sm btn-primary" data-ask-copy>⧉ Copy Command for Grok Bot</button></div>';
    }
    tray.innerHTML = h; tray.hidden = false; setPad();
  }

  function submit(text) {
    var t = String(text || '').trim(); if (!t) { input.focus(); return; }
    var p = parse(t, laneInfo[0]); lastPayload = p; lastCopy = grokText(p);
    input.value = '';
    var base = apiBase();
    d.dispatchEvent(new CustomEvent('ajw:ask', { detail: p }));
    if (!base) { renderTray(p, 'local'); return; }
    renderTray(p, 'sending');
    fetch(base + '/api/command', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(p) })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json().catch(function () { return {}; }); })
      .then(function (j) { renderTray(p, 'ok', j && j.status ? String(j.status) : ''); }, function (e) { renderTray(p, 'err', e.message); });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); submit(input.value); });
  tray.addEventListener('click', function (e) {
    if (e.target.closest('[data-ask-close]')) { tray.hidden = true; setPad(); input.focus(); return; }
    var c = e.target.closest('[data-ask-copy]'); if (!c || !lastCopy) return;
    var old = c.textContent;
    function ok() { c.textContent = '✓ Copied · paste into Grok Bot chat'; setTimeout(function () { c.textContent = old; }, 2000); }
    function fb() { var ta = d.createElement('textarea'); ta.value = lastCopy; d.body.appendChild(ta); ta.select(); try { d.execCommand('copy'); ok(); } catch (x) { c.textContent = 'Copy failed · select the JSON above'; } ta.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastCopy).then(ok, fb); else fb();
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !tray.hidden && dock.contains(d.activeElement)) { tray.hidden = true; setPad(); } });

  /* ---------- voice ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false;
  function setListening(on) { listening = on; mic.classList.toggle('listening', on); mic.setAttribute('aria-pressed', String(on)); dock.classList.toggle('is-listening', on); input.placeholder = on ? 'Listening… speak now' : input.getAttribute('data-ph') || input.placeholder; }
  input.setAttribute('data-ph', input.placeholder);
  if (!SR) {
    mic.classList.add('unsupported'); mic.setAttribute('aria-disabled', 'true');
    mic.title = 'Voice input isn’t supported in this browser — type your command instead';
    mic.addEventListener('click', function () { tray.hidden = false; tray.innerHTML = '<div class="ask-tray-h"><span class="ask-sum mono">VOICE NOT SUPPORTED HERE</span><button type="button" class="ask-x" data-ask-close aria-label="Close">×</button></div><p class="ask-status">This browser doesn’t support voice input. Type your command and press Enter or Send.</p>'; setPad(); input.focus(); });
  } else {
    mic.addEventListener('click', function () {
      if (listening && rec) { try { rec.stop(); } catch (e) {} return; }
      rec = new SR(); rec.lang = 'en-US'; rec.interimResults = true; rec.continuous = false;
      var finalT = '';
      rec.onstart = function () { setListening(true); };
      rec.onresult = function (ev) { var s = ''; for (var i = 0; i < ev.results.length; i++) s += ev.results[i][0].transcript; input.value = s; if (ev.results[ev.results.length - 1].isFinal) finalT = s; };
      rec.onerror = function (ev) { setListening(false); tray.hidden = false; tray.innerHTML = '<div class="ask-tray-h"><span class="ask-sum mono">MIC · ' + esc(String(ev.error || 'error').toUpperCase()) + '</span><button type="button" class="ask-x" data-ask-close aria-label="Close">×</button></div><p class="ask-status">Voice input didn’t work' + (ev.error === 'not-allowed' ? ' because microphone access was not allowed' : '') + '. Type your command instead.</p>'; setPad(); };
      rec.onend = function () { setListening(false); var t = (finalT || input.value).trim(); if (t) submit(t); };
      try { rec.start(); } catch (e) { setListening(false); }
    });
  }

  window.AJWAsk = { parse: function (t, lane) { return parse(t, lane || laneInfo[0]); }, last: function () { return lastPayload; }, lane: laneInfo[0], apiBase: apiBase };
})();
