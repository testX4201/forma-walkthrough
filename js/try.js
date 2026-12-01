import { finishedHandout } from './doc.js';

const EDITS = {
  cloze: {
    label: 'Cloze passage', opt: 'hints',
    note: 'Give students the first letter of each missing word.',
    result: '<b>Changed: the cloze passage only.</b> Six gaps now show a first letter. Nothing else moved.'
  },
  bank: {
    label: 'Word bank', opt: 'sorted',
    note: 'Put the word bank in alphabetical order.',
    result: '<b>Changed: the word bank only.</b> Same six words, now alphabetical. The box kept its size.'
  },
  table: {
    label: 'Response table', opt: 'starters',
    note: 'Add sentence starters for students who need them.',
    result: '<b>Changed: the response table only.</b> Each empty answer opens with a starter. The rows kept their height.'
  },
  checks: {
    label: 'Checklist', opt: 'confidence',
    note: 'Turn this into a quick self-check: not yet, nearly, yes.',
    result: '<b>Changed: the checklist only.</b> Each line has a three-point scale. The rest of the page is untouched.'
  }
};
const ORDER = ['cloze', 'bank', 'table', 'checks'];

export async function initTry() {
  const view = document.getElementById('try-view');
  const plane = document.getElementById('try-plane');
  const regionList = document.getElementById('try-regions');
  const step = document.getElementById('try-step');
  const noteBox = document.getElementById('try-note');
  const noteText = document.getElementById('try-note-text');
  const applyBtn = document.getElementById('try-apply');
  const resultBox = document.getElementById('try-result');
  const resultText = document.getElementById('try-result-text');
  const undoBtn = document.getElementById('try-undo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const applied = new Set();
  let selected = null;

  await document.fonts.load('400 12px DocSans');
  const opts = () => Object.fromEntries(ORDER.map((k) => [EDITS[k].opt, applied.has(k)]));
  plane.innerHTML = finishedHandout(opts());
  const doc = plane.firstElementChild;
  const regionEl = (name) => doc.querySelector(`[data-region="${name}"]`);
  const rectOf = (name) => { const el = regionEl(name); return { x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight }; };

  // Pointer targets drawn on the page; keyboard users get the matching list in the panel.
  const marks = {};
  const listBtns = {};
  for (const name of ORDER) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'region'; b.tabIndex = -1; b.dataset.label = EDITS[name].label;
    b.setAttribute('aria-hidden', 'true');
    b.addEventListener('click', () => select(name));
    plane.append(b); marks[name] = b;
    const li = document.createElement('button');
    li.type = 'button';
    li.innerHTML = `<span>${EDITS[name].label}</span><span class="done" hidden>Edited</span>`;
    li.setAttribute('aria-pressed', 'false');
    li.addEventListener('click', () => select(name));
    regionList.append(li); listBtns[name] = li;
  }
  const allBtn = document.createElement('button');
  allBtn.type = 'button'; allBtn.className = 'try-all'; allBtn.textContent = 'Show the whole page';
  allBtn.addEventListener('click', () => select(null));

  function placeMarks() {
    for (const name of ORDER) {
      const r = rectOf(name), pad = 8;
      Object.assign(marks[name].style, { left: `${r.x - pad}px`, top: `${r.y - pad}px`, width: `${r.w + pad * 2}px`, height: `${r.h + pad * 2}px` });
    }
  }

  let cam = { s: 1, tx: 0, ty: 0 };
  function frame(rect, maxS) {
    const w = view.clientWidth, h = view.clientHeight, pad = 18;
    const s = Math.min((w - pad * 2) / rect.w, (h - pad * 2) / rect.h, maxS);
    cam = { s, tx: (w - rect.w * s) / 2 - rect.x * s, ty: (h - rect.h * s) / 2 - rect.y * s };
    plane.style.transform = `translate(${cam.tx}px,${cam.ty}px) scale(${s})`;
  }
  const PAGE = { x: 0, y: 0, w: 794, h: 1123 };
  const reframe = () => {
    if (!selected) return frame(PAGE, 1);
    const r = rectOf(selected), narrow = view.clientWidth < 600;
    // Phones crop to the start of the region so its text stays legible.
    const w = narrow ? Math.min(r.w, 430) : r.w;
    frame({ x: r.x - 20, y: r.y - 50, w: w + 40, h: r.h + 100 }, narrow ? 1 : 1.3);
  };

  function select(name) {
    selected = name;
    view.classList.toggle('has-selection', !!name);
    for (const k of ORDER) {
      const on = k === name;
      marks[k].setAttribute('aria-pressed', String(on));
      listBtns[k].setAttribute('aria-pressed', String(on));
    }
    reframe();
    if (!name) {
      step.textContent = 'Select a region on the handout.';
      noteBox.hidden = true; resultBox.hidden = true; allBtn.remove();
      return;
    }
    step.textContent = `Selected: ${EDITS[name].label.toLowerCase()}`;
    noteBox.hidden = false;
    noteText.textContent = EDITS[name].note;
    const done = applied.has(name);
    applyBtn.disabled = done;
    applyBtn.textContent = done ? 'Applied' : 'Apply to this region';
    resultBox.hidden = !done;
    if (done) resultText.innerHTML = EDITS[name].result;
    resultBox.after(allBtn);
  }

  function swap(name) {
    const fresh = document.createElement('div');
    fresh.innerHTML = finishedHandout(opts());
    const next = fresh.querySelector(`[data-region="${name}"]`);
    const prev = regionEl(name);
    const first = name === 'bank' ? new Map([...prev.querySelectorAll('.w')].map((w) => [w.dataset.word, w.getBoundingClientRect()])) : null;
    prev.replaceWith(next);
    if (reduced.matches) return;
    if (first) {
      // FLIP: each word travels from its old cell to its new one.
      next.querySelectorAll('.w').forEach((w, i) => {
        const a = first.get(w.dataset.word), b = w.getBoundingClientRect();
        if (!a) return;
        w.animate([{ transform: `translate(${(a.left - b.left) / cam.s}px,${(a.top - b.top) / cam.s}px)`, background: 'rgb(246 201 69 / .8)' }, { transform: 'none', background: 'rgb(246 201 69 / 0)' }],
          { duration: 900, delay: i * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      });
      return;
    }
    next.querySelectorAll('.starter, .gap.hint b, .scale').forEach((el, i) => {
      el.animate([{ opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }],
        { duration: 650, delay: 120 + i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    });
    next.animate([{ backgroundColor: 'rgb(246 201 69 / .45)' }, { backgroundColor: 'rgb(246 201 69 / 0)' }], { duration: 1400, easing: 'ease-out' });
  }

  applyBtn.addEventListener('click', () => {
    if (!selected || applied.has(selected)) return;
    applied.add(selected);
    swap(selected);
    listBtns[selected].querySelector('.done').hidden = false;
    applyBtn.disabled = true; applyBtn.textContent = 'Applied';
    resultText.innerHTML = EDITS[selected].result;
    resultBox.hidden = false;
    undoBtn.focus({ preventScroll: true });
  });
  undoBtn.addEventListener('click', () => {
    if (!selected || !applied.has(selected)) return;
    applied.delete(selected);
    swap(selected);
    listBtns[selected].querySelector('.done').hidden = true;
    applyBtn.disabled = false; applyBtn.textContent = 'Apply to this region';
    resultBox.hidden = true;
    applyBtn.focus({ preventScroll: true });
  });

  // Mouse users can also drag a box around any part of the page.
  const lasso = document.createElement('div');
  lasso.className = 'marquee-live';
  view.append(lasso);
  let drag = null;
  view.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('.region')) return;
    const vr = view.getBoundingClientRect();
    drag = { x0: e.clientX - vr.left, y0: e.clientY - vr.top, vr };
    view.setPointerCapture(e.pointerId);
  });
  view.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const x = e.clientX - drag.vr.left, y = e.clientY - drag.vr.top;
    Object.assign(lasso.style, { display: 'block', left: `${Math.min(x, drag.x0)}px`, top: `${Math.min(y, drag.y0)}px`, width: `${Math.abs(x - drag.x0)}px`, height: `${Math.abs(y - drag.y0)}px` });
    drag.x1 = x; drag.y1 = y;
  });
  view.addEventListener('pointerup', () => {
    if (!drag) return;
    lasso.style.display = 'none';
    const d = drag; drag = null;
    if (d.x1 === undefined || Math.abs(d.x1 - d.x0) < 12 || Math.abs(d.y1 - d.y0) < 12) return;
    const toPage = (x, y) => ({ x: (x - cam.tx) / cam.s, y: (y - cam.ty) / cam.s });
    const a = toPage(Math.min(d.x0, d.x1), Math.min(d.y0, d.y1)), b = toPage(Math.max(d.x0, d.x1), Math.max(d.y0, d.y1));
    let best = null, bestArea = 0;
    for (const name of ORDER) {
      const r = rectOf(name);
      const ox = Math.max(0, Math.min(b.x, r.x + r.w) - Math.max(a.x, r.x)), oy = Math.max(0, Math.min(b.y, r.y + r.h) - Math.max(a.y, r.y));
      if (ox * oy > bestArea) { bestArea = ox * oy; best = name; }
    }
    if (best) select(best);
  });

  placeMarks();
  reframe();
  new ResizeObserver(() => { placeMarks(); reframe(); }).observe(view);
  window.tryEdit = { select, apply: () => applyBtn.click(), undo: () => undoBtn.click() };
}
