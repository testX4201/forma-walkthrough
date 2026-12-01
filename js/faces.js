// Original Forma F and resource helpers: soft silhouettes with two pill eyes.
// Presence changes expression and movement, never the character's anatomy.

const PRESENCE_STATES = new Set(['idle', 'listening', 'thinking', 'streaming']);
const faceControllers = new WeakMap();
const selectedCount = (value) => Number.isFinite(Number(value)) ? Math.max(0, Math.floor(Number(value))) : 0;

const SHAPES = {
  // Verified original artwork: work/forma-site-publish/dist/js/faces.js.
  forma: { vb: '8 6 86 108', d: 'M28 8H75A17 17 0 0 1 75 42H56Q50 42 50 48Q50 54 56 54H65A13 13 0 0 1 65 80H56Q50 80 50 86V92A20 20 0 0 1 10 92V26A18 18 0 0 1 28 8Z', eyes: [[30.5, 25], [46.5, 25]], ew: 8.6, eh: 19, round: false },
  page: { vb: '0 0 100 100', d: 'M29 13H58L77 32V83H23V13Z', eyes: [[41, 50], [57, 50]], ew: 8, eh: 17 },
  slide: { vb: '0 0 100 100', d: 'M12 28H88V72H12Z', eyes: [[42, 50], [58, 50]], ew: 8, eh: 17 },
  circle: { vb: '0 0 100 100', circle: true, eyes: [[42, 46], [58, 46]], ew: 8, eh: 17 },
  shield: { vb: '0 0 100 100', d: 'M50 13L79 24V49Q79 72 50 87Q21 72 21 49V24Z', eyes: [[42, 45], [58, 45]], ew: 8, eh: 17 },
  book: { vb: '0 0 100 100', d: 'M11 29Q31 21 50 31Q69 21 89 29V77Q69 69 50 79Q31 69 11 77Z', eyes: [[38, 50], [62, 50]], ew: 8, eh: 17 },
  bubble: { vb: '0 0 100 100', d: 'M19 19H81V68H44L28 82V68H19Z', eyes: [[42, 42], [58, 42]], ew: 8, eh: 17 }
};

export const HELPERS = {
  forma: { name: 'Forma', shape: 'forma', color: '#f5f5f7' },
  handout: { name: 'Handout Designer', shape: 'page', color: '#4c9bff' },
  slide: { name: 'Slide Builder', shape: 'slide', color: '#ff9f45' },
  support: { name: 'Support Versions', shape: 'circle', color: '#3fcf7e' },
  syllabus: { name: 'Syllabus Check', shape: 'shield', color: '#a98bff' },
  booklet: { name: 'Booklet Binder', shape: 'book', color: '#ff6b8a' },
  quiz: { name: 'Quiz Writer', shape: 'bubble', color: '#ffd23f' }
};

export function faceSVG(shape = 'forma', { outline = false, cls = '', state = 'idle', selectedBlocks = 0, expressive = false } = {}) {
  const s = SHAPES[shape] || SHAPES.forma;
  const body = s.circle ? '<circle cx="50" cy="50" r="40"/>' : `<path d="${s.d}"/>`;
  const eyes = s.eyes
    .map(([x, y]) => `<rect class="eye" x="${x - s.ew / 2}" y="${y - s.eh / 2}" width="${s.ew}" height="${s.eh}" rx="${s.ew / 2}"/>`)
    .join('');
  const isForma = s === SHAPES.forma;
  if (expressive && !isForma) {
    const moodEyes = s.eyes.map(([x, y]) => {
      const halfWidth = s.ew * .5, top = y - s.eh * .3, base = y + s.eh * .2;
      const arc = `M${(x - halfWidth).toFixed(2)} ${base.toFixed(2)}Q${x.toFixed(2)} ${(top - s.eh * .42).toFixed(2)} ${(x + halfWidth).toFixed(2)} ${base.toFixed(2)}`;
      return `<g class="eye-wrap"><rect class="eye" x="${x - s.ew / 2}" y="${y - s.eh / 2}" width="${s.ew}" height="${s.eh}" rx="${s.ew / 2}"/><path class="eye-happy" d="${arc}" stroke-width="${(s.ew * .6).toFixed(2)}"/></g>`;
    }).join('');
    const [vx, vy, vw, vh] = s.vb.split(' ').map(Number);
    const star = (cx, cy, radius, index) => {
      const control = radius * .18;
      const d = `M0 ${(-radius).toFixed(2)}C${control.toFixed(2)} ${(-control).toFixed(2)} ${control.toFixed(2)} ${(-control).toFixed(2)} ${radius.toFixed(2)} 0C${control.toFixed(2)} ${control.toFixed(2)} ${control.toFixed(2)} ${control.toFixed(2)} 0 ${radius.toFixed(2)}C${(-control).toFixed(2)} ${control.toFixed(2)} ${(-control).toFixed(2)} ${control.toFixed(2)} ${(-radius).toFixed(2)} 0C${(-control).toFixed(2)} ${(-control).toFixed(2)} ${(-control).toFixed(2)} ${(-control).toFixed(2)} 0 ${(-radius).toFixed(2)}Z`;
      return `<g class="sparkle s${index}" transform="translate(${cx.toFixed(2)} ${cy.toFixed(2)})"><path class="spark" d="${d}"/></g>`;
    };
    const sparkles = `<g class="sparkles">${star(vx + vw * .02, vy + vh * .66, vw * .075, 1)}${star(vx + vw, vy + vh * .42, vw * .055, 2)}${star(vx + vw * .9, vy + vh * .02, vw * .04, 3)}</g>`;
    return `<svg class="face face-${shape}${s.round === false ? ' no-round' : ''} is-expressive" viewBox="${s.vb}" data-state="idle" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g class="motion"><g class="body">${body}</g><g class="gaze"><g class="eyes mood">${moodEyes}</g></g></g>${sparkles}</svg>`;
  }
  const presence = PRESENCE_STATES.has(state) ? state : 'idle';
  // is-living-orb remains a compatibility hook for the React presence bridge.
  const presenceAttrs = isForma ? ` data-presence-state="${presence}" data-selected-blocks="${selectedCount(selectedBlocks)}"` : '';
  const artwork = `<g class="body">${body}</g><g class="eyes">${eyes}</g>`;
  return `<svg class="face face-${isForma ? 'forma' : shape}${isForma ? ' is-living-orb is-forma-character' : ''}${outline ? ' is-outline' : ''}${s.round === false ? ' no-round' : ''} ${cls}" viewBox="${s.vb}"${presenceAttrs} aria-hidden="true" focusable="false">${isForma ? `<g class="forma-character-motion">${artwork}</g>` : artwork}</svg>`;
}

export function avatar(id, size = 32, extra = '') {
  const h = HELPERS[id] || HELPERS.forma;
  return `<span class="av ${extra}" style="--av:${h.color};--sz:${size}px">${faceSVG(h.shape)}</span>`;
}

export function countSelectedDocumentBlocks() {
  if (typeof document === 'undefined' || document.body?.classList?.contains('app-home')) return 0;
  const lassoCount = selectedCount(document.body?.dataset?.lassoBlocks || 0);
  if (lassoCount > 0) return lassoCount;
  const frame = document.querySelector('#document-frame');
  let doc;
  try { doc = frame?.contentDocument; } catch { return 0; }
  if (!doc) return 0;
  const sel = doc.getSelection?.();
  if (!sel || sel.isCollapsed || !sel.rangeCount || !sel.toString().trim()) return 0;
  const range = sel.getRangeAt(0);
  const blocks = [...doc.querySelectorAll('[data-block-id]')].filter((el) => {
    try {
      return range.intersectsNode(el);
    } catch {
      return false;
    }
  });
  return Math.max(1, blocks.length);
}

export function resolvePresenceState({ busy = false, streaming = false, selectedBlocks = 0 } = {}) {
  const doc = typeof document === 'undefined' ? null : document;
  const chatRunning = doc?.body?.dataset?.chatRunning === 'true';
  const chatPhase = doc?.body?.dataset?.chatPhase || '';
  const hasAgentStatus = !!doc?.querySelector('.agent-status');
  const isStreaming =
    streaming ||
    chatPhase === 'streaming' ||
    (chatRunning && !!doc?.querySelector('.chat-turn[aria-busy="true"] .chat-reveal-chunk'));
  if (isStreaming) return 'streaming';
  if (busy || chatRunning || doc?.body?.dataset?.markingRunning === 'true' || hasAgentStatus) return 'thinking';
  if (selectedBlocks > 0 || doc?.body?.dataset?.lassoActive === 'true') return 'listening';
  return 'idle';
}

export function syncAllLivingFaces(override = {}) {
  if (typeof document === 'undefined') return { state: 'idle', selectedBlocks: 0 };
  const selectedBlocks =
    selectedCount(override.selectedBlocks !== undefined ? override.selectedBlocks : countSelectedDocumentBlocks());
  const state = PRESENCE_STATES.has(override.state) ? override.state : resolvePresenceState({ ...override, selectedBlocks });
  document.querySelectorAll('.face-forma.is-living-orb').forEach((svg) => {
    svg.dataset.presenceState = state;
    svg.dataset.selectedBlocks = String(selectedBlocks);
  });
  return { state, selectedBlocks };
}

export function initFaces(root = typeof document === 'undefined' ? null : document) {
  if (typeof document === 'undefined' || !document.body) return { seed: () => {}, sync: () => {} };
  const existing = faceControllers.get(document);
  if (existing) {
    existing.seed(root);
    return existing;
  }

  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const faces = new Set();
  const onscreen = new WeakMap();
  const blinkAt = new WeakMap();
  const cleanups = [];
  let timer = 0, frame = 0;
  let px = innerWidth / 2, py = innerHeight / 3, lastMove = 0;
  const moving = () => !document.hidden && !motionQuery.matches;
  const visible = (svg) => {
    if (!svg.isConnected || onscreen.get(svg) === false) return false;
    const r = svg.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
  };
  const gaze = (svg, gx, gy) => {
    svg.style.setProperty('--gx', gx.toFixed(2));
    svg.style.setProperty('--gy', gy.toFixed(2));
    svg.style.setProperty('--gr', `${(gx * 1.4).toFixed(2)}deg`);
  };
  const setMotion = (svg) => {
    const active = moving() && visible(svg);
    svg.dataset.faceMotion = active ? 'running' : 'paused';
    // Inline pause also covers launch-site blink rules, which have their own stylesheet.
    svg.querySelectorAll('.eye, .forma-character-motion').forEach((el) => {
      el.style.animationPlayState = active ? 'running' : 'paused';
    });
    if (motionQuery.matches) gaze(svg, 0, 0);
    return active;
  };
  const intersection = typeof IntersectionObserver === 'undefined' ? null : new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      onscreen.set(target, isIntersecting);
      setMotion(target);
    });
  });
  const blink = (svg) => {
    // Both eyes blink together; offsets differ between characters, never their anatomy.
    svg.querySelectorAll('.eye').forEach((eye) => {
      eye.animate?.(
        [
          { transform: 'perspective(36px) rotateX(0deg)' },
          { transform: 'perspective(36px) rotateX(80deg)', offset: 0.35 },
          { transform: 'perspective(36px) rotateX(360deg)' }
        ],
        { duration: 300, easing: 'linear' }
      );
    });
  };
  const seedFace = (svg) => {
    if (faces.has(svg)) return;
    faces.add(svg);
    blinkAt.set(svg, performance.now() + 1200 + Math.random() * 5200);
    setMotion(svg);
    intersection?.observe(svg);
  };
  const seed = (node) => {
    if (!node) return;
    if (node.matches?.('.face')) seedFace(node);
    node.querySelectorAll?.('.face').forEach(seedFace);
  };
  seed(root);

  const listen = (target, event, fn, options) => {
    target.addEventListener(event, fn, options);
    cleanups.push(() => target.removeEventListener(event, fn, options));
  };
  /* §4 attention: while the assistant edits the page the eyes watch the
     page; a pointer resting on the island pill for 2s wins full attention. */
  let restPill = false, restTimer = 0;
  const editingPage = () => {
    if (document.body?.dataset?.chatRunning !== 'true' && !document.querySelector('.agent-status')) return null;
    const page = document.querySelector('#paper-space .forma-page, #paper-space') || document.getElementById('desk');
    const pr = page?.getBoundingClientRect();
    if (!pr?.width) return null;
    return { x: pr.left + pr.width / 2, y: pr.top + Math.min(pr.height * 0.25, 200) };
  };
  const track = () => {
    frame = 0;
    if (!moving()) return;
    const editing = editingPage();
    faces.forEach((svg) => {
      if (!setMotion(svg) || !svg.matches('[data-track] .face, .face[data-track], .is-forma-character')) return;
      const r = svg.getBoundingClientRect();
      /* gaze target: rested pill pointer > page being edited > pointer */
      const tx = restPill ? px : editing ? editing.x : px;
      const ty = restPill ? py : editing ? editing.y : py;
      const dx = tx - (r.left + r.width / 2), dy = ty - (r.top + r.height * 0.3);
      const d = Math.hypot(dx, dy) || 1;
      const reach = Math.min(1, d / (r.width * 1.6 + 120));
      const m = svg.closest('[data-track]')?.dataset.track === 'big' ? 7 : 5.5;
      gaze(svg, (dx / d) * reach * m, (dy / d) * reach * m * 0.7);
    });
  };
  const scheduleTrack = () => {
    if (moving() && !frame) frame = requestAnimationFrame(track);
  };
  listen(window, 'pointermove', (event) => {
    px = event.clientX;
    py = event.clientY;
    lastMove = performance.now();
    /* resting on the pill: any movement re-arms the 2s rest timer; leaving
       the pill drops the attention immediately. */
    const onPill = !!event.target?.closest?.('.fi');
    clearTimeout(restTimer); restTimer = 0;
    if (onPill && !restPill) restTimer = setTimeout(() => { restPill = true; scheduleTrack(); }, 2000);
    else if (!onPill && restPill) restPill = false;
    scheduleTrack();
  }, { passive: true });
  /* the gaze shifts when work starts/stops even without a pointer move */
  listen(window, 'forma:assistant-state', scheduleTrack);
  listen(window, 'forma:edited', scheduleTrack);
  listen(window, 'scroll', scheduleTrack, { passive: true, capture: true });
  listen(window, 'resize', scheduleTrack, { passive: true });

  // A single low-frequency timer handles quiet glances. Hidden/reduced-motion pages have none.
  const glance = () => {
    timer = 0;
    if (!moving() || document.documentElement?.hasAttribute('data-metal-motion')) return;
    if (document.body?.dataset?.chatRunning === 'true') scheduleTrack();
    const idle = performance.now() - lastMove > 2500;
    const candidates = [...faces].filter((svg) => {
      if (!setMotion(svg)) return false;
      return idle || !svg.closest('[data-track]');
    });
    const now = performance.now();
    candidates.forEach((svg) => {
      if (now >= (blinkAt.get(svg) || 0)) {
        blinkAt.set(svg, now + 4600 + Math.random() * 2800);
        blink(svg);
      }
    });
    const count = Math.min(3, candidates.length);
    for (let i = 0; i < count; i++) {
      const index = Math.floor(Math.random() * candidates.length);
      const svg = candidates.splice(index, 1)[0];
      const angle = Math.random() * Math.PI * 2;
      const amount = Math.random() < 0.3 ? 0 : 3.8;
      gaze(svg, Math.cos(angle) * amount, Math.sin(angle) * amount * 0.6);
    }
    timer = setTimeout(glance, 1800);
  };
  const refreshMotion = () => {
    clearTimeout(timer);
    timer = 0;
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    faces.forEach(setMotion);
    if (moving()) timer = setTimeout(glance, 1800);
  };
  listen(document, 'visibilitychange', refreshMotion);
  listen(motionQuery, 'change', refreshMotion);

  // Selection events inside the editable frame do not bubble to React's document hook.
  let selectionFrame = null, selectionDocument = null;
  const selectionChanged = () => {
    const detail = syncAllLivingFaces();
    window.dispatchEvent(new CustomEvent('forma:presence-sync', { detail }));
  };
  const bindDocumentSelection = () => {
    const nextFrame = document.querySelector('#document-frame');
    let nextDocument = null;
    try { nextDocument = nextFrame?.contentDocument; } catch { /* A foreign frame has no local selection. */ }
    if (nextFrame !== selectionFrame) {
      selectionFrame?.removeEventListener('load', bindDocumentSelection);
      selectionFrame = nextFrame;
      selectionFrame?.addEventListener('load', bindDocumentSelection);
    }
    if (nextDocument === selectionDocument) return;
    selectionDocument?.removeEventListener('selectionchange', selectionChanged);
    selectionDocument = nextDocument;
    selectionDocument?.addEventListener('selectionchange', selectionChanged);
    selectionChanged();
  };
  bindDocumentSelection();
  cleanups.push(() => {
    selectionFrame?.removeEventListener('load', bindDocumentSelection);
    selectionDocument?.removeEventListener('selectionchange', selectionChanged);
  });

  const added = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => mutation.addedNodes.forEach(seed));
    // Unobserve removed React portraits so replacement does not retain detached SVGs.
    faces.forEach((svg) => {
      if (!svg.isConnected) {
        intersection?.unobserve(svg);
        faces.delete(svg);
      }
    });
    bindDocumentSelection();
    syncAllLivingFaces();
  });
  added.observe(document.body, { childList: true, subtree: true });
  const bodyObserver = new MutationObserver(() => syncAllLivingFaces());
  bodyObserver.observe(document.body, {
    attributes: true,
    attributeFilter: ['data-chat-running', 'data-chat-phase', 'data-lasso-active', 'data-lasso-blocks', 'data-marking-running']
  });
  listen(window, 'forma:presence-sync', (event) => syncAllLivingFaces(event.detail || {}));
  listen(document, 'selectionchange', () => syncAllLivingFaces());
  syncAllLivingFaces();
  refreshMotion();

  const controller = {
    seed,
    sync: syncAllLivingFaces,
    destroy() {
      clearTimeout(timer);
      if (frame) cancelAnimationFrame(frame);
      added.disconnect();
      bodyObserver.disconnect();
      intersection?.disconnect();
      cleanups.forEach((cleanup) => cleanup());
      faces.forEach((svg) => {
        svg.dataset.faceMotion = 'paused';
        svg.querySelectorAll('.eye, .forma-character-motion').forEach((el) => { el.style.animationPlayState = 'paused'; });
      });
      faces.clear();
      faceControllers.delete(document);
    }
  };
  faceControllers.set(document, controller);
  return controller;
}
