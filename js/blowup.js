import { renderMathResource } from './math-resources.js';
import { ease, clamp, mix, snapToScreens } from './reflow.js';

// Four copies of one mathematical handout reveal its actual document layers.
const LAYERS = [
  { l: 'page', title: 'Page', sel: '.mx-header', detail: () => 'A4 · margins and running header' },
  { l: 'table', title: 'Structure', sel: '.mx-theorem', detail: () => 'Theorem rule and spacing' },
  { l: 'diagram', title: 'Diagram', sel: '.mx-circle', detail: () => 'Circle, chords and marked angles' },
  { l: 'text', title: 'Mathematics', sel: '.mx-header', detail: () => 'Theorem, proof and exercises' }
];
const CAPS = [
  [0, 'A complete circle geometry handout, ready to teach.'],
  [0.1, 'The page separates into its layout, diagram and mathematical text.'],
  [0.4, 'The diagram and theorem work together: both angles stand on the same arc.'],
  [0.52, 'The central angle is twice the angle at the circumference.'],
  [0.7, 'Put the layers back together as a printable page.']
];
const seg = (t, a, b) => clamp((t - a) / (b - a));

export function initBlowup() {
  const story = document.querySelector('.blow-story');
  const stage = story.querySelector('.blow-stage');
  const plane = stage.querySelector('.blow-plane');
  const tilt = stage.querySelector('.blow-tilt');
  const labelsBox = stage.querySelector('.blow-labels');
  const leaders = stage.querySelector('.blow-leaders');
  const badge = stage.querySelector('.blow-badge');
  const cap = stage.querySelector('.blow-cap');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  const layers = LAYERS.map((L) => {
    const el = tilt.querySelector(`.bl-${L.l}`);
    el.innerHTML = renderMathResource('circle-geometry');
    const hx = el.firstElementChild;
    const label = document.createElement('div');
    label.className = 'blow-label';
    label.innerHTML = `<b>${L.title}</b><span>${L.detail(hx)}</span>`;
    labelsBox.append(label);
    return { ...L, el, hx, label, anchor: hx.querySelector(L.sel) };
  });
  const diagram = layers.find((L) => L.l === 'diagram');
  const sel = document.createElement('i');
  sel.className = 'bl-sel';
  diagram.hx.append(sel);
  const tl = diagram.hx.querySelector('.mx-circle');
  badge.textContent = 'Diagram · same arc';
  const placeSel = () => {
    const row = tl.closest('.mx-geom');
    Object.assign(sel.style, { left: `${row.offsetLeft - 10}px`, top: `${row.offsetTop - 10}px`, width: '270px', height: '222px' });
  };

  let area = { w: 1, h: 1 }, vh = innerHeight, narrow = false, wide = false;
  // Wide screens: the heading sits in the stage's left half and the flat page on the right, so the stage is full;
  // the heading steps aside while the layers are apart and their labels need the room.
  const head = story.parentElement.querySelector(':scope > .wrap');
  function layout() {
    vh = innerHeight;
    narrow = innerWidth < 900;
    wide = innerWidth >= 1100 && innerHeight >= 640 && !reduced.matches;
    head.classList.toggle('blow-head', wide);
    if (wide && head.parentElement !== stage) stage.prepend(head);
    if (!wide && head.parentElement === stage) story.before(head);
    area = { w: stage.clientWidth, h: stage.clientHeight };
    story.style.height = `${snapToScreens(story, reduced.matches ? vh : vh * 2.55)}px`;
    placeSel();
  }

  let capIdx = -1;
  function render(p) {
    const e = ease.inOut(seg(p, 0.08, 0.34)) * (1 - ease.inOut(seg(p, 0.72, 0.92)));
    const top = narrow ? 70 : 96, bottom = narrow ? 150 : 120;
    const fit = Math.min((area.w - 40) / 794, (area.h - top - bottom) / 1123);
    const s = fit * mix(1, narrow ? 0.62 : 0.7, e);
    const cx = mix(wide ? area.w * 0.68 : area.w / 2, area.w / 2 + (narrow ? 0 : 90), wide ? ease.inOut(seg(p, 0.06, 0.3)) * (1 - ease.inOut(seg(p, 0.76, 0.94))) : e), cy = top + (area.h - top - bottom) / 2 - 34 * e;
    plane.style.transform = `translate(${(cx - 397 * s).toFixed(1)}px,${(cy - 561.5 * s).toFixed(1)}px) scale(${s.toFixed(4)})`;
    tilt.style.transform = e > 0.001 ? `rotateX(${(54 * e).toFixed(2)}deg) rotateZ(${(-34 * e).toFixed(2)}deg)` : 'none';
    stage.style.setProperty('--e', e.toFixed(3));
    if (wide) head.style.opacity = (1 - seg(p, 0.06, 0.18) + seg(p, 0.8, 0.92)).toFixed(3);
    const gap = narrow ? 250 : 300;
    const f = seg(p, 0.4, 0.46) * (1 - seg(p, 0.62, 0.68));
    layers.forEach((L, i) => {
      L.el.style.transform = e > 0.001 ? `translateZ(${((i - 1.5) * gap * e).toFixed(1)}px)` : 'none';
      L.el.style.opacity = L.l === 'diagram' || L.l === 'page' ? '1' : (1 - 0.72 * f).toFixed(3);
    });
    layers[0].el.style.opacity = (1 - 0.35 * f).toFixed(3);
    sel.style.opacity = f.toFixed(3);

    // Flat labels with leader lines, placed beside each layer's anchor on screen.
    const lo = seg(p, 0.28, 0.36) * (1 - seg(p, 0.7, 0.74));
    labelsBox.style.opacity = lo.toFixed(3);
    leaders.style.opacity = lo.toFixed(3);
    let paths = '';
    if (lo > 0.01) {
      const sr = stage.getBoundingClientRect();
      const boxes = layers.map((L) => {
        const r = L.anchor.getBoundingClientRect();
        const ax = r.left - sr.left, ay = r.top - sr.top + r.height / 2;
        const w = L.label.offsetWidth, h = L.label.offsetHeight;
        const left = ax - w - 36 > 8;
        return { L, w, h, left, ay, x: left ? ax - w - 36 : Math.min(area.w - w - 8, r.right - sr.left + 36), y: ay - h / 2, tx: left ? ax : r.right - sr.left };
      }).sort((a, b) => a.y - b.y);
      // labels on the left share one edge, clear of the sheets, so they read as a legend
      const edge = Math.min(...boxes.filter((b) => b.left).map((b) => b.x));
      boxes.forEach((b) => { if (b.left) b.x = edge; });
      // two anchors can land at almost the same height: those labels step apart by half the overlap each
      for (let pass = 0; pass < 3; pass++) for (let i = 1; i < boxes.length; i++) for (let j = 0; j < i; j++) {
        const a = boxes[j], b = boxes[i], over = a.y + a.h + 8 - b.y;
        if (over > 0 && a.x < b.x + b.w + 8 && b.x < a.x + a.w + 8) { a.y -= over / 2; b.y += over / 2; }
      }
      boxes.forEach(({ L, w, h, left, ay, x, y, tx }) => {
        L.label.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
        const ex = left ? x + w + 6 : x - 6, ly = y + h / 2;
        // a short level stub out of the label, then straight to the anchor
        paths += `<path d="M${ex.toFixed(1)} ${ly.toFixed(1)}h${left ? 10 : -10}L${tx.toFixed(1)} ${ay.toFixed(1)}"/><circle cx="${tx.toFixed(1)}" cy="${ay.toFixed(1)}" r="3.5"/>`;
      });
    }
    leaders.innerHTML = paths;

    const bo = seg(p, 0.53, 0.56) * (1 - seg(p, 0.66, 0.7));
    badge.style.opacity = bo.toFixed(3);
    if (bo > 0.01) {
      const sr = stage.getBoundingClientRect(), r = sel.getBoundingClientRect();
      badge.style.transform = `translate(${(Math.min(area.w - badge.offsetWidth - 8, r.right - sr.left - badge.offsetWidth * 0.6)).toFixed(1)}px,${(r.top - sr.top - badge.offsetHeight - 6).toFixed(1)}px)`;
    }
    let ci = 0;
    CAPS.forEach(([t], k) => { if (p >= t) ci = k; });
    if (ci !== capIdx) {
      capIdx = ci; cap.textContent = CAPS[ci][1];
      if (!reduced.matches) cap.animate?.([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 380, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  }

  let target = 0, shown = 0, running = false, last = performance.now();
  const read = () => {
    if (reduced.matches) { target = 0.56; return; }
    const top = story.getBoundingClientRect().top + scrollY;
    target = clamp((scrollY - top) / Math.max(1, story.offsetHeight - vh));
  };
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    read();
    shown = reduced.matches ? target : shown + (target - shown) * (1 - Math.exp(-dt * 8));
    if (Math.abs(target - shown) < 0.0005) shown = target;
    render(shown);
    if (running) requestAnimationFrame(frame);
  }
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
    else if (!en.isIntersecting) running = false;
  }).observe(story);
  const relayout = () => { layout(); read(); shown = target; render(shown); };
  addEventListener('resize', relayout);
  reduced.addEventListener('change', relayout);
  relayout();
  window.seekBlowup = (p) => { running = false; shown = target = p; render(p); };
}
