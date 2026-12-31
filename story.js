import * as T from './toon.js';
import { camFromKeys, idle, blinkAt, walk } from './motion.js';

export const SHOTS = [
  { name: 'hook',      start: 0,   end: 135, light: 'day' },
  { name: 'storm',     start: 135, end: 290, light: 'storm' },
  { name: 'scarecrow', start: 290, end: 430, light: 'golden' },
  { name: 'neighbors', start: 430, end: 600, light: 'day' },
  { name: 'arch',      start: 600, end: 760, light: 'day' },
  { name: 'reveal',    start: 760, end: 930, light: 'golden' }
];

export const LIGHTS = {
  day:    { sky: 0x7ec0ee, fog: 0x7ec0ee, sun: 0xfff5e0, intensity: 1.4, az: 45, el: 55 },
  storm:  { sky: 0x2c3545, fog: 0x2c3545, sun: 0x8fa8c8, intensity: 0.6, az: 20, el: 30 },
  golden: { sky: 0xf4a261, fog: 0xe76f51, sun: 0xffd166, intensity: 1.5, az: 75, el: 20 }
};

export function shotAt(f) {
  return SHOTS.find(s => f >= s.start && f < s.end) || SHOTS[SHOTS.length - 1];
}

export function lightFor(f) {
  return LIGHTS[shotAt(f).light] || LIGHTS.day;
}

export function camAt(f) {
  const keys = [
    { f: 0,   pos: [0.5, 2.2, 5.5],  look: [0, 1.8, -2],  fov: 42, roll: 0 },
    { f: 130, pos: [-1.2, 2.5, 4.2], look: [0.5, 2.0, -2], fov: 38, roll: -1.5 },
    { f: 136, pos: [4.2, 3.8, 3.5],  look: [0, 1.5, -2],  fov: 48, roll: 2 },
    { f: 285, pos: [2.8, 2.2, 2.5],  look: [0, 1.8, -2],  fov: 40, roll: 0 },
    { f: 291, pos: [-2.2, 1.7, 3.2], look: [0.2, 2.1, -2], fov: 36, roll: -2 },
    { f: 425, pos: [-1.0, 2.0, 4.8], look: [0, 2.0, -2],  fov: 44, roll: 1 },
    { f: 431, pos: [2.4, 1.7, 3.8],  look: [-1.5, 1.5, 0], fov: 35, roll: 0 },
    { f: 595, pos: [1.8, 1.8, 4.2],  look: [-1.2, 1.6, 0], fov: 38, roll: 1.5 },
    { f: 601, pos: [-2.5, 1.8, 3.6], look: [0.5, 1.6, -1.5], fov: 38, roll: -1 },
    { f: 755, pos: [-1.5, 1.6, 2.8], look: [1.2, 1.9, -2], fov: 34, roll: 0 },
    { f: 761, pos: [3.2, 2.4, 2.2],  look: [2.4, 2.2, -2], fov: 32, roll: -3.5 },
    { f: 930, pos: [0.0, 3.4, 6.2],  look: [0, 2.0, -2],  fov: 46, roll: 0 }
  ];
  return camFromKeys(keys, f, {});
}

export function dofAt(f) {
  const s = shotAt(f).name;
  if (s === 'reveal' || s === 'neighbors') return { focus: 4.5, cInf: 10 };
  return { focus: 6.5, cInf: 3 };
}

export function worldAt(f) {
  if (window.mammothGroup) {
    window.mammothGroup.visible = f >= 145;
    if (f >= 145 && f < 190) {
      const p = (f - 145) / 45;
      window.mammothGroup.position.y = -2.2 + p * 2.35;
    } else {
      window.mammothGroup.position.y = 0.15;
    }
  }
  return { flash: (f >= 598 && f <= 603) ? 0.85 : 0 };
}

export function actorsAt(f, T_ref) {
  const list = [];
  const s = shotAt(f).name;
  const bob = Math.sin(f * 0.25) * 0.04;

  if (s === 'hook' || s === 'storm' || s === 'scarecrow') {
    const pose = s === 'storm' ? 'temple' : (s === 'scarecrow' ? 'point' : 'hip');
    const expr = s === 'storm' ? 'shock' : (s === 'scarecrow' ? 'proud' : 'neutral');
    list.push({
      id: 'farmer',
      x: s === 'scarecrow' ? -1.4 : -0.8,
      y: 0.15 + bob,
      z: 0.6,
      outfit: 'citizen',
      pose,
      expr,
      blink: blinkAt(f, 11),
      seed: 11
    });
  }

  if (s === 'neighbors') {
    list.push({
      id: 'neighbor1',
      x: -1.6,
      y: 0.15 + bob,
      z: 0.2,
      outfit: 'toga',
      pose: 'up',
      expr: 'shock',
      blink: blinkAt(f, 23),
      seed: 23
    });
    list.push({
      id: 'neighbor2',
      x: -0.9,
      y: 0.15 - bob,
      z: 0.7,
      outfit: 'citizen',
      pose: 'cheek',
      expr: 'shock',
      blink: blinkAt(f, 37),
      seed: 37
    });
  }

  if (s === 'arch' || s === 'reveal') {
    list.push({
      id: 'arch1',
      x: -1.2,
      y: 0.15 + bob,
      z: 0.3,
      outfit: 'scholar',
      pose: s === 'reveal' ? 'point' : 'squint',
      expr: s === 'reveal' ? 'happy' : 'curious',
      blink: blinkAt(f, 41),
      seed: 41
    });
    list.push({
      id: 'arch2',
      x: 1.5,
      y: 0.15 - bob,
      z: 0.5,
      outfit: 'citizen',
      pose: 'temple',
      expr: 'shock',
      blink: blinkAt(f, 53),
      seed: 53
    });
  }

  return list;
}

export function fxAt(f) {
  const s = shotAt(f).name;
  const fx = [];
  if (s === 'storm') {
    fx.push({ type: 'dust', x: 0, y: 0.5, z: -2, f });
  }
  return fx;
}
