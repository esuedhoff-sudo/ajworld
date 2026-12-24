/* Warehouse · Add New Ticket composer. Static GitHub Pages cannot write to the Larry board.
   The composer adds a LOCAL board preview and formats a message AJ pastes into Grok Bot chat,
   where the Warehouse Ops Bot writes the real row. */
(function () {
  'use strict';
  var d = document, form = d.querySelector('[data-wc-form]');
  if (!form) return;
  var out = d.querySelector('[data-wc-out]'), pre = d.querySelector('[data-wc-text]'), copyBtn = d.querySelector('[data-wc-copy]'), sheet = d.querySelector('[data-wc-sheet]'), tag = d.querySelector('[data-wc-tag]');
  function isLive() { try { return sessionStorage.getItem('ajworld_mode') === 'live'; } catch (e) { return false; } }
  function syncMode() { if (sheet) sheet.hidden = !isLive(); if (tag) tag.textContent = isLive() ? 'PREVIEW ONLY · REAL WRITES VIA GROK BOT' : 'DEMO · LOCAL PREVIEW'; }
  function fmtDue(v) { if (!v) return 'none'; var p = v.split('-'); var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']; return M[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0] + ' (' + v + ')'; }
  var lastText = '';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fd = new FormData(form), title = String(fd.get('title') || '').trim();
    if (!title) { form.elements.title.focus(); return; }
    var prio = String(fd.get('prio') || 'P2'), due = String(fd.get('due') || ''), notes = String(fd.get('notes') || '').trim();
    if (window.ajwWhAdd) window.ajwWhAdd({ id: 'local-' + Date.now(), t: title, p: prio, o: 'New · preview', s: 'todo', due: due ? fmtDue(due).split(' (')[0] : '—', notes: notes, custom: true });
    lastText = 'New Warehouse ticket for AJOS_Warehouse_Ops_Larry_Board:\n' +
      '- Title: ' + title + '\n' +
      '- Priority: ' + prio + '\n' +
      '- Due: ' + fmtDue(due) + '\n' +
      '- Notes: ' + (notes || 'none') + '\n' +
      '- Status: To-Do\n' +
      'Please add this as a new row on the live Larry board.';
    pre.textContent = lastText; out.hidden = false; syncMode();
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
