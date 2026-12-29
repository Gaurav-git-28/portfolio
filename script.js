// Two-window editor demo: both textareas show one document, and each window
// shows the other person's cursor. Gaurav types one line on load.
{
  const start = [
    'const room = joinRoom("demo");',
    '',
    'room.on("join", (user) => {',
    '  greet(user);',
    '});',
    '',
    ''
  ].join('\n');
  const line = '// your turn: type anywhere';
  const LINE_HEIGHT = 26, PAD_TOP = 14, PAD_LEFT = 6;

  const wins = [...document.querySelectorAll('.win')].map((el) => ({
    text: el.querySelector('textarea'),
    caret: el.querySelector('.caret'),
    gutter: el.querySelector('.gutter'),
    pos: 0
  }));
  const [mine, yours] = wins;
  const other = (w) => (w === mine ? yours : mine);

  const ctx = document.createElement('canvas').getContext('2d');
  const textWidth = (el, s) => {
    const { fontSize, fontFamily } = getComputedStyle(el);
    ctx.font = `${fontSize} ${fontFamily}`;
    return ctx.measureText(s.replace(/\t/g, '  ')).width;
  };

  // Draw the other person's cursor in window w.
  const draw = (w) => {
    const before = w.text.value.slice(0, other(w).pos).split('\n');
    const x = PAD_LEFT + textWidth(w.text, before.at(-1)) - w.text.scrollLeft;
    const y = PAD_TOP + (before.length - 1) * LINE_HEIGHT - w.text.scrollTop;
    w.caret.style.transform = `translate(${x}px,${y}px)`;
    w.caret.hidden = false;
    w.caret.classList.toggle('flip', x > w.text.clientWidth - 70);
    const count = w.text.value.split('\n').length;
    w.gutter.textContent = Array.from({ length: count }, (_, i) => i + 1).join('\n');
    w.gutter.scrollTop = w.text.scrollTop;
  };
  const drawAll = () => wins.forEach(draw);

  // Copy an edit made in `from` to the other window, keeping that cursor in place.
  const sync = (from) => {
    const to = other(from);
    const a = to.text.value, b = from.text.value;
    let head = 0, tail = 0;
    const max = Math.min(a.length, b.length);
    while (head < max && a[head] === b[head]) head++;
    while (tail < max - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
    const removedEnd = a.length - tail, shift = b.length - a.length;
    const move = (p) => (p <= head ? p : p >= removedEnd ? p + shift : b.length - tail);

    const focused = document.activeElement === to.text;
    const sel = [to.text.selectionStart, to.text.selectionEnd].map(move);
    const { scrollTop, scrollLeft } = to.text;
    to.pos = move(to.pos);
    to.text.value = b;
    if (focused) to.text.setSelectionRange(...sel);
    to.text.scrollTop = scrollTop;
    to.text.scrollLeft = scrollLeft;
    drawAll();
  };

  wins.forEach((w) => {
    w.text.value = start;
    w.text.addEventListener('input', () => {
      w.pos = w.text.selectionStart;
      sync(w);
    });
    w.text.addEventListener('scroll', () => draw(w));
  });
  document.addEventListener('selectionchange', () => {
    const w = wins.find((v) => v.text === document.activeElement);
    if (w) { w.pos = w.text.selectionStart; drawAll(); }
  });
  addEventListener('resize', drawAll);
  document.fonts?.ready.then(drawAll);

  yours.pos = start.indexOf('greet(user);') + 'greet(user);'.length;
  mine.pos = start.length;

  const typeChar = (ch) => {
    const v = mine.text.value;
    mine.text.value = v.slice(0, mine.pos) + ch + v.slice(mine.pos);
    mine.pos += ch.length;
    sync(mine);
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    typeChar(line);
  } else {
    drawAll();
    let i = 0;
    const timer = setInterval(() => {
      // Stop if the visitor takes over Gaurav's window.
      if (i >= line.length || document.activeElement === mine.text) return clearInterval(timer);
      typeChar(line[i++]);
    }, 70);
  }
}
