import { initFaces, faceSVG, avatar, HELPERS } from './faces.js';
import { initPageHelper } from './page-helper.js';

for (const el of document.querySelectorAll('[data-face]')) el.innerHTML = faceSVG(el.dataset.face, { outline: el.hasAttribute('data-outline') });
for (const el of document.querySelectorAll('[data-face-av]')) {
  const k = el.dataset.faceAv;
  el.outerHTML = HELPERS[k] ? avatar(k, 16) : '<span class="u-av" aria-hidden="true">AK</span>';
}

/* ---------- nav: the phone and tablet menu, and the section in view ---------- */
const nav = document.querySelector('.nav');
const toggle = nav.querySelector('.nav-toggle');
const sheet = nav.querySelector('.nav-links');
const setMenu = open => {
  nav.classList.toggle('is-open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close the menu' : 'Open the menu');
  toggle.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  document.documentElement.style.overflow = open ? 'hidden' : '';
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
sheet.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); } });
matchMedia('(min-width: 1024px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

const links = [...sheet.querySelectorAll('a[href^="#"]')];
const inBand = new Set();
const io = new IntersectionObserver(entries => {
  entries.forEach(e => (e.isIntersecting ? inBand.add(e.target.id) : inBand.delete(e.target.id)));
  links.forEach(a => a.toggleAttribute('aria-current', inBand.has(a.getAttribute('href').slice(1))));
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (s) io.observe(s); });

/* ---------- create: a tab list that never advances on its own ---------- */
for (const tour of document.querySelectorAll('[data-tour]')) {
  const tabs = [...tour.querySelectorAll('[role=tab]')];
  const select = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', e => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); select(tabs[(i + step + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); select(tabs[tabs.length - 1], true); }
    });
  });
  // Warm the other screenshots once the visitor is near the section.
  new IntersectionObserver((es, o) => {
    if (!es.some(e => e.isIntersecting)) return;
    tour.querySelectorAll('img[loading=lazy]').forEach(img => { img.loading = 'eager'; });
    o.disconnect();
  }, { rootMargin: '400px 0px' }).observe(tour);
}

/* ---------- the prepared demos ---------- */
const boot = async (name, load) => {
  try { const m = await load(); await m(); } catch (err) { console.error(`[forma] ${name} failed`, err); document.documentElement.classList.add(`no-${name}`); }
};
initFaces();
await Promise.all([
  document.fonts.load('400 12px DocSans'), document.fonts.load('700 12px DocSans'),
  document.fonts.load('400 16px "Glacial Indifference"'), document.fonts.load('400 40px "Instrument Serif"'),
  document.fonts.load('400 12px "Lexend V"'), document.fonts.load('600 12px "Lexend V"'), document.fonts.load('400 12px "Oswald V"')
]).catch(() => {});
initPageHelper();
boot('blowup', async () => (await import('./blowup.js')).initBlowup);
boot('story', async () => (await import('./story.js')).initStory);
boot('try', async () => (await import('./try.js')).initTry);
