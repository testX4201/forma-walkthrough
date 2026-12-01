// Continuous reflow: every atom is measured in each authored layout, then drawn
// as one absolutely positioned box whose geometry and type are interpolated.
// Text re-wraps inside the moving box, so blocks keep their identity instead of
// crossfading between whole pages.

const VARS = ['--bt', '--br', '--bb', '--bl', '--gap', '--gapa', '--add', '--draw'];
const PAGE = { w: 794, h: 1123 };

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, p) => a + (b - a) * p;
export const ease = {
  inOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x) => 1 - Math.pow(1 - x, 3),
  outExpo: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  linear: (x) => x,
  smooth: (x) => x * x * (3 - 2 * x)
};

function rgb(str) {
  const m = str.match(/[\d.]+/g) || [0, 0, 0, 1];
  return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]];
}

export function createReflow(live) {
  const states = {};
  const atoms = new Map();
  let order = [];

  function measure(key, className, html) {
    const host = document.createElement('div');
    host.className = 'measure-host';
    const root = document.createElement('div');
    root.className = `tpl ${className}`;
    root.innerHTML = html;
    host.append(root);
    document.body.append(host);
    const base = root.getBoundingClientRect();
    const map = new Map();
    root.querySelectorAll('[data-a]').forEach((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      const lh = cs.lineHeight.endsWith('px') ? parseFloat(cs.lineHeight) : fs * 1.2;
      const vars = {};
      for (const v of VARS) {
        const raw = cs.getPropertyValue(v).trim();
        if (raw !== '') vars[v] = parseFloat(raw);
      }
      map.set(el.dataset.a, {
        x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height,
        fs, lh, ls: parseFloat(cs.letterSpacing) || 0,
        pad: [cs.paddingTop, cs.paddingRight, cs.paddingBottom, cs.paddingLeft].map(parseFloat),
        op: parseFloat(cs.opacity), color: rgb(cs.color), fw: cs.fontWeight === 'bold' ? 700 : parseInt(cs.fontWeight, 10),
        ta: cs.textAlign, vars, center: cs.display === 'flex' && cs.alignItems === 'center',
        frame: el.classList.contains('fr'), line: el.classList.contains('ln'),
        html: el.querySelector('[data-a]') ? '' : el.innerHTML
      });
    });
    host.remove();
    states[key] = map;
    return map;
  }

  // Build the live atoms from one state's content (identical text across states).
  function build(contentKey, layers) {
    const src = states[contentKey];
    order = [];
    for (const [id, rec] of src) {
      const el = document.createElement('div');
      el.className = `atom${rec.frame ? ' fr' : ''}${rec.line ? ' ln' : ''}`;
      el.dataset.a = id;
      let sel = null;
      const adds = [];
      if (rec.html.trim()) {
        sel = document.createElement('span');
        sel.className = 'sel';
        sel.innerHTML = rec.html;
        el.append(sel);
        sel.querySelectorAll('.add').forEach((a) => adds.push({ el: a, full: a.textContent, shown: -1 }));
      }
      (rec.frame || rec.line ? layers.frames : layers.text).append(el);
      atoms.set(id, { el, sel, adds, last: {}, cur: { x: rec.x, y: rec.y, w: rec.w, h: rec.h, op: rec.op } });
      order.push(id);
    }
  }

  function set(atom, prop, value) {
    if (atom.last[prop] === value) return;
    atom.last[prop] = value;
    if (prop.startsWith('--')) atom.el.style.setProperty(prop, value);
    else atom.el.style[prop] = value;
  }

  // keyFn(id, recA, recB) -> 0..1 start offset used for staggering.
  function blend(a, b, p, { spread = 0, keyFn = null, curve = ease.inOut, late = 0.45 } = {}) {
    const A = states[a], B = states[b];
    for (const id of order) {
      const ra = A.get(id), rb = B.get(id), atom = atoms.get(id);
      if (!ra || !rb) continue;
      const k = keyFn ? keyFn(id, ra, rb) : clamp(rb.y / PAGE.h);
      const local = spread ? clamp((p - k * spread) / (1 - spread)) : clamp(p);
      const q = curve(local);
      const lq = clamp((local - late) / (1 - late));
      const x = mix(ra.x, rb.x, q), y = mix(ra.y, rb.y, q), w = mix(ra.w, rb.w, q), h = mix(ra.h, rb.h, q);
      const op = mix(ra.op, rb.op, q);
      atom.cur = { x, y, w, h, op };
      set(atom, 'transform', `translate(${x.toFixed(2)}px,${y.toFixed(2)}px)`);
      set(atom, 'width', `${(w + (atom.sel ? 0.6 : 0)).toFixed(2)}px`);
      set(atom, 'height', `${h.toFixed(2)}px`);
      set(atom, 'opacity', op.toFixed(3));
      if (atom.sel) {
        set(atom, 'fontSize', `${mix(ra.fs, rb.fs, q).toFixed(3)}px`);
        set(atom, 'lineHeight', `${mix(ra.lh, rb.lh, q).toFixed(3)}px`);
        set(atom, 'letterSpacing', `${mix(ra.ls, rb.ls, q).toFixed(3)}px`);
        set(atom, 'padding', ra.pad.map((v, i) => `${mix(v, rb.pad[i], q).toFixed(2)}px`).join(' '));
        set(atom, 'fontWeight', String(q < 0.5 ? ra.fw : rb.fw));
        set(atom, 'textAlign', ra.ta === 'center' || rb.ta === 'center' ? 'center' : rb.ta);
        const c = ra.color.map((v, i) => mix(v, rb.color[i], q));
        set(atom, 'color', `rgb(${c[0] | 0} ${c[1] | 0} ${c[2] | 0} / ${c[3].toFixed(3)})`);
      }
      for (const v of VARS) {
        const va = ra.vars[v], vb = rb.vars[v];
        if (va === undefined && vb === undefined) continue;
        const isLate = v === '--add' || v === '--draw';
        const pp = isLate ? lq : q;
        const val = mix(va ?? vb, vb ?? va, pp);
        set(atom, v, v === '--gap' ? `${val.toFixed(2)}px` : val.toFixed(3));
        if (v === '--add') for (const add of atom.adds) {
          const n = Math.round(add.full.length * val);
          if (n !== add.shown) { add.shown = n; add.el.textContent = add.full.slice(0, n); }
        }
      }
    }
  }

  const union = (rects, pad = 0) => {
    const x0 = Math.min(...rects.map((r) => r.x)), y0 = Math.min(...rects.map((r) => r.y));
    const x1 = Math.max(...rects.map((r) => r.x + r.w)), y1 = Math.max(...rects.map((r) => r.y + r.h));
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  };

  return {
    measure, build, blend, union, states, atoms,
    rectIn: (key, ids, pad = 0) => union(ids.map((id) => states[key].get(id)), pad),
    now: (id) => atoms.get(id).cur,
    nowUnion: (ids, pad = 0) => union(ids.map((id) => atoms.get(id).cur), pad),
    setVar: (id, v, val) => { const a = atoms.get(id); if (a) set(a, v, val); },
    ids: () => order
  };
}

export { clamp, mix, PAGE };

// A scroll story's section ends on a whole screen, so the next section starts on a screen line.
// The extra height is a hold on the last frame. Phones and tablets let sections grow instead.
export function snapToScreens(el, h) {
  const sec = el.closest('section');
  if (!sec || innerWidth < 1024) return h;
  const head = el.getBoundingClientRect().top - sec.getBoundingClientRect().top;
  const pad = parseFloat(getComputedStyle(sec).paddingBottom) || 0;
  const total = head + h + pad;
  return h + Math.max(0, Math.ceil(total / innerHeight - 0.001) * innerHeight - total);
}
