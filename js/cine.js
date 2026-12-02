/* The page opens inside the launch film.
   366 frames of the v10 film's opening are drawn to a canvas as you scroll, with a little inertia so the camera
   glides rather than ticks: the paper tunnel and glass portal (frames 1–102, from the film), then the desk and the
   flight out to Australia (103–366, the raw renders, so the captions can be set in the site's own type).
   Phases of the pinned stage:
     headline   the first frame under a scrim; the headline lifts away as the camera moves in
     film       the frames, with extra scroll where the film's typed line is complete so it can be read
     tagline    the last frame dims, running out to plain ground at its foot so the page can take over without an
                edge, and the tagline lights one word at a time over it (taste skill B11)
   Frames load progressively: the first, then every 32nd, 16th … so any scroll position has a near frame at once.
   Portrait phones see the tunnel at about half its width over a soft copy of itself (its typed line stays whole),
   its top and bottom fading into that copy, and the portal pushes in to fill the screen for the rest.
   "Watch the launch film" opens the whole film, with sound and captions, full screen.
   Reduced motion and Save-Data get one still frame, no pinning and no sequence download.
   Also here: sections rising into place once. One scroll listener, rAF throttled. */

const N = 366;
const SRC = i => `assets/site/cine/c${String(i + 1).padStart(4, '0')}.webp`;
const P_HERO = 0.045, P_FILM = 0.80;   // headline until 4.5% of the pin, film until 80%, tagline after
const PORTAL = [78, 102];              // frames where the portrait framing pushes in to fill the screen
// extra scroll weight per frame: the typed line once complete, and the moment the panels appear at the desk
const WEIGHT = [[50, 76, 3.2], [150, 175, 1.6]];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => reduced.matches || navigator.connection?.saveData === true;
const root = document.documentElement;

const cine = document.querySelector('[data-cine]');
const stage = cine?.querySelector('.cine-stage');
const canvas = cine?.querySelector('canvas');
const ctx = canvas?.getContext('2d', { alpha: false });
const hero = cine?.querySelector('.cine-hero');
const scrim = cine?.querySelector('.cine-scrim');
const dim = cine?.querySelector('.cine-dim');
const beats = [...(cine?.querySelectorAll('[data-frames]') || [])].map(el => {
  const [a, b] = el.dataset.frames.split(' ').map(Number);
  return { el, a, b, line: el.classList.contains('cine-line') };
});
const cue = cine?.querySelector('.cine-cue');
const bar = cine?.querySelector('.cine-bar');
const skip = cine?.querySelector('.cine-skip');
const tag = cine?.querySelector('.cine-tag');
const nav = document.querySelector('.nav');

// cumulative scroll weight, so progress maps to frames non-uniformly
const cum = new Float64Array(N);
for (let i = 1; i < N; i++) {
  const w = WEIGHT.find(([a, b]) => i >= a && i <= b)?.[2] ?? 1;
  cum[i] = cum[i - 1] + w;
}
function frameAt(q) {   // q 0..1 of the film phase -> fractional frame
  const t = q * cum[N - 1];
  let lo = 0, hi = N - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (cum[m] <= t) lo = m; else hi = m; }
  return lo + (t - cum[lo]) / Math.max(1e-6, cum[hi] - cum[lo]);
}

/* ---------- frames ---------- */
const frames = new Array(N).fill(null);   // decoded Image or null
let started = false;
function loadAll() {
  if (started || still()) return;
  started = true;
  const order = [0], seen = new Set([0]);
  for (const step of [32, 16, 8, 4, 2, 1]) for (let i = 0; i < N; i += step) if (!seen.has(i)) { seen.add(i); order.push(i); }
  let next = 0, live = 0;
  const pump = () => {
    while (live < 6 && next < order.length) {
      const i = order[next++], img = new Image();
      live++;
      img.decoding = 'async';
      img.src = SRC(i);
      img.decode().then(() => { frames[i] = img; if (Math.abs(i - shown) < 40) { want = true; kick(); } }, () => {}).finally(() => { live--; pump(); });
    }
  };
  pump();
}
function nearest(i) {
  for (let d = 0; d < N; d++) {
    if (i - d >= 0 && frames[i - d]) return frames[i - d];
    if (i + d < N && frames[i + d]) return frames[i + d];
  }
  return null;
}

/* ---------- the tagline, split into words ---------- */
const tagWords = [];
if (tag) {
  // the sentence is read once, whole; the words that light up are for the eye only
  const whole = Object.assign(document.createElement('span'), { className: 'sr-only', textContent: tag.textContent.trim().replace(/[ \n\t]+/g, ' ') });
  for (const part of tag.querySelectorAll('.tag-lead, .tag-rest')) {
    const words = part.textContent.trim().split(/[ \n\t]+/);   // no-break spaces stay inside a word
    part.textContent = '';
    part.setAttribute('aria-hidden', 'true');
    words.forEach((w, i) => {
      const span = Object.assign(document.createElement('span'), { className: 'tw', textContent: w });
      part.append(span, i < words.length - 1 ? ' ' : '');
      tagWords.push(span);
    });
  }
  tag.prepend(whole);
}

/* ---------- geometry ---------- */
let L = 1, dpr = 1;
function measure() {
  if (!cine) return;
  const vh = innerHeight, phone = innerWidth < 640;
  const isStill = still();
  cine.classList.toggle('is-still', isStill);
  // the still version shows the tagline as its own block after the hero
  if (isStill && tag.parentElement === stage) cine.append(tag);
  if (!isStill && tag.parentElement !== stage) stage.append(tag);
  if (isStill) { cine.style.height = ''; tagWords.forEach(w => w.classList.add('on')); return; }
  L = Math.round(vh * (phone ? 5.6 : 6.6));
  cine.style.height = `${L + vh}px`;
  dpr = Math.min(devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(stage.clientWidth * dpr); canvas.height = Math.round(stage.clientHeight * dpr);
  shown = -1; want = true;
}

/* ---------- drawing ---------- */
let cur = 0, target = 0, shown = -1, want = true, raf = 0;
// a soft copy for the portrait fill: shrink to 16×9, then grow to 128×72 so the final stretch is smooth, not blocky
const tinyCanvas = Object.assign(document.createElement('canvas'), { width: 16, height: 9 });
const tiny = tinyCanvas.getContext('2d');
const smallCanvas = Object.assign(document.createElement('canvas'), { width: 128, height: 72 });
const small = smallCanvas.getContext('2d');
small.imageSmoothingQuality = 'high';
// the sharp frame for the portrait fill, so its top and bottom can fade into the soft copy instead of ending on a line
const bandCanvas = document.createElement('canvas');
const band = bandCanvas.getContext('2d');
const FEATHER = [[0, 0], [0.3, 0.22], [0.65, 0.74], [1, 1]];   // an eased ramp: [how far into the fade, how opaque]
function draw(i) {
  const img = nearest(i);
  if (!img) return;
  const W = canvas.width, H = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
  const cover = Math.max(W / iw, H / ih);
  const narrow = Math.min(cover, (W / iw) * 1.55);   // about two thirds of the width: the typed line stays whole
  // portrait: the tunnel keeps its typed line whole; the portal pushes in to the full cover framing
  const push = H > W ? smooth(clamp((i - PORTAL[0]) / (PORTAL[1] - PORTAL[0]))) : 1;
  const s = narrow + (cover - narrow) * push, w = iw * s, h = ih * s;
  if (s < cover - 0.001) {
    tiny.drawImage(img, 0, 0, 16, 9);
    small.drawImage(tinyCanvas, 0, 0, 128, 72);
    ctx.drawImage(smallCanvas, (W - iw * cover) / 2, (H - ih * cover) / 2, iw * cover, ih * cover);
    ctx.fillStyle = 'rgb(6 8 12 / .22)'; ctx.fillRect(0, 0, W, H);
    const bw = Math.min(W, Math.ceil(w)), bh = Math.ceil(h), f = 0.16;
    if (bandCanvas.width !== bw || bandCanvas.height !== bh) { bandCanvas.width = bw; bandCanvas.height = bh; }
    band.globalCompositeOperation = 'copy';
    band.drawImage(img, (bw - w) / 2, 0, w, h);
    const fade = band.createLinearGradient(0, 0, 0, bh);
    for (const [at, a] of FEATHER) { fade.addColorStop(at * f, `rgb(0 0 0 / ${a})`); fade.addColorStop(1 - at * f, `rgb(0 0 0 / ${a})`); }
    band.globalCompositeOperation = 'destination-in';
    band.fillStyle = fade; band.fillRect(0, 0, bw, bh);
    ctx.drawImage(bandCanvas, (W - bw) / 2, (H - h) / 2);
  } else ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  if (!cine.classList.contains('is-live')) { cine.classList.add('is-live'); canvas.style.opacity = '1'; }
}
function progress() { return clamp(-cine.getBoundingClientRect().top / L); }
function paint() {
  raf = 0;
  if (!cine || still()) return;
  const p = progress();
  target = frameAt(clamp((p - P_HERO) / (P_FILM - P_HERO))) ;
  cur += (target - cur) * 0.2;
  if (Math.abs(target - cur) < 0.02) cur = target;
  const i = Math.min(N - 1, Math.round(cur));
  if (i !== shown || want) { draw(i); shown = i; want = false; }

  // headline: lifts away and grows a touch, as if the camera passes it
  const h = smooth(clamp(p / P_HERO / 1.3));
  hero.style.opacity = (1 - h).toFixed(3);
  hero.style.transform = h ? `translateY(${(-40 * h).toFixed(1)}px) scale(${(1 + 0.06 * h).toFixed(4)})` : '';
  hero.style.visibility = h >= 1 ? 'hidden' : '';
  scrim.style.opacity = (1 - smooth(clamp(p / (P_HERO * 1.5)))).toFixed(3);

  // lines and captions on their frames
  for (const b of beats) {
    const o = Math.min(clamp((cur - b.a) / 5), b.b >= N - 1 ? 1 : clamp((b.b - cur) / 5)) * (1 - clamp((p - P_FILM) / 0.04));
    b.el.style.opacity = o.toFixed(3);
    const k = clamp((cur - b.a) / Math.max(1, b.b - b.a));
    b.el.style.transform = b.line ? `translate(-50%,-50%) scale(${(0.96 + 0.08 * k).toFixed(4)})` : `translateY(${(12 * (1 - clamp((cur - b.a) / 8))).toFixed(1)}px)`;
  }

  // tagline: the last frame dims to the page's ground and the words light in reading order
  const t = clamp((p - P_FILM) / (1 - P_FILM));
  dim.style.opacity = smooth(clamp(t / 0.25)).toFixed(3);
  dim.style.setProperty('--dim', (0.82 + 0.12 * smooth(clamp((t - 0.85) / 0.15))).toFixed(3));
  tag.style.opacity = smooth(clamp(t / 0.2)).toFixed(3);
  tag.style.transform = `translateY(${(24 * (1 - smooth(clamp(t / 0.25)))).toFixed(1)}px)`;
  const k = Math.round(clamp((t - 0.12) / 0.72) * tagWords.length);
  tagWords.forEach((w, n) => w.classList.toggle('on', n < k));

  bar.style.setProperty('--p', clamp(p / P_FILM).toFixed(4));
  cue.style.opacity = (1 - clamp(p / 0.03)).toFixed(3);
  const late = p > P_FILM - 0.02;
  skip.style.opacity = bar.style.opacity = late ? '0' : '';
  skip.style.pointerEvents = late ? 'none' : '';
  // the floating F stays out of the film
  root.classList.toggle('in-cine', cine.getBoundingClientRect().bottom > innerHeight * 0.5);
  nav.classList.toggle('is-solid', p >= 1);
  if (cur !== target) raf = requestAnimationFrame(paint);
}
const kick = () => { if (!raf) raf = requestAnimationFrame(paint); };

/* ---------- the whole film, full screen ---------- */
const dialog = document.querySelector('.film-dialog');
const film = dialog?.querySelector('video');
document.querySelectorAll('[data-film-play]').forEach(b => b.addEventListener('click', () => {
  dialog.showModal();
  film.currentTime = 0;
  film.play().catch(() => {});
}));
dialog?.querySelector('.film-close').addEventListener('click', () => dialog.close());
dialog?.addEventListener('close', () => film.pause());
film?.addEventListener('ended', () => dialog.close());

/* ---------- sections rise into place once ---------- */
const revealables = document.querySelectorAll('.section:not(.moment) .wrap > :is(h2, .intro, .grid, .stats, .faq, .g2-row, .formats-grid, .showcase, .timeline), .moment > .wrap > :is(h2, .intro, #watch), .close-row');
root.classList.add('js-reveal');
const rio = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } });
}, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
revealables.forEach(el => { el.classList.add('rv'); rio.observe(el); });

/* ---------- one throttled scroll listener ---------- */
let queued = false;
addEventListener('scroll', () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; kick(); });
}, { passive: true });
const relayout = () => { measure(); kick(); };
addEventListener('resize', relayout);
reduced.addEventListener('change', () => { relayout(); loadAll(); });
relayout();
loadAll();
