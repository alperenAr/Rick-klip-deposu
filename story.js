import * as THREE from 'three';

export const FPS = 30, TOTAL = 954, DECK = 6;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

export const SHOTS = [
  { id: 'hook',    a: 0,   b: 184 },
  { id: 'storm',   a: 185, b: 344 },
  { id: 'install', a: 345, b: 469 },
  { id: 'crows',   a: 470, b: 659 },
  { id: 'flash',   a: 660, b: 667 },
  { id: 'dig',     a: 668, b: 804 },
  { id: 'twist',   a: 805, b: 953 }
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
  sunset: { sky: 0xfb923c, fog: 0xfdba74, sun: 0xffedd5, sunI: 2.3, amb: 0xfed7aa, ambI: 0.75, pos: [18, 12, 16] },
  storm:  { sky: 0x0f172a, fog: 0x1e293b, sun: 0x60a5fa, sunI: 1.1, amb: 0x334155, ambI: 0.55, pos: [-14, 22, 12] },
  day:    { sky: 0x38bdf8, fog: 0xbae6fd, sun: 0xfffbeb, sunI: 2.2, amb: 0x93c5fd, ambI: 0.80, pos: [14, 26, 18] },
  flash:  { sky: 0xffffff, fog: 0xffffff, sun: 0xffffff, sunI: 3.5, amb: 0xffffff, ambI: 1.50, pos: [0, 30, 0] },
  modern: { sky: 0x7dd3fc, fog: 0xe0f2fe, sun: 0xfef9c3, sunI: 2.4, amb: 0xbae6fd, ambI: 0.85, pos: [16, 28, 14] }
};

export const lightFor = (S, f) => {
  if (S.id === 'hook') return LIGHTS.sunset;
  if (S.id === 'storm') {
    if (f % 24 < 3) return { ...LIGHTS.storm, sky: 0xe0f2fe, sun: 0xffffff, sunI: 3.8 };
    return LIGHTS.storm;
  }
  if (S.id === 'flash') return LIGHTS.flash;
  if (S.id === 'dig' || S.id === 'twist') return LIGHTS.modern;
  return LIGHTS.day;
};

export const camAt = (f) => {
  const S = shotAt(f);
  const t = smooth((f - S.a) / Math.max(1, S.b - S.a));
  if (S.id === 'hook')    return { pos: [0.4 - t * 0.8, 3.4 + t * 1.1, 7.2 + t * 5.2], look: [0, 3.6, 0], fov: 40 };
  if (S.id === 'storm')   return { pos: [-4.2 + t * 1.4, 2.3 + t * 0.5, 8.8 - t * 1.2], look: [0, 2.2, 0], fov: 42 };
  if (S.id === 'install') return { pos: [3.8 - t * 2.2, 3.1 + t * 0.6, 9.2], look: [0, 3.2, 0], fov: 40 };
  if (S.id === 'crows')   return { pos: [-3.5 + t * 7.0, 3.8, 11.8], look: [0, 3.3, 0], fov: 42 };
  if (S.id === 'flash')   return { pos: [0, 4.0, 10.0], look: [0, 3.5, 0], fov: 45 };
  if (S.id === 'dig')     return { pos: [3.6 - t * 1.4, 2.6 + t * 0.5, 7.4 - t * 0.8], look: [0.3, 3.3, 0], fov: 38 };
  return { pos: [1.6 - t * 1.6, 4.7 + t * 0.9, 6.4 - t * 1.7], look: [0, 5.1, 0.7], fov: 35 };
};

export const dofAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'twist') return { focus: 5.5, aperture: 0.0022, maxblur: 0.008 };
  return { focus: 9.5, aperture: 0.0012, maxblur: 0.005 };
};

export const worldAt = (f) => {
  const S = shotAt(f);
  const isModern = f >= 660;
  const rise = S.id === 'storm' ? -2.4 + smooth((f - S.a) / (S.b - S.a)) * 2.4 : 0;
  return {
    era: isModern ? 'modern' : 'roman',
    skeletonY: rise,
    hasHat: !isModern,
    crowsScared: S.id === 'crows',
    f
  };
};

export const actorsAt = (f, T) => {
  const isModern = f >= 660;
  const bob1 = Math.abs(Math.sin(f * 0.16)) * 0.14;
  const bob2 = Math.abs(Math.cos(f * 0.19)) * 0.16;
  if (!isModern) {
    return [
      { id: 'farmer', role: 'roman_farmer', pos: [-2.3, bob1, 2.4], face: 1, expr: f >= 185 && f < 345 ? 'shock' : 'proud' },
      { id: 'neighbor1', role: 'roman_villager', pos: [2.5, bob2, 3.1], face: -1, expr: f >= 470 ? 'fear' : 'idle', visible: f >= 345 },
      { id: 'neighbor2', role: 'roman_villager2', pos: [3.6, bob1, 3.8], face: -1, expr: 'fear', visible: f >= 470 }
    ];
  }
  return [
    { id: 'arch1', role: 'archaeologist', pos: [2.1, bob1 * 0.6, 2.2], face: -1, expr: f >= 805 ? 'eureka' : 'study' },
    { id: 'arch2', role: 'archaeologist2', pos: [-2.4, bob2 * 0.6, 2.6], face: 1, expr: f >= 805 ? 'shock' : 'study' }
  ];
};

export const fxAt = (f, T) => {
  const S = shotAt(f);
  return {
    rain: S.id === 'storm',
    lightning: S.id === 'storm' && (f % 24 < 3),
    crows: S.id === 'crows' || S.id === 'hook',
    dust: S.id === 'dig' || S.id === 'install',
    flash: S.id === 'flash' ? 1.0 - (f - S.a) / 8 : 0
  };
};
