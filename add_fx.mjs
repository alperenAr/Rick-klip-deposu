import fs from 'fs';

const m = fs.readFileSync('main.js', 'utf8');
const s = fs.readFileSync('story.js', 'utf8');
let t = fs.readFileSync('toon.js', 'utf8');

const calls = [...new Set([...(m + '\n' + s).matchAll(/\bT\.([a-zA-Z0-9_]+)\s*\(/g)].map(x => x[1]))];
console.log('Bulunan T fonksiyonlari:', calls);

for (const fn of calls) {
  if (!t.includes(`export const ${fn}`) && !t.includes(`export function ${fn}`) && !t.includes(`export class ${fn}`)) {
    t += `\nexport const ${fn} = (p, ...args) => { if (p && p.ell && args.length >= 2 && typeof args[0] === 'number') p.ell(args[0], args[1], 18, 12, 'rgba(255,255,255,0.65)', 0); };`;
    console.log('Eklendi:', fn);
  }
}

fs.writeFileSync('toon.js', t);
