/* Warehouse · Add New Ticket composer (staging, Dec 24 2026).
   Static hosting cannot write to the shared Warehouse Sheet. Submitting adds a LOCAL PREVIEW card
   (this browser only) through the Save/Undo state machine (/persist.js) and prepares a message to
   paste into Grok Bot chat, where the Warehouse Ops bot writes the real row after AJ approves.
   Production writes from this page: BLOCKED (no authenticated backend). */
(function () {
  'use strict';
  var d = document, form = d.querySelector('[data-wc-form]');
  if (!form) return;
  var out = d.querySelector('[data-wc-out]'), pre = d.querySelector('[data-wc-text]'), copyBtn = d.querySelector('[data-wc-copy]'), sheet = d.querySelector('[data-wc-sheet]'), tag = d.querySelector('[data-wc-tag]');
  function isLive() { try { return sessionStorage.getItem('ajworld_mode') === 'live'; } catch (e) { return false; } }
  function syncMode() {
    if (sheet) sheet.hidden = !isLive();
    if (tag) { tag.className = 'pv pv-local mono'; tag.innerHTML = '<span class="pv-ic" aria-hidden="true">◐</span>' + (isLive() ? 'LOCAL PREVIEW · REAL ROW VIA GROK BOT' : 'DEMO · LOCAL PREVIEW'); }
  }
  function fmtDue(v) { if (!v) return 'none'; var p = v.split('-'); var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return M[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0] + ' (' + v + ')'; }
  var lastText = '';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form), title = String(fd.get('title') || '').trim();
    if (!title) { form.elements.title.setAttribute('aria-invalid', 'true'); form.elements.title.focus(); return; }
    form.elements.title.removeAttribute('aria-invalid');
    var prio = String(fd.get('prio') || 'P2'), due = String(fd.get('due') || ''), notes = String(fd.get('notes') || '').trim();
    var card = { id: 'local-' + Date.now(), t: title, p: prio, o: 'New · preview', s: 'todo', due: due ? fmtDue(due).split(' (')[0] : '—', notes: notes, custom: true };
    var text = 'New Warehouse ticket for the shared Warehouse board:\n' +
      '- Title: ' + title + '\n' +
      '- Priority: ' + prio + '\n' +
      '- Due: ' + fmtDue(due) + '\n' +
      '- Notes: ' + (notes || 'none') + '\n' +
      '- Status: To-Do\n' +
      'Please add this as a new row on the live board (AJ approval required before writing).';
    var apply = function () { if (window.ajwWhAdd) window.ajwWhAdd(card); lastText = text; pre.textContent = text; out.hidden = false; syncMode(); };
    var revert = function () { if (window.ajwWhRemove) window.ajwWhRemove(card.id); pre.textContent = ''; out.hidden = true; lastText = ''; };
    if (window.AJWPersist) window.AJWPersist.commit({ kind: 'warehouse', label: 'Ticket “' + title + '”', record: { title: title, priority: prio, due: due || null, status: 'To-Do' }, apply: apply, revert: revert, copyText: text });
    else apply();
    form.reset(); form.elements.prio.value = 'P2';
  });
  function flash(msg) { var old = copyBtn.textContent; copyBtn.textContent = msg; setTimeout(function () { copyBtn.textContent = old; }, 1800); }
  copyBtn.addEventListener('click', function () {
    if (!lastText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(lastText).then(function () { flash('✓ Copied · paste into Grok Bot chat'); }, function () { fallback(); });
    else fallback();
  });
  function fallback() { var ta = d.createElement('textarea'); ta.value = lastText; d.body.appendChild(ta); ta.select(); try { d.execCommand('copy'); flash('✓ Copied · paste into Grok Bot chat'); } catch (e) { flash('Select the text above and copy'); } ta.remove(); }
  d.addEventListener('ajw:mode', syncMode);
  syncMode();
})();
