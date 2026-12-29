// Editor demo at the top of the page.
// Both boxes hold the same text and show the other person's cursor.

const START_TEXT = `const room = joinRoom("demo");

room.on("join", (user) => {
  greet(user);
});

`;
const TYPED_LINE = '// your turn: type anywhere';

// same values as in style.css
const LINE_HEIGHT = 26;
const PADDING_TOP = 14;
const PADDING_LEFT = 6;

const editors = Array.from(document.querySelectorAll('.win')).map((el) => ({
  textarea: el.querySelector('textarea'),
  caret: el.querySelector('.caret'),
  gutter: el.querySelector('.gutter'),
  position: 0,
}));
const [gauravEditor, visitorEditor] = editors;

const ctx = document.createElement('canvas').getContext('2d');

function otherEditor(editor) {
  return editor === gauravEditor ? visitorEditor : gauravEditor;
}

function getTextWidth(textarea, text) {
  const style = getComputedStyle(textarea);
  ctx.font = `${style.fontSize} ${style.fontFamily}`;
  return ctx.measureText(text.replace(/\t/g, '  ')).width;
}

function drawCaret(editor) {
  const { textarea, caret } = editor;
  const linesBefore = textarea.value.slice(0, otherEditor(editor).position).split('\n');
  const currentLine = linesBefore[linesBefore.length - 1];

  const x = PADDING_LEFT + getTextWidth(textarea, currentLine) - textarea.scrollLeft;
  const y = PADDING_TOP + (linesBefore.length - 1) * LINE_HEIGHT - textarea.scrollTop;

  caret.style.transform = `translate(${x}px, ${y}px)`;
  caret.hidden = false;
  // put the name on the left side near the edge
  caret.classList.toggle('flip', x > textarea.clientWidth - 70);
}

function drawLineNumbers(editor) {
  const lines = editor.textarea.value.split('\n');
  editor.gutter.textContent = lines.map((_, i) => i + 1).join('\n');
  editor.gutter.scrollTop = editor.textarea.scrollTop;
}

function draw(editor) {
  drawCaret(editor);
  drawLineNumbers(editor);
}

function drawAll() {
  editors.forEach(draw);
}

// copy the text to the other editor without moving its cursor
function syncFrom(editor) {
  const target = otherEditor(editor);
  const oldText = target.textarea.value;
  const newText = editor.textarea.value;
  const shortest = Math.min(oldText.length, newText.length);

  // find the part that changed
  let start = 0;
  while (start < shortest && oldText[start] === newText[start]) {
    start++;
  }
  let sameAtEnd = 0;
  while (
    sameAtEnd < shortest - start &&
    oldText[oldText.length - 1 - sameAtEnd] === newText[newText.length - 1 - sameAtEnd]
  ) {
    sameAtEnd++;
  }

  function movePosition(position) {
    if (position <= start) return position;
    if (position >= oldText.length - sameAtEnd) {
      return position + newText.length - oldText.length;
    }
    return newText.length - sameAtEnd;
  }

  const { selectionStart, selectionEnd, scrollTop, scrollLeft } = target.textarea;
  const isFocused = document.activeElement === target.textarea;

  target.position = movePosition(target.position);
  target.textarea.value = newText;
  if (isFocused) {
    target.textarea.setSelectionRange(movePosition(selectionStart), movePosition(selectionEnd));
  }
  target.textarea.scrollTop = scrollTop;
  target.textarea.scrollLeft = scrollLeft;

  drawAll();
}

function typeText(text) {
  const { textarea, position } = gauravEditor;
  textarea.value = textarea.value.slice(0, position) + text + textarea.value.slice(position);
  gauravEditor.position += text.length;
  syncFrom(gauravEditor);
}

function startTyping() {
  let i = 0;
  const timer = setInterval(() => {
    // stop when done, or if the visitor clicks into this box
    if (i >= TYPED_LINE.length || document.activeElement === gauravEditor.textarea) {
      clearInterval(timer);
      return;
    }
    typeText(TYPED_LINE[i]);
    i++;
  }, 70);
}

editors.forEach((editor) => {
  editor.textarea.value = START_TEXT;

  editor.textarea.addEventListener('input', () => {
    editor.position = editor.textarea.selectionStart;
    syncFrom(editor);
  });
  editor.textarea.addEventListener('scroll', () => draw(editor));
});

document.addEventListener('selectionchange', () => {
  const editor = editors.find((e) => e.textarea === document.activeElement);
  if (!editor) return;
  editor.position = editor.textarea.selectionStart;
  drawAll();
});

window.addEventListener('resize', drawAll);
document.fonts?.ready.then(drawAll);

visitorEditor.position = START_TEXT.indexOf('greet(user);') + 'greet(user);'.length;
gauravEditor.position = START_TEXT.length;

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  typeText(TYPED_LINE);
} else {
  drawAll();
  startTyping();
}
