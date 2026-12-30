/* AAI-E-MC2-S03-CARD01 · Transfer Card
   The card's words live here only. The lesson and the card-only page both draw from this file.
   RULE: questions and trigger phrases only. No examples and nothing about any arena,
   because this is the one card a learner may use during the transfer tasks. */
window.TCARD = {
  title: 'Transfer Card',
  steps: [
    { n: 'Judge', q: ['What must be true when I finish?', 'What happens if it is wrong?', 'Can I undo a mistake?'] },
    { n: 'Break it down', q: ['What are the small steps?', 'What does each step need?', 'How will I check each one?'] },
    { n: 'Get help', q: ['Which one step can AI help with?', 'What safe details do I give?', 'What must AI not decide?'] },
    { n: 'Check and decide', q: ['Which source or person decides?', 'What will I compare and work out myself?', 'Fit, fit after changes, or not fit?'] }
  ],
  say: ['What do I not know yet?', 'Where is that written?', 'Who decides this?', 'What did I change, and why?'],
  check: 'Before you use it: compare with a named source, work out numbers yourself, and write down what you changed.',
  stop: ['No one with the authority to decide is available.', 'A mistake could hurt someone, or cost what I cannot undo.', 'I cannot check the output.'],
  stopThen: 'Do not use the output. Ask a qualified person.',
  foot: 'Never type private details into an AI tool.'
};

/* draws the card into an element. tick = true adds a tick box to each step (kept on screen only) */
window.drawTransferCard = function (host, tick) {
  var C = window.TCARD;
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) { n.className = cls; } if (text != null) { n.textContent = text; } return n; }
  function list(tag, cls, items) { var u = el(tag, cls); items.forEach(function (t) { u.appendChild(el('li', '', t)); }); return u; }
  host.innerHTML = '';
  var card = el('div', 'tc');
  var head = el('div', 'tc-head');
  head.appendChild(el('span', 'tc-brand', 'Swift AI Academy'));
  head.appendChild(el('span', 'tc-title', C.title));
  card.appendChild(head);

  var z1 = el('div', 'tc-zone');
  z1.appendChild(el('h3', 'tc-zt', 'Do these four'));
  var grid = el('ol', 'tc-steps');
  C.steps.forEach(function (s, i) {
    var li = el('li', 'tc-step');
    var name = el(tick ? 'label' : 'span', 'tc-name');
    if (tick) {
      var box = el('input'); box.type = 'checkbox';
      box.addEventListener('change', function () { li.classList.toggle('done', box.checked); });
      name.appendChild(box);
    }
    name.appendChild(el('b', '', (i + 1) + '. ' + s.n));
    li.appendChild(name);
    li.appendChild(list('ul', 'tc-q', s.q));
    grid.appendChild(li);
  });
  z1.appendChild(grid);
  card.appendChild(z1);

  var z2 = el('div', 'tc-zone');
  z2.appendChild(el('h3', 'tc-zt', 'Say these'));
  z2.appendChild(list('ul', 'tc-say', C.say));
  card.appendChild(z2);

  var z3 = el('div', 'tc-zone');
  z3.appendChild(el('h3', 'tc-zt', 'Check'));
  z3.appendChild(el('p', 'tc-check', C.check));
  var stop = el('div', 'tc-stop');
  stop.appendChild(el('b', '', 'STOP if any of these is true'));
  stop.appendChild(list('ul', '', C.stop));
  stop.appendChild(el('p', '', C.stopThen));
  z3.appendChild(stop);
  card.appendChild(z3);

  card.appendChild(el('p', 'tc-foot', C.foot));
  host.appendChild(card);
};

/* print on A5 or A4: the page size is set just before the print window opens */
window.printTransferCard = function (size) {
  var st = document.getElementById('tc-page');
  if (!st) { st = document.createElement('style'); st.id = 'tc-page'; document.head.appendChild(st); }
  st.textContent = '@media print{@page{size:' + size + ' portrait;margin:7mm}html{--tc-size:' + (size === 'A4' ? '16pt' : '10.5pt') + '}}';
  window.print();
};
