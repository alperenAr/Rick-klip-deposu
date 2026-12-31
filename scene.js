import * as THREE from 'three';
import { stone, grass, dirt, plaster, roof, marble, banner } from './paint.js';
import { romanFront, OUTFITS } from './roman.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xfdba74, 0.015);
const camera = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 250);

const sun = new THREE.DirectionalLight(0xffedd5, 2.5);
sun.position.set(16, 28, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const d = 24;
sun.shadow.camera.left = -d; sun.shadow.camera.right = d; sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
scene.add(sun);
scene.add(new THREE.AmbientLight(0xfed7aa, 0.85));

function texOf(canvasEl, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(canvasEl);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const grassTex = texOf(grass(6), 14, 14);
const dirtTex = texOf(dirt(7), 4, 6);
const stoneTex = texOf(stone(4, 36, 14, 66), 3, 2);
const plasterTex = texOf(plaster(8, 38), 2, 2);
const roofTex = texOf(roof(9), 3, 2);
const marbleTex = texOf(marble(10), 1, 3);

// Zemin ve Uzak Tepeler
const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
scene.add(ground);

for (let i = 0; i < 8; i++) {
  const hill = new THREE.Mesh(new THREE.SphereGeometry(16 + (i % 3) * 6, 24, 16), new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.95 }));
  hill.position.set(-55 + i * 16, -7, -42 - (i % 2) * 12);
  hill.scale.set(1.7, 0.65, 1.0);
  scene.add(hill);
}

// Sürülmüş Toprak Tarla ve Arıklar
const field = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.24, 21), new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.95 }));
field.position.set(0, 0.12, 0); field.receiveShadow = true;
scene.add(field);

for (let x = -5.2; x <= 5.2; x += 1.7) {
  const furrow = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 20, 8), new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 1.0 }));
  furrow.rotation.x = Math.PI / 2; furrow.position.set(x, 0.24, 0); furrow.receiveShadow = true;
  scene.add(furrow);
}

// 3D Çimen Tutamları (Referans videodaki gibi detaylı zemin)
const bladeGeo = new THREE.ConeGeometry(0.08, 0.55, 4);
const bladeMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.8 });
const grassInst = new THREE.InstancedMesh(bladeGeo, bladeMat, 900);
const dummy = new THREE.Object3D();
let gi = 0;
for (let i = 0; i < 900; i++) {
  const gx = (Math.random() - 0.5) * 34;
  const gz = (Math.random() - 0.5) * 34;
  if (Math.abs(gx) < 6.8 && Math.abs(gz) < 10.5) continue;
  dummy.position.set(gx, 0.22, gz);
  dummy.rotation.set((Math.random() - 0.5) * 0.3, Math.random() * Math.PI, (Math.random() - 0.5) * 0.3);
  dummy.scale.setScalar(0.7 + Math.random() * 0.8);
  dummy.updateMatrix();
  grassInst.setMatrixAt(gi++, dummy.matrix);
}
grassInst.count = gi;
scene.add(grassInst);

// Arka Planda Antik Roma Çiftlik Evi, Taş Duvar ve Sütunlar
const villa = new THREE.Group();
const wallBase = new THREE.Mesh(new THREE.BoxGeometry(7.5, 1.6, 5.5), new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.85 }));
wallBase.position.y = 0.8; wallBase.castShadow = true; wallBase.receiveShadow = true;
const wallTop = new THREE.Mesh(new THREE.BoxGeometry(7.3, 2.4, 5.3), new THREE.MeshStandardMaterial({ map: plasterTex, roughness: 0.8 }));
wallTop.position.y = 2.8; wallTop.castShadow = true;
const roofMesh = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.1, 4), new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.75 }));
roofMesh.position.y = 5.0; roofMesh.rotation.y = Math.PI / 4; roofMesh.castShadow = true;
const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 2.1, 0.2), new THREE.MeshStandardMaterial({ color: 0x451a03 }));
door.position.set(0, 1.05, 2.75);
villa.add(wallBase, wallTop, roofMesh, door);
villa.position.set(-10.5, 0, -14);
scene.add(villa);

// Taş Çiftlik Duvarı ve Mermer Roma Sütunu
const stoneWall = new THREE.Mesh(new THREE.BoxGeometry(18, 1.4, 0.7), new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.9 }));
stoneWall.position.set(5, 0.7, -13); stoneWall.castShadow = true; stoneWall.receiveShadow = true;
scene.add(stoneWall);

const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 4.4, 16), new THREE.MeshStandardMaterial({ map: marbleTex, roughness: 0.4 }));
col.position.set(8.5, 2.2, -9.5); col.castShadow = true;
scene.add(col);

// Detaylı Kemik Dokulu Dev İskelet + Kıvrık Mamut Dişleri
const skeleton = new THREE.Group();
const boneMat = new THREE.MeshStandardMaterial({ map: marbleTex, color: 0xfefce8, roughness: 0.45 });

const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 5.5, 14), boneMat);
spine.position.y = 2.75; spine.castShadow = true;
skeleton.add(spine);

for (let i = 0; i < 5; i++) {
  const rib = new THREE.Mesh(new THREE.TorusGeometry(1.25 - i * 0.14, 0.13, 10, 22, Math.PI * 1.15), boneMat);
  rib.position.set(0, 1.9 + i * 0.62, 0.15);
  rib.rotation.x = Math.PI / 2; rib.rotation.z = -0.2; rib.castShadow = true;
  skeleton.add(rib);
}

const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 2), boneMat);
skull.position.set(0, 5.4, 0.25); skull.scale.set(0.95, 1.15, 1.25); skull.castShadow = true;
skeleton.add(skull);

const tuskCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.45, -0.75, 0.9),
  new THREE.Vector3(0.25, -0.25, 2.0), new THREE.Vector3(-0.15, 0.65, 2.5)
]);
const tuskGeo = new THREE.TubeGeometry(tuskCurve, 24, 0.14, 12, false);
const tuskL = new THREE.Mesh(tuskGeo, boneMat); tuskL.position.set(-0.42, 5.0, 0.65); tuskL.castShadow = true;
const tuskR = tuskL.clone(); tuskR.position.x = 0.42; tuskR.scale.x = -1;
skeleton.add(tuskL, tuskR);

const hat = new THREE.Group();
const brim = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.65, 0.12, 24), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.85 }));
const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.95, 20), new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.85 }));
crown.position.y = 0.5;
const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.87, 0.87, 0.16, 20), new THREE.MeshStandardMaterial({ color: 0xdc2626 }));
ribbon.position.y = 0.14;
hat.add(brim, crown, ribbon); hat.position.set(0, 6.25, 0.25); hat.rotation.z = 0.16;
skeleton.add(hat);
scene.add(skeleton);

// Kazı Şeridi ve Kazıklar (Modern Dönem)
const digGroup = new THREE.Group();
const tapeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15 });
for (let i = 0; i < 4; i++) {
  const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8), new THREE.MeshStandardMaterial({ color: 0xea580c }));
  stake.position.set(i < 2 ? -3.2 : 3.2, 0.7, i % 2 === 0 ? -3.2 : 3.2);
  digGroup.add(stake);
}
const tapeF = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 0.04), tapeMat); tapeF.position.set(0, 1.15, 3.2);
const tapeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 6.4), tapeMat); tapeL.position.set(-3.2, 1.15, 0);
const tapeR = tapeL.clone(); tapeR.position.x = 3.2;
digGroup.add(tapeF, tapeL, tapeR);
scene.add(digGroup);

// Kitin Kendi romanFront Fonksiyonu ile İnce Mürekkep Hatlı El Yapımı Karakterler
const outfitKeys = Object.keys(OUTFITS); const k0='workA', k1='civB', k2='civC', k3='workB';

class Pen {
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
  poly(pts, fill, w = 2, stroke = '#181412') {
    this.path(pts, true);
    if (fill) { this.g.fillStyle = fill; this.g.fill(); }
    if (w > 0) { this.g.lineWidth = w; this.g.strokeStyle = stroke; this.g.lineJoin = 'round'; this.g.stroke(); }
  }
  stroke(pts, w = 2, stroke = '#181412') {
    this.path(pts, false);
    this.g.lineWidth = w; this.g.strokeStyle = stroke; this.g.lineCap = 'round'; this.g.lineJoin = 'round'; this.g.stroke();
  }
  ell(cx, cy, rx, ry, fill, w = 0, stroke = '#181412') {
    this.g.beginPath(); this.g.ellipse(cx, cy, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
    if (fill) { this.g.fillStyle = fill; this.g.fill(); }
    if (w > 0) { this.g.lineWidth = w; this.g.strokeStyle = stroke; this.g.stroke(); }
  }
  shadedFill(pts, base, dark, light, dirX, rad) {
    this.path(pts, true);
    this.g.fillStyle = base;
    this.g.fill();
  }
  inkRing(pts, w = 2.5, thick = 1) {
    this.stroke(pts, w * (thick || 1), '#181412');
  }
  dot(x, y, r = 3, fill = "#181412") { this.ell(x, y, r, r, fill, 0); }
  gradFill(pts, c1) { this.poly(pts, c1, 0); }
  line(x1, y1, x2, y2, w = 2, stroke = "#181412") { this.stroke([[x1, y1], [x2, y2]], w, stroke); }
  
  band(pts, w = 8, fill = "#6b4423", ol = 2) { this.stroke(pts, w + ol * 2, "#181412"); this.stroke(pts, w, fill); }
  ring(cx, cy, r, fill, w = 2) { this.ell(cx, cy, r, r, fill, w); }
  rect(x, y, w, h, fill, ol = 2) { this.poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]], fill, ol); }
  arc(cx, cy, r, a1, a2, w = 2, stroke = "#181412") { this.g.beginPath(); this.g.arc(cx, cy, r, a1, a2); this.g.lineWidth = w; this.g.strokeStyle = stroke; this.g.stroke(); }

  clip(pts, fn) {
    this.g.save(); this.path(pts, true); this.g.clip(); fn(); this.g.restore();
  }
}

function makeKitActor(seedVal, keyName) {
  const ac = document.createElement('canvas');
  ac.width = 600; ac.height = 1040;
  const ctx = ac.getContext('2d');
  const pen = new Pen(ctx);
  const tex = new THREE.CanvasTexture(ac);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 3.3),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })
  );
  mesh.userData.update = (expr = 'neutral', R = 'hang', L = 'hang', facing = 0, blink = 0, step = 0) => {
    ctx.clearRect(0, 0, 600, 1040);
    romanFront(pen, keyName, { seed: seedVal, expr, R, L, facing, blink, step, look: [facing * 0.4, 0] });
    tex.needsUpdate = true;
  };
  mesh.userData.update('neutral', 'hang', 'hang', 0, 0, 0);
  scene.add(mesh);
  return mesh;
}


const farmer = makeKitActor(11, k0);
const neighbor1 = makeKitActor(22, k1);
const neighbor2 = makeKitActor(33, k2);
const arch1 = makeKitActor(44, k3);
const arch2 = makeKitActor(55, k1);

// Uçan Kargalar
const crows = [];
const crowMat = new THREE.MeshBasicMaterial({ color: 0x09090b, side: THREE.DoubleSide });
for (let i = 0; i < 7; i++) {
  const crow = new THREE.Group();
  const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.18), crowMat); wL.position.x = -0.22;
  const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.18), crowMat); wR.position.x = 0.22;
  crow.add(wL, wR); crow.userData = { wL, wR, phase: i * 1.1 }; scene.add(crow); crows.push(crow);
}

// Yağmur Damlaları
const rainGeo = new THREE.BufferGeometry();
const rainCount = 450; const rainPos = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i++) { rainPos[i*3]=(Math.random()-0.5)*30; rainPos[i*3+1]=Math.random()*20; rainPos[i*3+2]=(Math.random()-0.5)*30; }
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainPoints = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.14 }));
scene.add(rainPoints);

// Ekranda Senkronize Kelime Kelime Altyazı Sistemi (Referans Videodaki Gibi Kalın Konturlu)
const subDiv = document.createElement('div');
subDiv.style.cssText = 'position:fixed;bottom:340px;left:0;width:1080px;text-align:center;font-family:Arial Black,sans-serif;font-size:68px;font-weight:900;color:#ffffff;-webkit-text-stroke:14px #000000;paint-order:stroke fill;text-shadow:0 8px 18px rgba(0,0,0,0.85);pointer-events:none;z-index:99;padding:0 60px;box-sizing:border-box;';
document.body.appendChild(subDiv);

const SUBS = [
  [0, 35, "Efsaneye göre"], [35, 85, "Antik Roma'da bir çiftçi,"], [85, 130, "tarlasına gökten düşen"], [130, 184, "dev bir ejderhayı korkuluk dikti."],
  [185, 240, "Şiddetli bir fırtınanın ardından"], [240, 295, "toprağın içinden"], [295, 344, "devasa kemikler fırlamıştı."],
  [345, 410, "Çiftçi bu ürkütücü iskeleti"], [410, 469, "tarlanın tam ortasına yerleştirdi."],
  [470, 535, "Kargalar korkudan yaklaşamıyor,"], [535, 600, "komşular ise gerçek bir canavar"], [600, 659, "avladığına inanıyordu."],
  [660, 735, "Ancak yüzyıllar sonra"], [735, 804, "bölgeye gelen arkeologlar"],
  [805, 855, "gerçeği ortaya çıkardı:"], [855, 900, "Ejderha değil,"], [900, 954, "devasa bir mamut iskeletiydi!"]
];

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

window.renderFrame = (f) => {
  const isModern = f >= 660;
  hat.visible = !isModern; digGroup.visible = isModern; villa.visible = !isModern;
  farmer.visible = !isModern; neighbor1.visible = !isModern && f >= 345; neighbor2.visible = !isModern && f >= 470;
  arch1.visible = isModern; arch2.visible = isModern; rainPoints.visible = f >= 185 && f < 345;

  const activeSub = SUBS.find((s) => f >= s[0] && f < s[1]);
  subDiv.textContent = activeSub ? activeSub[2] : '';

  if (f < 185) { scene.background = new THREE.Color(0xf97316); scene.fog.color.setHex(0xfdba74); sun.color.setHex(0xffedd5); sun.intensity = 2.4; }
  else if (f < 345) { const l = (f % 22 < 3); scene.background = new THREE.Color(l ? 0xe0f2fe : 0x0f172a); scene.fog.color.setHex(l ? 0xbae6fd : 0x1e293b); sun.color.setHex(l ? 0xffffff : 0x60a5fa); sun.intensity = l ? 4.0 : 1.1; }
  else if (f < 660) { scene.background = new THREE.Color(0x38bdf8); scene.fog.color.setHex(0xbae6fd); sun.color.setHex(0xfffbeb); sun.intensity = 2.3; }
  else if (f < 668) { scene.background = new THREE.Color(0xffffff); scene.fog.color.setHex(0xffffff); sun.intensity = 4.5; }
  else { scene.background = new THREE.Color(0x7dd3fc); scene.fog.color.setHex(0xe0f2fe); sun.color.setHex(0xfef9c3); sun.intensity = 2.4; }

  skeleton.position.y = (f >= 185 && f < 345) ? -2.6 + smooth((f - 185) / 159) * 2.6 : 0;

  crows.forEach((c, idx) => {
    c.visible = !isModern;
    const flap = Math.sin(f * 0.45 + c.userData.phase) * 0.65;
    c.userData.wL.rotation.z = flap; c.userData.wR.rotation.z = -flap;
    if (f >= 470 && f < 660) { const flee = (f - 470) / 190; c.position.set(-2 + idx * 1.2 + flee * 14, 6.2 + idx * 0.4 + flee * 7, -1 - flee * 12); }
    else { const ang = f * 0.03 + idx * 1.05; c.position.set(Math.cos(ang) * 4.5, 6.8 + Math.sin(f * 0.08 + idx) * 0.5, Math.sin(ang) * 4.5); }
  });

  if (rainPoints.visible) {
    const arr = rainPoints.geometry.attributes.position.array;
    for (let i = 0; i < rainCount; i++) { arr[i*3+1] -= 0.45; if (arr[i*3+1] < 0) arr[i*3+1] = 20; }
    rainPoints.geometry.attributes.position.needsUpdate = true;
  }

  const bob = Math.abs(Math.sin(f * 0.16)) * 0.12;
  const blink = (f % 75) < 3;
  farmer.position.set(-2.3, 1.85 + bob, 2.5);
  farmer.position.set(-2.3, 1.65 + bob, 2.5);
  farmer.position.set(-2.3, 1.65 + bob, 2.5);
  farmer.userData.update(f >= 185 && f < 345 ? 'shock' : 'smug', 'point', 'hang', 0.35, blink ? 1 : 0, (f % 30) / 30);

  neighbor1.position.set(2.5, 1.65 + bob * 0.9, 3.1);
  neighbor1.userData.update(f >= 470 ? 'shock' : 'neutral', f >= 470 ? 'raise' : 'hang', 'hang', -0.4, blink ? 1 : 0, 0);

  neighbor2.position.set(3.7, 1.65 + bob * 1.1, 3.8);
  neighbor2.userData.update('shock', 'raise', 'raise', -0.45, 0, 0);

  arch1.position.set(2.1, 1.65 + bob * 0.5, 2.3);
  arch1.userData.update(f >= 805 ? 'shock' : 'neutral', f >= 805 ? 'point' : 'hang', 'hang', -0.35, blink ? 1 : 0, 0);

  arch2.position.set(-2.4, 1.65 + bob * 0.5, 2.7);
  arch2.userData.update(f >= 805 ? 'shock' : 'neutral', 'hang', 'point', 0.35, 0, 0);

  if (f < 185) { const t = smooth(f / 184); camera.position.set(0.5 - t * 0.9, 3.6 + t * 1.0, 7.6 + t * 5.2); camera.lookAt(0, 3.7, 0); }
  else if (f < 345) { const t = smooth((f - 185) / 159); camera.position.set(-4.0 + t * 1.5, 2.5 + t * 0.4, 8.8 - t * 1.0); camera.lookAt(0, 2.4, 0); }
  else if (f < 470) { const t = smooth((f - 345) / 124); camera.position.set(3.6 - t * 2.0, 3.3, 9.4); camera.lookAt(0, 3.4, 0); }
  else if (f < 660) { const t = smooth((f - 470) / 189); camera.position.set(-3.4 + t * 6.8, 3.8, 11.8); camera.lookAt(0, 3.4, 0); }
  else if (f < 805) { const t = smooth((f - 660) / 144); camera.position.set(3.6 - t * 1.4, 2.8 + t * 0.4, 7.6 - t * 0.8); camera.lookAt(0.2, 3.4, 0); }
  else { const t = smooth((f - 805) / 148); camera.position.set(1.5 - t * 1.5, 4.8 + t * 0.7, 6.2 - t * 1.6); camera.lookAt(0, 5.1, 0.8); }
  renderer.render(scene, camera);
};
window.ready = true;
