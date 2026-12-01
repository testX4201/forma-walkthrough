import { faceSVG } from './faces.js';
import { PLANS } from './plans.js';
import { initLiquidGlass } from './liquid-glass.js';
// Manual site help stays separate from the character-free walkthrough composer.
let singleton;
export function initPageHelper() {
  if (singleton) return singleton;
  const key = 'forma-page-helper-position';
  const root = document.createElement('aside');
  root.className = 'page-helper';
  root.setAttribute('aria-label', 'Page helper');
  const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  const close = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  root.innerHTML = `<div class="ph-panel" hidden><div class="ph-heading"><div><strong>Page helper</strong><span>Prepared site help</span></div><button type="button" class="ph-close" aria-label="Minimise page helper">${close}</button></div><p class="ph-intro">Ask about this page, or choose a topic.</p><div class="ph-topics"><button type="button" data-topic="walkthrough">Walkthrough</button><button type="button" data-topic="uploads">Uploads</button><button type="button" data-topic="pricing">Pricing</button><button type="button" data-topic="access">Private beta</button></div><div class="ph-answer" aria-live="polite"></div><form class="ph-form"><label class="ph-sr" for="ph-question">Ask about Forma</label><input id="ph-question" autocomplete="off" placeholder="Ask about this page"><button type="submit" aria-label="Ask page helper">${arrow}</button></form></div><div class="ph-demo" hidden><span class="ph-demo-label">Prepared example</span><div class="ph-demo-field"><input class="ph-demo-text" aria-label="Prepared example prompt" readonly tabindex="-1"><button type="button" class="ph-demo-send" aria-label="Apply this prepared edit" tabindex="-1">${arrow}</button></div></div><button type="button" data-track class="ph-pet" aria-label="Open page helper. Drag or use arrow keys to move." aria-expanded="false">${faceSVG('forma')}</button>`;
  document.body.append(root);
  const pet = root.querySelector('.ph-pet'), panel = root.querySelector('.ph-panel'), demo = root.querySelector('.ph-demo');
  demo.classList.add('walkthrough-composer','liquid-glass');
  document.body.append(demo);
  initLiquidGlass(demo);
  const input = root.querySelector('input'), answer = root.querySelector('.ph-answer'), demoText = demo.querySelector('.ph-demo-text'), send = demo.querySelector('.ph-demo-send');
  send.tabIndex = 0;
  let walkthroughVisible = false;
  let manual = null, current = null, active = false, dragging = false, moved = false, pointer = null;
  let viewport={w:innerWidth,h:innerHeight};
  const clamp = (n, min, max) => Math.max(min, Math.min(Math.max(min, max), n));
  // Bounds follow the pet's drawn size, so the smaller phone pet tucks into
  // the corner instead of floating over copy with desktop-sized clearances.
  const size = () => ({w:pet.offsetWidth || 72, h:pet.offsetHeight || 86});
  const safe = p => { const {w, h} = size(); return {x:clamp(p.x, 8, innerWidth - w - 8), y:clamp(p.y, 80, innerHeight - h - 10)}; };
  const defaultPoint = () => { const {w, h} = size(), gap = innerWidth < 640 ? 12 : 20; return safe({x:innerWidth - w - gap, y:innerHeight - h - gap - 2}); };
  try { const p = JSON.parse(localStorage.getItem(key)); if (p && Number.isFinite(p.rx) && Number.isFinite(p.ry)) manual=safe({x:p.rx*(innerWidth-80),y:80+p.ry*(innerHeight-176)}); else if (p && Number.isFinite(p.x) && Number.isFinite(p.y)) manual = safe(p); } catch (_) {}
  manual ||= defaultPoint();
  const place = p => { current = safe(p); root.style.transform = `translate3d(${current.x}px,${current.y}px,0)`; const panelWidth=Math.min(320, innerWidth-16); root.style.setProperty('--ph-panel-left', `${clamp(current.x + 72 - panelWidth, 8, innerWidth - panelWidth - 8) - current.x}px`); const panelHeight=panel.hidden ? 290 : panel.offsetHeight; const panelY=current.y >= panelHeight + 88 ? current.y - panelHeight - 8 : current.y + 96; root.style.setProperty('--ph-panel-top', `${clamp(panelY, 80, innerHeight - panelHeight - 8) - current.y}px`); };
  const save = () => { try { localStorage.setItem(key, JSON.stringify({...manual,rx:manual.x/Math.max(1,innerWidth-80),ry:(manual.y-80)/Math.max(1,innerHeight-176)})); } catch (_) {} };
  const setOpen = open => { panel.hidden = !open; pet.setAttribute('aria-expanded', String(open)); root.classList.toggle('is-open', open); if (open && current) place(current); };
  const interrupt = () => window.dispatchEvent(new CustomEvent('forma:helper-interrupt'));
  const links = {
    walkthrough: 'Use Play the edit or scroll through the six steps. The glass composer shows each prepared request as the worksheet becomes a clear A4 handout.',
    uploads: 'Choose a PDF, DOCX, PPTX, TXT, PNG or JPG up to 20 MiB. This preview keeps it on your device; it does not read or upload the file.',
    pricing: `Proposed plans are Free, Teacher at A$${PLANS.teacher.monthly} per month or A$${PLANS.teacher.annual} per year, and School with no announced price. Nothing can be purchased here.`,
    access: 'Forma is in private beta for invited testers on Apple silicon Macs with macOS 13 or later. There is no public registration.'
  };
  function respond(topic) {
    let type = topic.toLowerCase();
    if (/upload|file|pdf|document|attach/.test(type)) type = 'uploads';
    else if (/price|pricing|cost|pay|free/.test(type)) type = 'pricing';
    else if (/access|beta|join|signup|sign up|waitlist/.test(type)) type = 'access';
    else if (/walk|demo|example|work|start/.test(type)) type = 'walkthrough';
    if (!links[type]) { answer.textContent = 'I can help with the walkthrough, uploads, pricing or early access. Choose a topic above.'; place(current); return; }
    answer.textContent = links[type];
    const target = type === 'walkthrough' ? '#watch' : type === 'access' ? '#private-beta' : type === 'pricing' ? 'pricing.html' : type === 'uploads' ? '#top' : null;
    if (target) { const a = document.createElement('a'); a.href = target; a.textContent = type === 'walkthrough' ? 'View walkthrough' : type === 'pricing' ? 'View proposed pricing' : type === 'uploads' ? 'Choose a file' : 'About the private beta'; a.addEventListener('click',()=>{setOpen(false);if(type==='uploads')requestAnimationFrame(()=>document.querySelector('.prompt-attach')?.focus({preventScroll:true}));});answer.append(' ', a); }
    place(current);
  }
  root.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); setOpen(false); pet.focus(); } });
  root.querySelector('.ph-close').addEventListener('click', () => setOpen(false));
  root.querySelectorAll('[data-topic]').forEach(b => b.addEventListener('click', () => respond(b.dataset.topic)));
  root.querySelector('.ph-form').addEventListener('submit', e => { e.preventDefault(); respond(input.value); });
  pet.addEventListener('pointerdown', e => { if (e.button !== 0) return; if (active) { interrupt(); return; } pointer = {id:e.pointerId, x:e.clientX, y:e.clientY, start:{...manual}}; dragging = true; moved = false; pet.setPointerCapture(e.pointerId); });
  pet.addEventListener('pointermove', e => { if (!dragging || !pointer || e.pointerId !== pointer.id) return; const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y; if (Math.hypot(dx,dy)>4) moved=true; if (moved) { manual=safe({x:pointer.start.x+dx,y:pointer.start.y+dy}); place(manual); } });
  const end = e => { if (!pointer || e.pointerId !== pointer.id) return; dragging=false; pointer=null; if (moved) save(); };
  pet.addEventListener('pointerup', end); pet.addEventListener('pointercancel', end);
  pet.addEventListener('click', () => { if (active) { interrupt(); return; } if (moved) { moved=false; return; } setOpen(panel.hidden); });
  pet.addEventListener('keydown', e => { const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]; if (!delta) return; e.preventDefault(); if (active) { interrupt(); return; } const step=e.shiftKey?32:12; manual=safe({x:manual.x+delta[0]*step,y:manual.y+delta[1]*step}); place(manual); save(); });
  send.addEventListener('click',()=>window.dispatchEvent(new CustomEvent('forma:helper-send')));
  window.addEventListener('resize', () => { manual=safe({x:manual.x/Math.max(1,viewport.w-80)*(innerWidth-80),y:80+(manual.y-80)/Math.max(1,viewport.h-176)*(innerHeight-176)});viewport={w:innerWidth,h:innerHeight};place(manual); });
  place(manual);
  singleton = {
    setWalkthroughVisible(on) {
      if (walkthroughVisible === on) return;
      walkthroughVisible = on;
      root.hidden = on;
      if (on) setOpen(false);
    },
    updateWalkthrough({active: on, text = '', progress = 0, click = false, rect, reduced = false} = {}) {
      if (!on) { active=false; demo.hidden=true; return; }
      active=true; demo.hidden=false;
      const w=clamp(rect?.w || 330,220,Math.min(360,innerWidth-16));
      const x=clamp(rect?.x ?? (innerWidth-w-12),8,innerWidth-w-8);
      const y=clamp(rect?.y ?? (innerHeight-180),80,innerHeight-80);
      demo.style.setProperty('--ph-demo-width',`${w}px`);
      demo.style.left=`${x}px`;demo.style.top=`${y}px`;
      demoText.value=text.slice(0,reduced?text.length:Math.round(clamp(progress,0,1)*text.length));
      send.classList.toggle('is-pressed',!!click);
    },
    applyPoint() { if (!active || demo.hidden) return null; const r=send.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; }
  };
  return singleton;
}
