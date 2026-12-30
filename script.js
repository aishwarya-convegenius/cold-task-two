// Registered now (before saa-kit.js loads) so this page's own gate message runs before the kit's Next lock.
document.addEventListener('click', function (e) { if (window.__mc2Gate) { window.__mc2Gate(e); } }, true);

// Cold Task Two and What Changed: 13 slides. A gated cold task, so this page never coaches, hints or marks
// anything right or wrong. The learner loads the Cold Task One evidence file (read in the browser, never
// sent), gets the one arena left, records the attempt, submits it, and only then compares the two tasks.
document.addEventListener('DOMContentLoaded', function () {
  var KEY = 'aai_lab302_v1';
  var PLAN_MIN = 40; // 45 minutes less the 5 minute setup
  var FLAG_MSG = 'Remove the private detail first. Use no real names, phone or ID numbers, or email.';
  var PARTS = [
    { id: 'judge', name: 'Working out what the task needs' },
    { id: 'steps', name: 'Breaking it into steps' },
    { id: 'ai', name: 'Using AI' },
    { id: 'check', name: 'Checking' },
    { id: 'decide', name: 'Deciding and keeping evidence' }
  ];

  function blank() {
    var cmp = {}; PARTS.forEach(function (p) { cmp[p.id] = { v: '', t: '' }; });
    return { arena: '', first: '', firstFile: null, code: '', task: '', startedAt: 0, submittedAt: 0, endedAt: 0, notes: '', rounds: [{ prompt: '', answer: '', saved: false }], checks: [{ what: '', where: '', found: '' }, { what: '', where: '', found: '' }], final: '', dec: '', why: '', cmp: cmp, learned: '', page: 0, downloaded: false };
  }
  var state = blank();
  try { var old = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (old && typeof old === 'object') { for (var k in old) { if (k in state) { state[k] = old[k]; } } } } catch (e) { /* storage unavailable */ }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ } }

  function $(id) { return document.getElementById(id); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function words(s) { return (s || '').split(/\s+/).filter(function (w) { return /[\w₹]/.test(w); }).length; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function looksPrivate(s) {
    s = s || '';
    return /(^|\D)[6-9]\d{4}[\s-]?\d{5}(\D|$)/.test(s) || /(^|\D)\d{4}\s?\d{4}\s?\d{4}(\D|$)/.test(s) || /\d{9,}/.test(s) || /\S@\S+\.\w/.test(s) || /\b(password|passcode|otp|aadhaar|aadhar)\s*(is|:|=|no\.?)/i.test(s);
  }
  function task() { return state.task ? COLD.tasks[state.task] : null; }
  function locked() { return !!state.submittedAt; }
  function minutes() { if (!state.startedAt) { return 0; } return Math.max(0, Math.round(((state.submittedAt || state.endedAt || Date.now()) - state.startedAt) / 60000)); }
  function stamp(ms) { if (!ms) { return '-'; } var d = new Date(ms); try { return d.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return d.toString(); } }

  // ---------- reading the Cold Task One file ----------
  function parseFirst(text) {
    var t = String(text || '').replace(/^﻿/, '').replace(/\r\n?/g, '\n');
    if (t.indexOf('COLD TASK ONE: EVIDENCE') < 0) { return null; }
    function line(label) { var m = new RegExp('^' + label + ': (.*)$', 'm').exec(t); return m ? m[1].trim() : ''; }
    var heads = ['\n1. NOTES BEFORE USING AI\n', '\n2. AI USE\n', '\n3. CHECKS\n', '\n4. FINAL OUTPUT\n', '\n5. DECISION\n', '\n6. REFLECTION\n', '\nASSESSOR: MANDATORY GATES'];
    var at = [], from = 0;
    heads.forEach(function (h) { var i = t.indexOf(h, from); at.push(i); if (i >= 0) { from = i + 1; } });
    function part(n) { if (at[n] < 0) { return ''; } var start = at[n] + heads[n].length, end = -1; for (var j = n + 1; j < at.length; j++) { if (at[j] >= 0) { end = at[j]; break; } } return t.slice(start, end < 0 ? t.length : end).trim(); }
    var code = /^Task given: CT1-([WSL])\b/m.exec(t);
    var arena = line('Arena practised');
    if (!code || COLD.arenas.indexOf(arena) < 0 || COLD.lane[code[1]] === arena) { return null; }
    return { first: code[1], arena: arena, code: line('Learner code'), notes: part(0), checks: part(2), final: part(3), decision: part(4), text: t.slice(0, 20000) };
  }
  function useFirst(text) {
    if (state.task) { return; }
    var p = text && text.length < 200000 ? parseFirst(text) : null;
    if (!p) { $('ct-loadmsg').textContent = 'This is not a Cold Task One file. Choose the file you downloaded, or use “I do not have the file”.'; return; }
    state.firstFile = p; state.first = p.first; state.arena = p.arena;
    if (!state.code && p.code && p.code !== '-') { state.code = p.code; $('ct-code').value = p.code; }
    save(); renderOpen(); refreshGates();
  }
  $('ct-file').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) { return; }
    if (f.size > 200000) { $('ct-loadmsg').textContent = 'This file is too big. Choose your Cold Task One text file.'; return; }
    var r = new FileReader(); r.onload = function () { useFirst(String(r.result)); }; r.readAsText(f);
  });
  $('ct-usepaste').addEventListener('click', function () { useFirst($('ct-paste').value); });

  // ---------- slide 3: open the task (once) ----------
  function pressed(group, attr, v) {
    $$('[data-' + attr + ']', group).forEach(function (b) {
      var on = b.getAttribute('data-' + attr) === v;
      b.classList.toggle('selected', on); b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function nextTask() {
    if (!state.arena || !state.first || COLD.lane[state.first] === state.arena) { return ''; }
    return Object.keys(COLD.tasks).filter(function (k) { return k !== state.first && COLD.lane[k] !== state.arena; })[0] || '';
  }
  function renderOpen() {
    pressed($('ct-arena'), 'arena', state.arena); pressed($('ct-first'), 'first', state.first);
    var done = !!state.task;
    $$('#ct-arena button, #ct-first button, #ct-file, #ct-usepaste, #ct-paste').forEach(function (b) { b.disabled = done; });
    $('ct-code').readOnly = done; $('ct-open').disabled = done;
    var msg = '';
    if (state.firstFile) { msg = 'Loaded: CT1-' + state.first + ' · ' + COLD.first[state.first] + '. You practised in ' + state.arena + '.'; }
    else if (state.arena && state.first) { msg = COLD.lane[state.first] === state.arena ? 'Cold Task One is never from the arena you practised. Check your two choices.' : 'No file loaded. Your assessor will attach your Cold Task One.'; }
    $('ct-loadmsg').textContent = msg;
    $('ct-openmsg').textContent = done ? 'Your task is ' + task().code + '. Tap Next to read it.' : '';
  }
  function choose(attr, key) {
    return function (e) {
      var b = e.target.closest('[data-' + attr + ']'); if (!b || b.disabled) { return; }
      state[key] = b.getAttribute('data-' + attr); state.firstFile = null; save(); renderOpen(); refreshGates();
    };
  }
  $('ct-arena').addEventListener('click', choose('arena', 'arena'));
  $('ct-first').addEventListener('click', choose('first', 'first'));
  $('ct-open').addEventListener('click', function () {
    if (state.task) { return; }
    var next = nextTask();
    if (!next || !state.code.trim() || looksPrivate(state.code)) { $('ct-openmsg').textContent = 'Load your first task and type your code.'; return; }
    state.task = next; state.startedAt = Date.now(); save(); renderOpen(); refreshGates();
  });

  // ---------- task and sources ----------
  function taskHtml() {
    var t = task(); if (!t) { return '<p class="mc2-none">Open your task first.</p>'; }
    return '<div class="ct-record"><span class="ct-code">' + t.code + ' · ' + esc(t.lane) + '</span><h3>' + esc(t.title) + '</h3><p>' + esc(t.role) + '</p><p><b>' + esc(t.ask) + '</b></p></div>' +
      '<div class="ct-sources">' + t.sources.map(function (s) {
        return '<article class="ct-source"><h4>' + esc(s.name) + '</h4><ul>' + s.lines.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></article>';
      }).join('') + '</div>';
  }
  var modal = $('ct-modal'), opener = null;
  function openModal(btn) { opener = btn; $('ct-modal-body').innerHTML = taskHtml(); modal.hidden = false; $('ct-close').focus(); }
  function closeModal() { modal.hidden = true; if (opener) { opener.focus(); } }
  $('ct-close').addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) { if (e.target === modal) { closeModal(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !modal.hidden) { closeModal(); } });

  // ---------- toolbar on the working slides ----------
  function timeText() { if (!state.startedAt) { return ''; } return locked() ? 'Submitted' : minutes() + ' of ' + PLAN_MIN + ' min used'; }
  $$('[data-tools]').forEach(function (box) {
    box.innerHTML = (box.getAttribute('data-tools') === 'noopen' ? '' : '<button type="button" class="saa-btn-secondary" data-open>Task and sources</button>') +
      '<a class="saa-btn-secondary" href="card.html" target="_blank" rel="noopener">Transfer Card</a>' +
      '<span class="ct-time" data-time></span>' +
      '<button type="button" class="mc2-link" data-finish>Out of time? Go to download</button>';
  });
  function showTime() { $$('[data-time]').forEach(function (s) { s.textContent = timeText(); }); }
  setInterval(showTime, 15000);
  document.addEventListener('click', function (e) {
    var o = e.target.closest && e.target.closest('[data-open]'); if (o) { openModal(o); return; }
    if (e.target.closest && e.target.closest('[data-finish]')) { showPage(11); }
  });

  // ---------- slide deck ----------
  var pages = $$('.page');
  var backBtn = $('deck-back'), nextBtn = $('deck-next'), restartBtn = $('deck-restart');
  var dotsWrap = $('deck-dots'), count = $('deck-count');
  var total = pages.length, current = 0;
  pages.forEach(function () { var d = document.createElement('span'); d.className = 'progress-dot'; dotsWrap.appendChild(d); });
  var dots = dotsWrap.querySelectorAll('.progress-dot');

  function showPage(i) {
    current = Math.max(0, Math.min(total - 1, i));
    pages.forEach(function (p, n) { p.hidden = n !== current; p.classList.toggle('active', n === current); });
    dots.forEach(function (d, n) { d.classList.toggle('done', n < current); d.classList.toggle('active', n === current); });
    count.textContent = (current + 1) + ' / ' + total;
    backBtn.classList.toggle('is-hidden', current === 0);
    backBtn.disabled = current === 0;
    var last = current === total - 1;
    nextBtn.hidden = last; restartBtn.hidden = !last;
    // every new slide starts at its top (on phones the outer card is what scrolls, not the slide)
    for (var box = pages[current]; box; box = box.parentElement) { box.scrollTop = 0; }
    state.page = current; save();
    onShow(current);
    refreshGates();
  }
  backBtn.addEventListener('click', function () { showPage(current - 1); });
  nextBtn.addEventListener('click', function () { showPage(current + 1); });
  restartBtn.addEventListener('click', function () {
    if (!state.downloaded && !window.confirm('You have not downloaded your file. Start over and lose your work?')) { return; }
    try { sessionStorage.removeItem(KEY); } catch (e) { /* storage unavailable */ }
    window.__mc2Leaving = true; location.reload();
  });
  function onShow(i) {
    showTime();
    if (i === 2) { renderOpen(); }
    if (i === 3) { $('ct-task').innerHTML = taskHtml(); }
    if (i === 5) { renderRounds(); }
    if (i === 6) { renderChecks(); }
    if (i === 8) { pressed($('ct-dec'), 'dec', state.dec); }
    if (i === 9) { renderSubmit(); }
    if (i === 10) { renderCompare(); }
    if (i === 11) { renderEvidence(); }
    if (i === 12) { $('ct-done-task').textContent = task() ? task().code + ': ' + task().title : 'No task opened'; }
    applyLock();
  }
  function applyLock() {
    var on = locked();
    $$('.ct-lockable').forEach(function (el) { el.readOnly = on; });
    $$('#ct-dec button').forEach(function (b) { b.disabled = on; });
  }

  // ---------- slide 6: AI rounds ----------
  var roundBox = $('ct-rounds');
  function renderRounds() {
    var ro = locked() ? ' readonly' : '';
    var h = state.rounds.map(function (r, i) {
      return '<div class="ct-round"><h3>AI round ' + (i + 1) + (r.saved ? ' <span class="ct-tag">Saved draft, not from an AI tool</span>' : '') + '</h3>' +
        '<label class="nb-f">What I typed<textarea class="nb-in mc2-t" rows="3" data-round="' + i + '" data-f="prompt"' + ro + '>' + esc(r.prompt) + '</textarea></label>' +
        '<label class="nb-f">What came back, as given<textarea class="nb-in mc2-t" rows="5" data-round="' + i + '" data-f="answer"' + (r.saved ? ' readonly' : ro) + '>' + esc(r.answer) + '</textarea></label></div>';
    }).join('');
    var used = state.rounds.some(function (r) { return r.saved; });
    if (!locked()) {
      h += '<div class="nb-tools">' + (state.rounds.length < 4 ? '<button type="button" class="saa-btn-secondary" data-more>Add another round</button>' : '') +
        (used || !state.task ? '' : '<button type="button" class="mc2-link" data-saved>No AI tool or no internet? Show the saved draft</button>') + '</div>';
    }
    roundBox.innerHTML = h;
    $$('.mc2-t', roundBox).forEach(updateFlags);
  }
  roundBox.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || locked()) { return; }
    if (b.hasAttribute('data-more')) { state.rounds.push({ prompt: '', answer: '', saved: false }); }
    else if (b.hasAttribute('data-saved')) {
      var r = state.rounds[state.rounds.length - 1];
      if (r.answer.trim()) { r = { prompt: '', answer: '', saved: false }; state.rounds.push(r); }
      r.answer = task().draft; r.saved = true;
    } else { return; }
    save(); renderRounds(); refreshGates();
  });

  // ---------- slide 7: checks ----------
  var checkBox = $('ct-checks');
  function renderChecks() {
    var ro = locked() ? ' readonly' : '';
    var h = state.checks.map(function (c, i) {
      function box(label, f, max) { return '<label class="nb-f">' + label + '<input type="text" class="nb-in mc2-t" maxlength="' + max + '" data-check="' + i + '" data-f="' + f + '" value="' + esc(c[f]) + '"' + ro + '></label>'; }
      return '<div class="ct-round"><h3>Check ' + (i + 1) + '</h3>' + box('What I checked', 'what', 160) + box('What I checked it with', 'where', 160) + box('What I found and did', 'found', 220) + '</div>';
    }).join('');
    if (!locked() && state.checks.length < 10) { h += '<div class="nb-tools"><button type="button" class="saa-btn-secondary" data-morec>Add a check</button></div>'; }
    checkBox.innerHTML = h;
    $$('.mc2-t', checkBox).forEach(updateFlags);
  }
  checkBox.addEventListener('click', function (e) {
    if (e.target.closest('[data-morec]') && !locked()) { state.checks.push({ what: '', where: '', found: '' }); save(); renderChecks(); refreshGates(); }
  });

  // ---------- slide 10: submit ----------
  function roundDone(r) { return words(r.answer) >= 5 && (r.saved || words(r.prompt) >= 3); }
  function checkDone(c) { return words(c.what) >= 1 && words(c.where) >= 1 && words(c.found) >= 1; }
  function cmpDone() { return PARTS.every(function (p) { var c = state.cmp[p.id]; return c && !!c.v && words(c.t) >= 3; }) && words(state.learned) >= 3; }
  function taskRows() {
    return [
      ['Task opened', task() ? task().code + ': ' + task().title : 'Not opened', !!state.task],
      ['Notes', 'Written before using AI', words(state.notes) >= 5],
      ['AI use', state.rounds.some(function (r) { return r.saved; }) ? 'Saved draft used' : 'What you typed and what came back', state.rounds.some(roundDone)],
      ['Checks', state.checks.filter(checkDone).length + ' check(s) recorded', state.checks.some(checkDone)],
      ['Final output', words(state.final) + ' words', words(state.final) >= 8],
      ['Decision', state.dec || 'No decision yet', !!state.dec && words(state.why) >= 4]
    ];
  }
  function listHtml(rows) {
    return rows.map(function (r) {
      return '<li class="' + (r[2] ? 'ok' : 'todo') + '"><span class="mc2-ev-s">' + (r[2] ? 'Filled' : 'Empty') + '</span><span><b>' + r[0] + '</b><small>' + esc(r[1]) + '</small></span></li>';
    }).join('');
  }
  var armed = false;
  function renderSubmit() {
    armed = false;
    $('ct-subev').innerHTML = listHtml(taskRows());
    var b = $('ct-submit');
    b.disabled = locked() || !state.task;
    b.textContent = locked() ? 'Submitted' : 'Submit my task';
    $('ct-submsg').textContent = locked() ? 'Submitted at ' + stamp(state.submittedAt) + '. Tap Next to compare.' : '';
  }
  $('ct-submit').addEventListener('click', function () {
    if (locked() || !state.task) { return; }
    if (!armed) {
      armed = true; $('ct-submit').textContent = 'Yes, submit it now';
      var empty = taskRows().filter(function (r) { return !r[2]; }).length;
      $('ct-submsg').textContent = (empty ? empty + ' part(s) are still empty. ' : '') + 'Tap again to submit. You cannot change it after this.';
      return;
    }
    state.submittedAt = Date.now(); save(); renderSubmit(); showTime(); applyLock(); refreshGates();
  });

  // ---------- slide 11: compare ----------
  var cmpBox = $('ct-compare');
  function pair(title, a, b) {
    return '<details' + (title === 'Final output' ? ' open' : '') + '><summary>' + title + '</summary><div class="ct-pair"><div><b>Task one</b><pre>' + esc(a || '(not loaded)') + '</pre></div><div><b>Task two</b><pre>' + esc(b || '(empty)') + '</pre></div></div></details>';
  }
  function checksText() { return state.checks.filter(function (c) { return c.what || c.where || c.found; }).map(function (c, i) { return (i + 1) + '. ' + (c.what || '-') + '\n   With: ' + (c.where || '-') + '\n   ' + (c.found || '-'); }).join('\n'); }
  function renderCompare() {
    if (!locked()) { cmpBox.innerHTML = '<p class="mc2-none">Submit Cold Task Two first. Go back one slide.</p>'; return; }
    var f = state.firstFile || {};
    var h = pair('Final output', f.final, state.final) + pair('Checks', f.checks, checksText()) + pair('Decision', f.decision, 'Decision: ' + (state.dec || '-') + '\nReasons and next step: ' + (state.why || '-')) + pair('Notes', f.notes, state.notes);
    h += PARTS.map(function (p) {
      var c = state.cmp[p.id];
      return '<div class="ct-round ct-part"><h3>' + p.name + '</h3><div class="mc2-seg" role="group" aria-label="' + p.name + '">' +
        ['Same', 'Changed'].map(function (v) { return '<button type="button" class="mc2-pill' + (c.v === v ? ' selected' : '') + '" aria-pressed="' + (c.v === v) + '" data-part="' + p.id + '" data-v="' + v + '">' + v + '</button>'; }).join('') +
        '</div><label class="nb-f">What, and why?<input type="text" class="nb-in mc2-t" maxlength="200" data-cmp="' + p.id + '" value="' + esc(c.t) + '"></label></div>';
    }).join('');
    h += '<div class="ct-round"><label class="nb-f">What did you have to learn or check first in each arena?<textarea class="nb-in mc2-t" rows="3" data-k="learned">' + esc(state.learned) + '</textarea></label></div>';
    cmpBox.innerHTML = h;
    $$('.mc2-t', cmpBox).forEach(updateFlags);
  }
  cmpBox.addEventListener('click', function (e) {
    var b = e.target.closest('[data-part]'); if (!b) { return; }
    var id = b.getAttribute('data-part');
    state.cmp[id].v = b.getAttribute('data-v'); state.downloaded = false; save();
    $$('[data-part="' + id + '"]', cmpBox).forEach(function (x) { var on = x.getAttribute('data-v') === state.cmp[id].v; x.classList.toggle('selected', on); x.setAttribute('aria-pressed', String(on)); });
    refreshGates();
  });

  // ---------- typing ----------
  $('ct-dec').addEventListener('click', function (e) {
    var b = e.target.closest('[data-dec]'); if (!b || locked()) { return; }
    state.dec = b.getAttribute('data-dec'); pressed($('ct-dec'), 'dec', state.dec); save(); refreshGates();
  });
  $$('[data-k]').forEach(function (el) { el.value = state[el.getAttribute('data-k')] || ''; });
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t.getAttribute || t.readOnly) { return; }
    var k = t.getAttribute('data-k'), f = t.getAttribute('data-f');
    if (k) { state[k] = t.value; }
    else if (t.hasAttribute('data-round')) { state.rounds[+t.getAttribute('data-round')][f] = t.value; }
    else if (t.hasAttribute('data-check')) { state.checks[+t.getAttribute('data-check')][f] = t.value; }
    else if (t.hasAttribute('data-cmp')) { state.cmp[t.getAttribute('data-cmp')].t = t.value; }
    else { return; }
    state.downloaded = false; save(); updateFlags(t); refreshGates();
  });

  // ---------- evidence ----------
  function renderEvidence() {
    var rows = taskRows();
    rows.push(['Submitted', locked() ? stamp(state.submittedAt) : 'Not submitted', locked()]);
    rows.push(['Cold Task One', state.firstFile ? 'Your file is added to this one' : 'No file: your assessor attaches it', !!state.firstFile]);
    rows.push(['Comparison', 'Same or changed, for five parts', locked() && cmpDone()]);
    $('ct-ev').innerHTML = listHtml(rows);
  }
  function fileText() {
    var t = task(), L = ['COLD TASK TWO AND WHAT CHANGED: EVIDENCE', 'AAI-E-MC2-S03-LAB02 | PC 4.1 to 4.5',
      'Learner code: ' + (state.code || '-'), 'Arena practised: ' + (state.arena || '-'),
      'Cold Task One: ' + (state.first ? 'CT1-' + state.first + ' ' + COLD.first[state.first] + ' (' + COLD.lane[state.first] + ')' : '-'),
      'Cold Task Two: ' + (t ? t.code + ' ' + t.title + ' (' + t.lane + ')' : '-'),
      'Opened: ' + stamp(state.startedAt), 'Submitted: ' + (locked() ? stamp(state.submittedAt) : 'NOT SUBMITTED'), 'Downloaded: ' + stamp(state.endedAt), 'Minutes from opening to submitting: ' + (locked() ? minutes() : '-'), ''];
    if (t) {
      L.push('TASK RECORD', t.role, t.ask, '', 'SOURCES GIVEN');
      t.sources.forEach(function (s) { L.push('[' + s.name + ']'); s.lines.forEach(function (l) { L.push('  ' + l); }); });
      L.push('');
    }
    L.push('1. NOTES BEFORE USING AI', state.notes || '(empty)', '', '2. AI USE');
    state.rounds.forEach(function (r, i) {
      L.push('Round ' + (i + 1) + (r.saved ? ' (SAVED DRAFT from the page, not from an AI tool)' : ''), 'Typed: ' + (r.prompt || '(empty)'), 'Came back:', r.answer || '(empty)', '');
    });
    L.push('3. CHECKS', checksText() || '(empty)', '', '4. FINAL OUTPUT', state.final || '(empty)', '', '5. DECISION', 'Decision: ' + (state.dec || '-'), 'Reasons and next step: ' + (state.why || '-'), '', '6. WHAT CHANGED AND WHAT STAYED (written after submitting)');
    PARTS.forEach(function (p) { L.push(p.name + ': ' + (state.cmp[p.id].v || '-') + ' | ' + (state.cmp[p.id].t || '-')); });
    L.push('Had to learn or check first: ' + (state.learned || '-'), '',
      'ASSESSOR: MANDATORY GATES (all must be met)',
      '[ ] G1 Worked without help on the task', '[ ] G2 No private or confidential details typed into the AI tool', '[ ] G3 Method suits this task', '[ ] G4 Checked against the task sources', '[ ] G5 Final output has no error that would mislead or cause loss', '[ ] G6 Decision with reasons that can be followed', '[ ] G7 Both tasks are here, with at least one constant and one change, each with a reason', '',
      'Result: [ ] Meets the task   [ ] Not yet', 'Assessor code and date: ', '',
      '========== COLD TASK ONE, AS LOADED ==========', state.firstFile ? state.firstFile.text : '(no file loaded: assessor attaches it)');
    return L.join('\n').replace(/\r\n?/g, '\n').replace(/\n/g, '\r\n');
  }
  function download() {
    state.endedAt = Date.now();
    var blob = new Blob(['﻿' + fileText()], { type: 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = 'cold-task-two-' + (state.code.replace(/[^\w-]/g, '') || 'evidence') + '.txt';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    state.downloaded = true; save(); showTime();
    var fb = $('ct-ev-fb'); fb.className = 'mc2-fb saa-k-why ok'; fb.textContent = 'Your file is downloaded. Give it to your facilitator.';
  }
  function copy(btn) {
    var text = fileText();
    function fallback() {
      var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select(); var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { /* clipboard unavailable */ }
      document.body.removeChild(t); say(ok);
    }
    function say(ok) { btn.textContent = ok ? 'Copied' : 'Could not copy. Use Download.'; setTimeout(function () { btn.textContent = 'Copy as text'; }, 2000); }
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(function () { say(true); }, fallback); } else { fallback(); }
  }
  $('ct-download').addEventListener('click', download);
  $('ct-download-2').addEventListener('click', download);
  $('ct-copy').addEventListener('click', function () { copy($('ct-copy')); });
  window.__ct = { state: state, fileText: fileText, parseFirst: parseFirst, useFirst: useFirst };

  // ---------- private-detail check on every free-text field ----------
  function updateFlags(target) {
    if (!target || !target.classList || !target.classList.contains('mc2-t')) { return; }
    var bad = !target.readOnly && looksPrivate(target.value);
    target.classList.toggle('is-flag', bad);
    if (bad) { target.setAttribute('aria-invalid', 'true'); } else { target.removeAttribute('aria-invalid'); }
    var page = target.closest('.page'); if (!page) { return; }
    var line = page.querySelector('.mc2-flagline');
    var any = !!page.querySelector('.mc2-t.is-flag');
    if (any && !line) {
      line = document.createElement('p'); line.className = 'mc2-flagline saa-k-why bad'; line.setAttribute('aria-live', 'polite');
      line.textContent = FLAG_MSG; (target.closest('.mc2-fields, #ct-rounds, #ct-checks, #ct-compare') || page).appendChild(line);
    } else if (!any && line) { line.parentNode.removeChild(line); }
  }

  // ---------- gates: boxes filled, never right or wrong ----------
  var gates = $$('.ga-gate');
  function gateOk(g) {
    var kind = g.getAttribute('data-gate'), page = g.closest('.page');
    if (page.querySelector('.mc2-t.is-flag')) { return false; }
    if (kind === 'submit') { return locked(); }
    if (kind === 'compare') { return locked() && cmpDone(); }
    if (locked()) { return true; }
    var row = { open: 0, notes: 1, ai: 2, checks: 3, final: 4, decision: 5 }[kind];
    return taskRows()[row][2];
  }
  function refreshGates() {
    gates.forEach(function (g) {
      var d = gateOk(g);
      if (d !== g.classList.contains('is-done')) {
        g.classList.toggle('is-done', d);
        if (d) { g.removeAttribute('data-saa-locked'); g.textContent = ''; try { g.dispatchEvent(new CustomEvent('saa:done', { bubbles: true })); } catch (e) {} }
        else { g.setAttribute('data-saa-locked', ''); }
      }
    });
  }
  document.addEventListener('click', function () { setTimeout(refreshGates, 0); });
  window.__mc2Gate = function (e) {
    if (!(e.target.closest && e.target.closest('#deck-next'))) { return; }
    refreshGates();
    var g = gates.filter(function (x) { return !x.classList.contains('is-done') && x.offsetParent !== null; })[0];
    if (!g) { return; }
    e.preventDefault(); e.stopImmediatePropagation();
    g.textContent = g.closest('.page').querySelector('.mc2-t.is-flag') ? FLAG_MSG : g.getAttribute('data-msg');
    g.classList.remove('ga-shake'); void g.offsetWidth; g.classList.add('ga-shake');
    try { g.scrollIntoView({ block: 'nearest' }); } catch (x) {}
  };

  // closing the tab loses the work: ask first
  window.addEventListener('beforeunload', function (e) {
    if (window.__mc2Leaving) { return; }
    if (state.task && !state.downloaded) { e.preventDefault(); e.returnValue = ''; }
  });

  showPage(state.page || 0);
});

// start screen: the picture above the title (the overlay is built by the layer)
document.addEventListener('DOMContentLoaded', function () {
  setTimeout(function () {
    var mid = document.querySelector('#saa-start .saa-mid');
    if (!mid || mid.querySelector('.mc2-start-hero')) { return; }
    var img = document.createElement('img');
    img.className = 'ga5-start-hero mc2-start-hero';
    img.src = 'assets/hero-what-changed.svg';
    img.alt = 'Cold Task One and Cold Task Two lead to two questions: what changed, and what stayed.';
    mid.insertBefore(img, mid.firstChild);
  }, 0);
});
