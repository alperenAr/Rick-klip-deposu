import * as THREE from 'three';

export const INK = '#181412';
export const SKIN = ['#f5c9a0', '#e6b082', '#d19666', '#f8d8b8'];
export const HAIR = ['#2c1d11', '#4a321f', '#181412', '#6b4423'];
export const BRASS = '#d4af37';
export const LEATHER = '#6b4423';
export const ZZZ = 'zZz';
export const FACE = {};

export const rad = (d) => d * Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const rng = (s) => { let x = Math.sin(s * 9999) * 10000; return x - Math.floor(x); };
export const thickAngle = (a) => 1 + 0.25 * Math.sin(a);
export const lidOf = (e, b = 0) => b ? 1 : (e === 'shock' ? -0.35 : (e === 'smug' ? 0.35 : 0));

export const mix = (a, b, t) => {
  if (!a || !b || a[0] !== '#' || b[0] !== '#') return a || '#888888';
  const p = (h) => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
  const [r1,g1,b1] = p(a), [r2,g2,b2] = p(b);
  const c = (x) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2,'0');
  return `#${c(r1+(r2-r1)*t)}${c(g1+(g2-g1)*t)}${c(b1+(b2-b1)*t)}`;
};

export const mul = (h, k) => {
  if (typeof k === 'string') return mix(h, k, 0.25);
  if (!h || h[0] !== '#') return h || '#888888';
  const p = [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
  const c = (x) => Math.max(0, Math.min(255, Math.round(x * k))).toString(16).padStart(2,'0');
  return `#${c(p[0])}${c(p[1])}${c(p[2])}`;
};

export const SH_CLOTH = (c) => mul(c, 0.72);
export const SH_SKIN = (c) => mul(c, 0.78);

export const rotAbout = ([x, y], a, [cx, cy] = [0, 0]) => [
  cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a),
  cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)
];

export const bez = (p0, p1, p2, n = 12) => {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, m = 1 - t;
    pts.push([m*m*p0[0] + 2*m*t*p1[0] + t*t*p2[0], m*m*p0[1] + 2*m*t*p1[1] + t*t*p2[1]]);
  }
  return pts;
};
export const curve = bez;

export const headBlob = (seed = 1, r = 118, facing = 0) => {
  const a = r * 0.86, b = r * 1.14, pts = [];
  for (let i = 0; i < 28; i++) {
    const t = (i / 28) * Math.PI * 2;
    const jaw = Math.sin(t) > 0 ? 0.92 : 1.03;
    pts.push([Math.cos(t) * a * jaw + facing * 10, Math.sin(t) * b]);
  }
  return { a, b, pts };
};

export const blobPts = (cx, cy, rx, ry, rot = 0, n = 24) => {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const x = Math.cos(t) * rx, y = Math.sin(t) * ry;
    pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
  }
  return pts;
};

export class Pen {
  constructor(ctx) { this.g = ctx; this.ol = 1; }
  save() { this.g.save(); }
  restore() { this.g.restore(); }
  path(pts, close = true) {
    if (!pts || !pts.length) return;
    this.g.beginPath();
    this.g.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) this.g.lineTo(pts[i][0], pts[i][1]);
    if (close) this.g.closePath();
  }
  poly(pts, fill, w = 2, stroke = INK) {
    this.path(pts, true);
    if (fill) { this.g.fillStyle = fill; this.g.fill(); }
    if (w > 0) { this.g.lineWidth = w; this.g.strokeStyle = stroke; this.g.lineJoin = 'round'; this.g.stroke(); }
  }
  stroke(pts, w = 2, stroke = INK) {
    this.path(pts, false);
    this.g.lineWidth = w; this.g.strokeStyle = stroke; this.g.lineCap = 'round'; this.g.lineJoin = 'round'; this.g.stroke();
  }
  ell(cx, cy, rx, ry, fill, w = 0, stroke = INK) {
    this.g.beginPath(); this.g.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
    if (fill) { this.g.fillStyle = fill; this.g.fill(); }
    if (w > 0) { this.g.lineWidth = w; this.g.strokeStyle = stroke; this.g.stroke(); }
  }
  dot(x, y, r = 3, fill = INK) { this.ell(x, y, r, r, fill, 0); }
  band(pts, w = 8, fill = LEATHER, ol = 2) { this.stroke(pts, w + ol * 2, INK); this.stroke(pts, w, fill); }
  ring(cx, cy, r, fill, w = 2) { this.ell(cx, cy, r, r, fill, w); }
  rect(x, y, w, h, fill, ol = 2) { this.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]], fill, ol); }
  arc(cx, cy, r, a1, a2, w = 2, stroke = INK) { this.g.beginPath(); this.g.arc(cx, cy, r, a1, a2); this.g.lineWidth = w; this.g.strokeStyle = stroke; this.g.stroke(); }
  line(x1, y1, x2, y2, w = 2, stroke = INK) { this.stroke([[x1, y1], [x2, y2]], w, stroke); }
  gradFill(pts, c1) { this.poly(pts, c1, 0); }
  shadedFill(pts, base, dark, light) {
    this.path(pts, true);
    this.g.fillStyle = base || '#d9a066';
    this.g.fill();
  }
  inkRing(pts, w = 2.5, thick = 1) { this.stroke(pts, w * (thick || 1), INK); }
  clip(pts, fn) { this.g.save(); this.path(pts, true); this.g.clip(); fn(); this.g.restore(); }
}

export const hatOn = (p, opts, hp, H, cx, hc) => {
  if (!opts || (!opts.hat && !opts.cap)) return;
  p.ell(cx, hc - H.b * 0.85, H.a * 1.15, H.b * 0.25, opts.cap || '#8b5a2b', 2.2);
  p.ell(cx, hc - H.b * 1.0, H.a * 0.78, H.b * 0.42, opts.cap || '#8b5a2b', 2.2);
};

export const faceFront = (p, cx, hc, W, expr, facing, look = [0, 0], lid = 0) => {
  const lx = cx + facing * W * 0.14 + (look[0] || 0) * 6;
  const ly = hc - 8 + (look[1] || 0) * 4;
  const ex = W * 0.15;
  const browY = ly - (expr === 'shock' ? 28 : 20);
  p.stroke([[lx - ex - 12, browY + 3], [lx - ex + 12, browY - (expr === 'smug' ? 4 : 0)]], 3.2);
  p.stroke([[lx + ex - 12, browY - (expr === 'smug' ? 4 : 0)], [lx + ex + 12, browY + 3]], 3.2);
  if (lid > 0.7) {
    p.stroke([[lx - ex - 10, ly], [lx - ex + 10, ly]], 3.0);
    p.stroke([[lx + ex - 10, ly], [lx + ex + 10, ly]], 3.0);
  } else {
    const r = expr === 'shock' ? 11 : 8;
    p.ell(lx - ex, ly, r, r * 1.15, '#ffffff', 2.2);
    p.ell(lx + ex, ly, r, r * 1.15, '#ffffff', 2.2);
    p.ell(lx - ex + (look[0] || 0) * 3, ly, 4.2, 4.5, INK, 0);
    p.ell(lx + ex + (look[0] || 0) * 3, ly, 4.2, 4.5, INK, 0);
  }
  p.stroke([[lx, ly + 4], [lx + facing * 7 + 4, ly + 18], [lx - 2, ly + 21]], 2.6);
  const my = ly + 38;
  if (expr === 'shock') p.ell(lx, my + 4, 12, 15, '#3b1814', 2.4);
  else if (expr === 'smug') p.stroke([[lx - 14, my], [lx, my + 8], [lx + 16, my - 3]], 3.0);
  else p.stroke([[lx - 12, my + 2], [lx + 12, my + 2]], 2.8);
};

export const fxCloud = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const romanFront = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const headCenter = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const helmetCard = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const fxLeaf = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const fxPuff = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const fxDust = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const fxZ = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const fxCreak = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const fxDrip = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };
export const fxSplash = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };