import { createReflow, ease, clamp, mix, PAGE, snapToScreens } from './reflow.js';
import { roughTemplate, handoutTemplate } from './doc.js';
import { initPageHelper } from './page-helper.js';

const DUR = 36;

// Reflow segments between authored layouts. Order keys stagger atoms.
const wordKey = (id) => {
  const m = id.match(/^[wm](\d)$/);
  return m ? (+m[1] - 1) / 6 : 0;
};
const SEG = [
  { a: 'R', b: 'A', t0: 6.4, t1: 9.8, spread: 0.5 },
  { a: 'A', b: 'B', t0: 16.55, t1: 17.75, spread: 0.45, keyFn: wordKey },
  { a: 'B', b: 'C', t0: 19.9, t1: 21.5, spread: 0, curve: ease.smooth },
  { a: 'C', b: 'D', t0: 27.45, t1: 29.25, spread: 0.35 },
  { a: 'D', b: 'F', t0: 32.0, t1: 33.4, spread: 0.2 }
];

const CHAPTERS = [
  { t0: 0, t1: 5.4, still: 4.2, title: 'Start with what you have', short: 'Your worksheet', kind: 'Your material',
    text: 'Last year’s worksheet, pasted from Word: Arial, a bold heading and one long table. Select the page and tell Forma what it needs.' },
  { t0: 5.4, t1: 12.4, still: 8.6, title: 'Separate the activities', short: 'Separate tasks', kind: 'Layout decision · whole page',
    text: 'The table becomes three numbered tasks, each with its own instruction and its own space. The wording stays yours.' },
  { t0: 12.4, t1: 18.6, still: 18.2, title: 'Box the word bank', short: 'Word bank', kind: 'Local edit · six words',
    text: 'Select the words and say what you want. Only those six words move; nothing else on the page shifts.' },
  { t0: 18.6, t1: 23.6, still: 23.0, title: 'Give the answers room', short: 'Columns', kind: 'Local edit · two columns',
    text: 'Drag a column edge and the text reflows as you go: wider for the response, narrower for the evidence.' },
  { t0: 23.6, t1: 30.4, still: 30.0, title: 'Make room to write', short: 'Writing space', kind: 'Local edit · marked area',
    text: 'Mark the empty rows and say what students need. Rows grow, ruled lines appear and task 3 moves down to make room.' },
  { t0: 30.4, t1: DUR, still: 34.6, title: 'Check the page', short: 'Check A4', kind: 'Layout decision · whole page',
    text: 'One side of A4, printer-safe margins, black ink only. Still a worksheet, just a clearer one.' }
];

const NOTES = [
  { t0: 3.0, t1: 4.5, type: [3.1, 3.85], apply: 3.9, click: 4.45, region: 'page',
    text: 'Make this a clear A4 handout.' },
  { t0: 14.95, t1: 16.45, type: [15.05, 15.8], apply: 15.85, click: 16.45, region: 'bank',
    text: 'Box these words to tick off.' },
  { t0: 25.85, t1: 27.35, type: [25.95, 26.75], apply: 26.8, click: 27.35, region: 'rows',
    text: 'Give each answer three lines.' }
];
const BADGES = [
  { t0: 17.8, t1: 18.55, text: 'Changed: word bank only', region: 'bankB' },
  { t0: 21.7, t1: 23.5, text: 'Changed: column widths only', region: 'head' },
  { t0: 29.3, t1: 30.3, text: 'Changed: rows 2–4 only', region: 'rowsD' }
];

export async function initStory() {
  const helper = initPageHelper();
  let helperInterrupted = false, activeHelperNote = null;
  const story = document.querySelector('.story');
  const stage = document.getElementById('stage');
  const plane = stage.querySelector('.plane');
  const tilt = stage.querySelector('.tilt');
  const L = {
    sheet: stage.querySelector('.l-sheet'), frames: stage.querySelector('.l-frames'),
    text: stage.querySelector('.l-text'), marks: stage.querySelector('.l-marks')
  };
  const tags = stage.querySelectorAll('.tag');
  L.sheet.append(tags[0]); L.frames.append(tags[1]); L.text.append(tags[2]);
  const marquee = stage.querySelector('.marquee');
  const note = document.getElementById('note');
  note.setAttribute('aria-hidden','true');note.inert=true;note.style.display='none';
  const noteText = note.querySelector('.note-text');
  const noteApply = note.querySelector('.note-apply');
  const badge = document.getElementById('badge');
  const thread = document.getElementById('thread');
  const threadPath = thread.querySelector('path');
  const threadDot = thread.querySelector('circle');
  const chaptersEl = document.getElementById('chapters');
  const tip = document.getElementById('tip');
  const cursor = document.getElementById('cursor');
  const cursorUse = cursor.querySelector('use');
  const ripple = document.getElementById('ripple');
  cursor.classList.add('walkthrough-cursor');ripple.classList.add('walkthrough-ripple');
  cursor.setAttribute('aria-hidden','true');cursor.setAttribute('focusable','false');ripple.setAttribute('aria-hidden','true');
  document.body.append(cursor,ripple);
  const caption = document.getElementById('caption');
  const capBody = caption.querySelector('.caption-body');
  const capKind = document.getElementById('cap-kind');
  const capTitle = document.getElementById('cap-title');
  const capText = document.getElementById('cap-text');
  const chapterList = document.getElementById('chapters');
  const playBtn = document.getElementById('play');
  const camAreaEl = stage.querySelector('.cam-area');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const narrowQuery = matchMedia('(max-width: 900px), (orientation: portrait) and (max-width: 1100px)');

  const engine = createReflow();
  await Promise.all([document.fonts.load('400 12px DocSans'), document.fonts.load('700 12px DocSans'), document.fonts.load('500 16px "Inter V"')]);
  engine.measure('R', 'r', roughTemplate());
  const H = handoutTemplate();
  for (const s of ['A', 'B', 'C', 'D', 'F']) engine.measure(s, `f s${s}`, H);
  engine.build('F', L);
  for (const [id, rec] of engine.states.F) if (rec.center) engine.atoms.get(id).el.classList.add('center');

  // Region helpers in page coordinates.
  const R = (key, ids, pad = 0) => engine.rectIn(key, ids, pad);
  const RU = (keys, ids, pad = 0) => engine.union(keys.map((k) => R(k, ids)), pad);
  const pt = (key, id, fx, fy) => { const r = engine.states[key].get(id); return { x: r.x + r.w * fx, y: r.y + r.h * fy }; };
  const rowIds = ['fq2', 'fa2', 'fe2', 'fq3', 'fa3', 'fe3', 'fq4', 'fa4', 'fe4'];
  const regions = {
    page: () => ({ x: 84, y: 96, w: 626, h: 560 }),
    bank: () => R('A', ['w1', 'w6', 'wl', 'fc2'], 6),
    bankB: () => R('B', ['fc2'], 0),
    head: () => R('C', ['fh1', 'fh2', 'fh3'], 0),
    rows: () => R('C', rowIds, 0),
    rowsD: () => R('D', rowIds, 0)
  };

  // Camera keyframes: page rectangles to frame, per layout.
  const FULL = () => ({ x: -36, y: -30, w: 866, h: 1186 });
  const EXPL = () => ({ x: -470, y: -230, w: 1734, h: 1300 });
  const BANK = () => RU(['A', 'B'], ['ft1', 'p1', 'p2', 'fc2'], 30);
  const HEAD = () => RU(['B', 'C'], ['fh1', 'fh2', 'fh3', 'fq1', 'fa1', 'fe1', 'fq2'], 34);
  const ROWS_C = () => R('C', [...rowIds, 'fbd'], 34);
  const ROWS_D = () => R('D', [...rowIds, 'fbd'], 34);
  // Phones: crop tighter and pan, so the active text is readable.
  const crop = (r, fx0, fx1) => ({ x: r.x + r.w * fx0, y: r.y, w: r.w * (fx1 - fx0), h: r.h });
  const BANK_P = () => R('A', ['p2', 'fc2'], 14);
  const BANKB_P = () => R('B', ['fc2'], 18);
  const HEAD_P = () => RU(['B', 'C'], ['fh2', 'fh3', 'fa1', 'fe1'], 14);
  const ROWS_P = () => R('C', rowIds, 16);
  const ROWSD_P = () => crop(R('D', [...rowIds], 16), 0.25, 1);

  const CAM = {
    wide: [
      [0, FULL], [12.4, FULL],
      [13.4, BANK], [18.6, BANK], [19.4, HEAD], [23.6, HEAD], [24.4, ROWS_C], [27.45, ROWS_C],
      [29.25, ROWS_D], [30.4, ROWS_D], [31.4, FULL], [DUR, FULL]
    ],
    narrow: [
      [0, FULL], [12.4, FULL],
      [13.4, () => crop(BANK_P(), 0, 0.62)], [14.0, () => crop(BANK_P(), 0, 0.62)], [14.9, () => crop(BANK_P(), 0.38, 1)],
      [16.4, () => crop(BANK_P(), 0.38, 1)], [16.9, BANKB_P], [18.6, BANKB_P],
      [19.4, HEAD_P], [23.6, HEAD_P], [24.4, ROWS_P], [27.45, ROWS_P], [29.25, ROWSD_P], [30.4, ROWSD_P],
      [31.4, FULL], [DUR, FULL]
    ]
  };

  // Cursor path: [time, target, icon]. Targets return stage (screen) coordinates.
  let cam = { s: 1, tx: 0, ty: 0, rot: 0, ex: 0 };
  const project = (p) => {
    const c = Math.cos(cam.rot), s = Math.sin(cam.rot);
    const x = p.x * cam.s, y = p.y * cam.s;
    return { x: cam.tx + x * c - y * s, y: cam.ty + x * s + y * c };
  };
  const P = (fn) => () => project(fn());
  const applyPoint = () => {
    const hp = helper.applyPoint();
    if (hp) {const sr=stage.getBoundingClientRect();return {x:hp.x-sr.left,y:hp.y-sr.top};}
    const r = noteApply.getBoundingClientRect(), sr = stage.getBoundingClientRect();
    return { x: r.left - sr.left + r.width * 0.55, y: r.top - sr.top + r.height * 0.6 };
  };
  const away = () => ({ x: area.x + area.w + 60, y: area.y + area.h * 0.62 });
  const divider = () => { const r = engine.now('fh3'); return project({ x: r.x, y: r.y + r.h * 0.55 }); };
  const CURSOR = [
    [0.6, away, 'arrow'], [1.5, P(() => pt('R', 'title', 0, 0.55)), 'text'], [1.8, P(() => pt('R', 'title', 0, 0.55)), 'text'],
    [3.0, P(() => pt('R', 'ftbl', 1, 1)), 'text'], [3.45, P(() => pt('R', 'ftbl', 1, 1)), 'arrow'], [4.25, applyPoint, 'arrow'],
    [4.6, applyPoint, 'arrow'], [5.3, away, 'arrow'],
    [13.2, away, 'arrow'], [13.8, P(() => pt('A', 'w1', 0, 0.55)), 'text'], [14.0, P(() => pt('A', 'w1', 0, 0.55)), 'text'],
    [14.9, P(() => pt('A', 'w6', 1, 0.55)), 'text'], [15.85, P(() => pt('A', 'w6', 1, 0.55)), 'arrow'], [16.3, applyPoint, 'arrow'],
    [16.6, applyPoint, 'arrow'], [17.3, away, 'arrow'],
    [19.0, away, 'arrow'], [19.7, divider, 'cols'], [19.9, divider, 'cols'], [21.5, divider, 'cols'], [21.9, divider, 'cols'], [22.6, away, 'arrow'],
    [24.2, away, 'arrow'], [24.7, P(() => pt('C', 'fq2', 0, 0)), 'cross'], [24.85, P(() => pt('C', 'fq2', 0, 0)), 'cross'],
    [25.8, P(() => pt('C', 'fe4', 1, 1)), 'cross'], [26.75, P(() => pt('C', 'fe4', 1, 1)), 'arrow'], [27.2, applyPoint, 'arrow'],
    [27.5, applyPoint, 'arrow'], [28.2, away, 'arrow']
  ];
  const CURSOR_ON = [[0.6, 5.3], [13.2, 17.3], [19.0, 22.6], [24.2, 28.2]];


  // ---------- layout ----------
  let area = { x: 0, y: 0, w: 1, h: 1 }, narrow = false, vh = innerHeight, pps = 120;
  function layout() {
    vh = innerHeight;
    const sr = stage.getBoundingClientRect();
    const a = camAreaEl.getBoundingClientRect();
    area = { x: a.left - sr.left, y: a.top - sr.top, w: a.width, h: a.height };
    stage.querySelector('.cam').style.perspectiveOrigin = `${(area.x + area.w / 2).toFixed(0)}px ${(area.y + area.h / 2).toFixed(0)}px`;
    narrow = narrowQuery.matches;
    pps = Math.max(56, vh * 0.07);
    story.style.height = `${snapToScreens(story, reduced.matches ? vh * 1.15 : DUR * pps + vh)}px`;
  }

  const fit = (r, maxS) => {
    const s = Math.min(area.w / r.w, area.h / r.h, maxS);
    return { s, tx: area.x + (area.w - r.w * s) / 2 - r.x * s, ty: area.y + (area.h - r.h * s) / 2 - r.y * s, rot: 0 };
  };
  const lerpRect = (a, b, p) => {
    const cxa = a.x + a.w / 2, cya = a.y + a.h / 2, cxb = b.x + b.w / 2, cyb = b.y + b.h / 2;
    const w = a.w * Math.pow(b.w / a.w, p), h = a.h * Math.pow(b.h / a.h, p);
    return { x: mix(cxa, cxb, p) - w / 2, y: mix(cya, cyb, p) - h / 2, w, h };
  };
  function cameraAt(t) {
    const keys = CAM[narrow ? 'narrow' : 'wide'];
    let i = 0;
    while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
    const [ta, fa, exa = 0] = keys[i], [tb, fb, exb = 0] = keys[i + 1];
    const p = ease.inOut(clamp((t - ta) / (tb - ta)));
    const r = lerpRect(fa(), fb(), p);
    const c = fit(r, narrow ? 1.08 : 1.55);
    c.ex = mix(exa, exb, p);
    return c;
  }

  // ---------- render one frame ----------
  let shownChapter = -1;
  function render(t, ip) {
    // Document state
    let seg = null;
    for (const s of SEG) if (t >= s.t0) seg = s;
    if (!seg) engine.blend('R', 'R', 0);
    else engine.blend(seg.a, seg.b, (t - seg.t0) / (seg.t1 - seg.t0), seg);

    // Camera (hero pose blends into the first framing)
    cam = cameraAt(t);
    plane.style.transform = `translate3d(${cam.tx.toFixed(2)}px,${cam.ty.toFixed(2)}px,0) rotate(${cam.rot.toFixed(4)}rad) scale(${cam.s.toFixed(4)})`;
    const ex = cam.ex;
    tilt.style.transform = ex > 0.001 ? `rotateX(${(ex * 50).toFixed(2)}deg) rotateZ(${(ex * -34).toFixed(2)}deg)` : 'none';
    stage.style.setProperty('--ex', ex.toFixed(3));
    L.frames.style.transform = ex > 0.001 ? `translateZ(${(ex * 150).toFixed(1)}px)` : 'none';
    L.text.style.transform = ex > 0.001 ? `translateZ(${(ex * 300).toFixed(1)}px)` : 'none';
    L.marks.style.transform = ex > 0.001 ? `translateZ(${(ex * 340).toFixed(1)}px)` : 'none';
    const tagO = clamp((ex - 0.55) / 0.4);
    tags.forEach((tg) => { tg.style.opacity = tagO.toFixed(3); });

    // Selection highlights
    const hlInk = (a) => `rgb(179 215 255 / ${a.toFixed(3)})`;
    let hlFade = 1;
    const hl = new Map();
    if (t > 1.8 && t < 5.4) {
      const dp = clamp((t - 1.8) / 1.2), y0 = pt('R', 'title', 0, 0).y, y1 = pt('R', 'ftbl', 1, 1).y;
      const yc = mix(y0, y1, ease.smooth(dp));
      for (const [id, r] of engine.states.R) if (!r.frame && !r.line && r.op > 0.5 && r.html.trim()) hl.set(id, clamp((yc - r.y) / Math.max(12, r.h)));
      hlFade = 1 - clamp((t - 4.6) / 0.6);
    } else if (t > 14.0 && t < 17.0) {
      const dp = clamp((t - 14.0) / 0.9), x0 = pt('A', 'w1', 0, 0).x, x1 = pt('A', 'w6', 1, 0).x;
      const xc = mix(x0, x1, ease.smooth(dp));
      for (const id of ['w1', 'm1', 'w2', 'm2', 'w3', 'm3', 'w4', 'm4', 'w5', 'm5', 'w6']) { const r = engine.states.A.get(id); hl.set(id, clamp((xc - r.x) / r.w)); }
      hlFade = 1 - clamp((t - 16.5) / 0.4);
    }
    for (const id of engine.ids()) {
      const v = hl.get(id) || 0;
      engine.setVar(id, '--hl', v.toFixed(3));
      if (v) engine.setVar(id, '--hl-ink', hlInk(hlFade));
    }

    // Marquee for the writing-space region
    const mq = R('C', rowIds, 0);
    if (t > 24.85 && t < 28.2) {
      const dp = ease.smooth(clamp((t - 24.85) / 0.95));
      const live = engine.nowUnion(rowIds, 0);
      const box = t > 27.45 ? live : mq;
      marquee.setAttribute('x', box.x - 6); marquee.setAttribute('y', box.y - 6);
      marquee.setAttribute('width', Math.max(0, box.w * dp + 12)); marquee.setAttribute('height', Math.max(0, box.h * dp + 12));
      marquee.style.strokeDashoffset = '0';
      marquee.style.opacity = String(1 - clamp((t - 27.6) / 0.6));
    } else marquee.style.opacity = '0';

    // A4 guides
    const g = clamp((t - 31.0) / 0.7) * (1 - clamp((t - 35.3) / 0.6));
    L.sheet.style.setProperty('--guides', g.toFixed(3));
    L.sheet.style.setProperty('--stamp', ease.out(clamp((t - 33.5) / 0.45)).toFixed(3));

    renderNote(t, ip);
    renderBadge(t);
    renderTip(t);
    renderCursor(t, ip);
    renderCaption(t, ip);
  }

  function regionScreen(name) {
    const r = regions[name]();
    const a = project({ x: r.x, y: r.y }), b = project({ x: r.x + r.w, y: r.y + r.h });
    return { x: a.x, y: a.y, w: b.x - a.x, h: b.y - a.y };
  }
  function placeBeside(r, w, h) {
    const gap = 18, A = area;
    if (narrow) {
      const top = r.y + r.h / 2 > A.y + A.h / 2;
      return { x: clamp(r.x + 12, A.x + 4, A.x + A.w - w - 4), y: top ? A.y + 4 : A.y + A.h - h - 4 };
    }
    if (r.x + r.w + gap + w < A.x + A.w + 30) return { x: r.x + r.w + gap, y: clamp(r.y, A.y, A.y + A.h - h) };
    if (r.x - gap - w > A.x - 30) return { x: r.x - gap - w, y: clamp(r.y, A.y, A.y + A.h - h) };
    return { x: clamp(r.x + r.w - w, A.x, A.x + A.w - w), y: clamp(r.y + r.h + gap, A.y, A.y + A.h - h) };
  }

  // Desktop notes sit in the caption column like a conversation sidebar; phones use the free edge.
  function notePlace(rs, w, h) {
    if (narrow) return placeBeside(rs, w, h);
    const sr = stage.getBoundingClientRect();
    const top = chaptersEl.getBoundingClientRect().bottom - sr.top, bottom = capBody.getBoundingClientRect().top - sr.top;
    const x = caption.getBoundingClientRect().left - sr.left;
    return { x, y: Math.max(top + 24, (top + bottom) / 2 - h / 2) };
  }
  // A stationary, character-free glass composer carries the prepared requests.
  function renderNote(t, ip) {
    note.style.opacity = '0';
    const sr = stage.getBoundingClientRect();
    const inView = sr.bottom > 80 && sr.top < innerHeight - 80;
    helper.setWalkthroughVisible(inView);
    const n = NOTES.find(x => t >= x.t0 - .8 && t < x.click + 1);
    const manualHelpOpen = document.querySelector('.page-helper.is-open');
    if (!n || !inView || helperInterrupted || manualHelpOpen || ip < .98) {
      activeHelperNote=null;helper.updateWalkthrough({active:false});thread.style.opacity='0';return;
    }
    activeHelperNote=n;
    const typed = n.type ? clamp((t-n.type[0])/(n.type[1]-n.type[0])) : 1;
    const rs = regionScreen(n.region);
    const w = narrow ? Math.min(270,area.w-16) : Math.min(330,caption.clientWidth);
    const pos = narrow
      ? {x:area.x+area.w-w-4,y:area.y+area.h-68}
      : notePlace(rs,w,62);
    helper.updateWalkthrough({active:true,t,text:n.text,progress:typed,
      click:t>n.click-.06&&t<n.click+.12,rect:{x:sr.left+pos.x,y:sr.top+pos.y,w},reduced:reduced.matches});
    const hp=helper.applyPoint();
    const linkOn=clamp((t-(n.t0-.1))/.3)*(1-clamp((t-n.click-.3)/.5));
    if(hp&&linkOn>.01){
      const from={x:hp.x-sr.left-w+48,y:hp.y-sr.top};
      const to={x:clamp(from.x,rs.x+4,rs.x+rs.w-4),y:rs.y+rs.h*.5};
      const mx=(from.x+to.x)/2;
      threadPath.setAttribute('d',`M${from.x.toFixed(1)} ${from.y.toFixed(1)}Q${mx.toFixed(1)} ${from.y.toFixed(1)} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`);
      threadDot.setAttribute('cx',to.x);threadDot.setAttribute('cy',to.y);
    }
    thread.style.opacity=linkOn.toFixed(3);
  }

  function renderBadge(t) {
    const b = BADGES.find((x) => t >= x.t0 && t < x.t1);
    if (!b) { badge.style.opacity = '0'; return; }
    if (badge.textContent !== b.text) badge.textContent = b.text;
    const o = ease.out(clamp((t - b.t0) / 0.3)) * (1 - clamp((t - (b.t1 - 0.3)) / 0.3));
    const r = regionScreen(b.region);
    const x = clamp(r.x + r.w - badge.offsetWidth, area.x, area.x + area.w - badge.offsetWidth);
    badge.style.transform = `translate(${x.toFixed(1)}px,${(r.y - badge.offsetHeight - 10).toFixed(1)}px)`;
    badge.style.opacity = o.toFixed(3);
  }

  function renderTip(t) {
    if (t < 19.75 || t > 22.6) { tip.style.opacity = '0'; return; }
    const tb = engine.now('ftbl').w, a = engine.now('fh2').w, e = engine.now('fh3').w;
    const [s1, s2] = tip.children;
    s1.textContent = `Response ${Math.round((a / tb) * 100)}%`;
    s2.textContent = `Evidence ${Math.round((e / tb) * 100)}%`;
    const d = divider();
    tip.style.transform = `translate(${(d.x - tip.offsetWidth / 2).toFixed(1)}px,${(d.y - 64).toFixed(1)}px)`;
    tip.style.opacity = (clamp((t - 19.75) / 0.25) * (1 - clamp((t - 22.2) / 0.4))).toFixed(3);
  }

  let curIcon = '';
  function renderCursor(t, ip) {
    const on = !helperInterrupted && !reduced.matches && ip >= 1 && CURSOR_ON.some(([a, b]) => t >= a && t <= b) && cam.ex < 0.02;
    if (!on) { cursor.style.opacity = '0'; ripple.style.opacity = '0'; return; }
    let i = 0;
    while (i < CURSOR.length - 2 && t >= CURSOR[i + 1][0]) i++;
    const [ta, fa, ia] = CURSOR[i], [tb, fb, ib] = CURSOR[i + 1];
    const raw = clamp((t - ta) / (tb - ta));
    const dragging = ia === ib && ia !== 'arrow';
    const p = dragging ? ease.smooth(raw) : ease.inOut(raw);
    const A = fa(), B = fb();
    const x = mix(A.x, B.x, p), y = mix(A.y, B.y, p);
    const icon = raw > 0.8 ? ib : ia;
    if (icon !== curIcon) { cursorUse.setAttribute('href', `#c-${icon}`); curIcon = icon; }
    const hot = icon === 'arrow' ? [5, 3] : [13, 12];
    const sr=stage.getBoundingClientRect();
    cursor.style.transform = `translate(${(sr.left+x - hot[0]).toFixed(1)}px,${(sr.top+y - hot[1]).toFixed(1)}px)`;
    cursor.style.opacity = '1';
    // The composer button compresses at the click. No floating ring:
    // it used to follow the departing cursor and drift off the actual target.
    ripple.style.opacity = '0';
  }

  // ---------- captions and chapter rail ----------
  CHAPTERS.forEach((c, i) => {
    const li = document.createElement('li');
    li.innerHTML = `<button type="button"><span class="n">${i + 1}</span><span class="t">${c.short}</span></button>`;
    li.firstChild.setAttribute('aria-label', `Step ${i + 1}: ${c.title}`);
    li.firstChild.addEventListener('click', () => goTo(i));
    chapterList.append(li);
  });
  const chapterBtns = [...chapterList.querySelectorAll('button')];
  const chapterAt = (t) => Math.max(0, CHAPTERS.findIndex((c) => t >= c.t0 && t < c.t1 + (c === CHAPTERS[CHAPTERS.length - 1] ? 1 : 0)));
  function renderCaption(t, ip) {
    const o = clamp((ip - 0.55) / 0.45);
    caption.style.opacity = o.toFixed(3);
    caption.style.visibility = o > 0.01 ? 'visible' : 'hidden';
    const i = chapterAt(t);
    chapterBtns.forEach((b, k) => {
      const c = CHAPTERS[k];
      b.style.setProperty('--p', reduced.matches ? (k <= i ? 1 : 0) : clamp((t - c.t0) / (c.t1 - c.t0)).toFixed(3));
      if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    if (i !== shownChapter) {
      shownChapter = i;
      const c = CHAPTERS[i];
      capTitle.textContent = c.title;
      capText.textContent = c.text;
      capKind.textContent = c.kind;
      caption.querySelector('.caption-body').animate?.([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: reduced.matches ? 1 : 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
  }

  // ---------- time sources: scroll, play, chapters ----------
  let target = 0, shown = 0, ipTarget = 0, ipShown = 0, playing = false, lastNow = performance.now(), running = false, rmStep = 0;
  const storyTop = () => story.getBoundingClientRect().top + scrollY;
  const yForT = (t) => storyTop() + t * pps;
  function readScroll() {
    const s = scrollY - storyTop();
    ipTarget = 1;
    if (reduced.matches) { target = CHAPTERS[rmStep].still; return; }
    target = clamp(s / pps, 0, DUR);
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min(0.1, (now - lastNow) / 1000);
    lastNow = now;
    if (playing) {
      target = Math.min(DUR, target + dt);
      window.scrollTo(0, yForT(target));
      shown = target;
      if (target >= DUR) setPlaying(false);
    } else {
      readScroll();
      if (reduced.matches) { shown = target; ipShown = ipTarget; }
      else {
        const k = 1 - Math.exp(-dt * 7);
        shown += (target - shown) * k;
        if (Math.abs(target - shown) < 0.002) shown = target;
        ipShown += (ipTarget - ipShown) * (1 - Math.exp(-dt * 10));
        if (Math.abs(ipTarget - ipShown) < 0.001) ipShown = ipTarget;
      }
    }
    if (playing) ipShown = 1;
    render(shown, ipShown);
    if (running) requestAnimationFrame(frame);
  }
  function start() { if (!running) { running = true; lastNow = performance.now(); requestAnimationFrame(frame); } }
  new IntersectionObserver((es) => { if (es[0].isIntersecting) start(); else {running=false;helperInterrupted=false;helper.updateWalkthrough({active:false});helper.setWalkthroughVisible(false);cursor.style.opacity='0';ripple.style.opacity='0';} }).observe(story);

  function setPlaying(v) {
    playing = v;
    const label = reduced.matches ? 'Next step' : v ? 'Pause' : 'Play the edit';
    playBtn.querySelector('span').textContent = label;
    playBtn.querySelector('use').setAttribute('href', reduced.matches ? '#i-arrow' : v ? '#i-pause' : '#i-play');
    playBtn.setAttribute('aria-pressed', String(v));
  }
  window.addEventListener('forma:helper-interrupt',()=>{helperInterrupted=true;setPlaying(false);helper.updateWalkthrough({active:false});});
  window.addEventListener('forma:helper-send',()=>{
    if(!activeHelperNote)return;
    const next={page:10,bank:18,rows:29.5}[activeHelperNote.region];
    helperInterrupted=false;setPlaying(false);shown=target=next;window.scrollTo(0,yForT(next));render(next,1);
  });
  playBtn.addEventListener('click', () => {
    helperInterrupted=false;
    if (reduced.matches) { goTo((rmStep + 1) % CHAPTERS.length); return; }
    if (playing) { setPlaying(false); return; }
    if (target >= DUR - 0.05 || scrollY < yForT(0) - 2) { target = 0; shown = 0; window.scrollTo(0, yForT(0)); }
    setPlaying(true); start();
  });
  ['wheel', 'touchstart'].forEach((ev) => addEventListener(ev, () => playing && setPlaying(false), { passive: true }));
  addEventListener('keydown', (e) => { if (playing && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key)) setPlaying(false); });

  function goTo(i) {
    helperInterrupted=false;setPlaying(false);
    if (reduced.matches) { rmStep = i; window.scrollTo(0, storyTop()); return; }
    window.scrollTo({ top: yForT(CHAPTERS[i].t0 + 0.02), behavior: 'smooth' });
  }
  stage.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const i = reduced.matches ? rmStep : chapterAt(target);
    goTo(clamp(i + (e.key === 'ArrowRight' ? 1 : -1), 0, CHAPTERS.length - 1));
    e.preventDefault();
  });
  caption.addEventListener('keydown', (e) => stage.dispatchEvent(new KeyboardEvent('keydown', { key: e.key })));

  const relayout = () => { layout(); readScroll(); shown = target; ipShown = ipTarget; render(shown, ipShown); };
  addEventListener('resize', relayout);
  reduced.addEventListener('change', () => { setPlaying(false); relayout(); });
  relayout();
  setPlaying(false);
  start();
  document.documentElement.classList.add('story-ready');

  // Deterministic frame access for capture tools.
  window.storyDuration = DUR;
  window.seekStory = (t, ip = 1) => { if (ip >= 1 && !reduced.matches) window.scrollTo(0, yForT(t)); running = false; shown = target = t; ipShown = ipTarget = ip; render(t, ip); return CHAPTERS[chapterAt(t)].title; };
  window.storyReady = true;
}
