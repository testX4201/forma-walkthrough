/* Scroll moments after the film.
   - App screenshots tilt up out of the page and settle flat as they reach the middle of the screen (transform only).
   - On wide screens the Create tour holds in place and scrolling steps through Page, Slides, Draw and Search;
     the active step shows how far through it you are. Clicking a step scrolls to it, so scroll and tabs agree.
   Reduced motion: no tilt, no pin; the tour stays an ordinary tab list. One scroll listener, rAF throttled. */

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const navH = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav')) || 72;

/* ---------- screenshots tilt into place ---------- */
const tilts = [...document.querySelectorAll('main .split-visual.frame, main .tour-stage, main .showcase-frame')];
tilts.forEach(el => el.classList.add('tilt-in'));
function paintTilts() {
  const vh = innerHeight;
  for (const el of tilts) {
    if (reduced.matches) { el.style.transform = ''; el.style.opacity = ''; continue; }
    const r = el.getBoundingClientRect();
    if (r.bottom < -100 || r.top > vh + 100) continue;
    // 0 when the top edge enters at the bottom of the screen, 1 when it reaches 35% from the top
    const e = smooth(clamp((vh - r.top) / (vh * 0.65)));
    el.style.transform = e < 1 ? `perspective(1400px) rotateX(${(18 * (1 - e)).toFixed(2)}deg) translateY(${(56 * (1 - e)).toFixed(1)}px) scale(${(0.92 + 0.08 * e).toFixed(4)})` : '';
    el.style.opacity = (0.35 + 0.65 * e).toFixed(3);
  }
}

/* ---------- the Create tour holds while you scroll through it ---------- */
const section = document.querySelector('#create');
const tour = section?.querySelector('[data-tour]');
const tabs = tour ? [...tour.querySelectorAll('[role=tab]')] : [];
const wrap = section?.querySelector('.wrap');
let pinned = false, seg = 0, idx = -1;
function measureTour() {
  if (!section) return;
  const vh = innerHeight;
  section.style.height = ''; wrap.style.top = '';
  const fits = innerWidth >= 1024 && wrap.offsetHeight + navH() + 48 <= vh;
  pinned = fits && !reduced.matches;
  section.classList.toggle('is-pinned', pinned);
  if (!pinned) { tabs.forEach(t => t.style.removeProperty('--tp')); return; }
  seg = Math.round(vh * 0.7);
  const top = Math.max(navH() + 24, Math.round((vh - wrap.offsetHeight) / 2));
  wrap.style.top = `${top}px`;
  // the section's own padding plus the wrap, plus one stretch of scroll for each step after the first
  section.style.height = `${section.offsetHeight + seg * (tabs.length - 1) + top}px`;
}
function select(i) {
  if (i === idx) return;
  idx = i;
  tabs.forEach((t, k) => {
    const on = k === i;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}
function start() { return section.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(section).paddingTop) - parseFloat(wrap.style.top || 0); }
function paintTour() {
  if (!pinned) return;
  const q = (scrollY - start()) / seg;   // 0 .. tabs.length - 1 across the hold
  const i = clamp(Math.floor(q + 0.5), 0, tabs.length - 1);
  select(i);
  tabs.forEach((t, k) => t.style.setProperty('--tp', k === i ? clamp(q - i + 0.5).toFixed(3) : k < i ? '1' : '0'));
}
tabs.forEach((t, k) => t.addEventListener('click', () => {
  if (!pinned) return;
  idx = -1;
  scrollTo({ top: start() + k * seg + 2, behavior: reduced.matches ? 'auto' : 'smooth' });
}));

/* ---------- the film's world behind the sections ---------- */
// each section glows with one of the film's scenes; two layers crossfade (opacity only, so reduced motion keeps it)
const SCENE = { create: 'desk', layers: 'tunnel', film: 'portal', try: 'tunnel', assistant: 'desk', study: 'globe', mark: 'portal', files: 'coast', questions: 'globe' };
const sceneURL = name => `assets/site/ambient/${name}.webp`;
const glow = [...document.querySelectorAll('.ambient i')];
let glowOn = 0, scene = '';
function setScene(name) {
  if (name === scene) return;
  scene = name;
  if (!name) { glow.forEach(g => g.classList.remove('on')); return; }
  glowOn = 1 - glowOn;
  glow[glowOn].style.backgroundImage = `url(${sceneURL(name)})`;
  glow[glowOn].classList.add('on');
  glow[1 - glowOn].classList.remove('on');
}
const inView = new Set();
const sio = new IntersectionObserver(es => {
  es.forEach(e => (e.isIntersecting ? inView.add(e.target.id) : inView.delete(e.target.id)));
  const id = Object.keys(SCENE).find(k => inView.has(k));
  setScene(id ? SCENE[id] : '');
}, { rootMargin: '-40% 0px -40% 0px' });
Object.keys(SCENE).forEach(id => { const el = document.getElementById(id); if (el) sio.observe(el); });
// the five scenes are about 1 KB each: fetch them once the page has loaded, so a crossfade never waits on one
addEventListener('load', () => new Set(Object.values(SCENE)).forEach(name => { new Image().src = sceneURL(name); }), { once: true });

/* ---------- the floating F only from the questions down (phones: the closing band), where it never sits on a screenshot ---------- */
const helperZone = new Set();
const hio = new IntersectionObserver(es => {
  es.forEach(e => (e.isIntersecting ? helperZone.add(e.target) : helperZone.delete(e.target)));
  document.documentElement.classList.toggle('helper-off', helperZone.size === 0);
}, { rootMargin: '0px 0px -35% 0px' });
document.documentElement.classList.add('helper-off');
// phones have no room beside the text, so there it waits for the closing band
(innerWidth < 640 ? ['private-beta'] : ['questions', 'private-beta']).forEach(id => { const el = document.getElementById(id); if (el) hio.observe(el); });

/* ---------- one listener ---------- */
let queued = false;
const frame = () => { queued = false; paintTilts(); paintTour(); };
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(frame); } }, { passive: true });
const relayout = () => { measureTour(); frame(); };
addEventListener('resize', relayout);
reduced.addEventListener('change', relayout);
document.fonts.ready.then(relayout);
addEventListener('load', relayout);
relayout();
