import * as THREE from 'three';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(1080, 1920, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xfdba74, 0.018);
const camera = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 250);

function addInkOutline(mesh, thickness = 1.045) {
  const outlineMat = new THREE.MeshBasicMaterial({ color: 0x18181b, side: THREE.BackSide });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.scale.setScalar(thickness);
  mesh.add(outline);
  return mesh;
}

function makePaintedTexture(baseHex, accentHex, grain = 40) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = accentHex;
  for (let i = 0; i < 650; i++) {
    ctx.globalAlpha = 0.08 + Math.random() * 0.14;
    ctx.beginPath();
    ctx.ellipse(Math.random() * 512, Math.random() * 512, 6 + Math.random() * grain, 2 + Math.random() * 8, Math.random() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

const sun = new THREE.DirectionalLight(0xffedd5, 2.4);
sun.position.set(16, 26, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const d = 22;
sun.shadow.camera.left = -d; sun.shadow.camera.right = d;
sun.shadow.camera.top = d; sun.shadow.camera.bottom = -d;
scene.add(sun);
scene.add(new THREE.AmbientLight(0xfed7aa, 0.85));

const grassTex = makePaintedTexture('#65a30d', '#3f6212', 35);
grassTex.repeat.set(8, 8);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshToonMaterial({ map: grassTex }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const hillMat = new THREE.MeshToonMaterial({ color: 0x4d7c0f });
for (let i = 0; i < 7; i++) {
  const hill = new THREE.Mesh(new THREE.SphereGeometry(14 + (i % 3) * 5, 24, 16), hillMat);
  hill.position.set(-45 + i * 15, -6, -38 - (i % 2) * 10);
  hill.scale.set(1.6, 0.65, 1.0);
  scene.add(hill);
}

const soilTex = makePaintedTexture('#78350f', '#451a03', 28);
const field = addInkOutline(new THREE.Mesh(new THREE.BoxGeometry(13, 0.25, 20), new THREE.MeshToonMaterial({ map: soilTex })), 1.008);
field.position.set(0, 0.12, 0);
field.receiveShadow = true;
scene.add(field);

for (let x = -5; x <= 5; x += 2) {
  const furrow = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 19, 8), new THREE.MeshToonMaterial({ color: 0x5c280b }));
  furrow.rotation.x = Math.PI / 2;
  furrow.position.set(x, 0.25, 0);
  furrow.receiveShadow = true;
  scene.add(furrow);
}

function makeCypress(x, z, h = 6.5) {
  const g = new THREE.Group();
  const trunk = addInkOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.6, 8), new THREE.MeshToonMaterial({ color: 0x5c280b })));
  trunk.position.y = 0.8;
  const leaves = addInkOutline(new THREE.Mesh(new THREE.ConeGeometry(1.15, h, 12), new THREE.MeshToonMaterial({ color: 0x166534 })), 1.035);
  leaves.position.y = 1.6 + h * 0.45;
  leaves.castShadow = true;
  g.add(trunk, leaves);
  g.position.set(x, 0, z);
  scene.add(g);
}
makeCypress(-8.5, -6, 7.2);
makeCypress(8.8, -5, 6.4);
makeCypress(-11, 4, 5.8);

const skeleton = new THREE.Group();
const boneMat = new THREE.MeshToonMaterial({ color: 0xf8fafc });

const spine = addInkOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 5.5, 10), boneMat), 1.05);
spine.position.y = 2.75; spine.castShadow = true;
skeleton.add(spine);

for (let i = 0; i < 5; i++) {
  const rib = addInkOutline(new THREE.Mesh(new THREE.TorusGeometry(1.25 - i * 0.14, 0.13, 8, 18, Math.PI * 1.15), boneMat), 1.06);
  rib.position.set(0, 1.9 + i * 0.62, 0.15);
  rib.rotation.x = Math.PI / 2; rib.rotation.z = -0.2; rib.castShadow = true;
  skeleton.add(rib);
}

const skull = addInkOutline(new THREE.Mesh(new THREE.DodecahedronGeometry(0.95, 1), boneMat), 1.05);
skull.position.set(0, 5.4, 0.25); skull.scale.set(0.95, 1.15, 1.25); skull.castShadow = true;
skeleton.add(skull);

const tuskCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.45, -0.75, 0.9),
  new THREE.Vector3(0.25, -0.25, 2.0), new THREE.Vector3(-0.15, 0.65, 2.5)
]);
const tuskGeo = new THREE.TubeGeometry(tuskCurve, 20, 0.14, 10, false);
const tuskL = addInkOutline(new THREE.Mesh(tuskGeo, boneMat), 1.07);
tuskL.position.set(-0.42, 5.0, 0.65);
const tuskR = tuskL.clone(); tuskR.position.x = 0.42; tuskR.scale.x = -1;
skeleton.add(tuskL, tuskR);

const hat = new THREE.Group();
const brim = addInkOutline(new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.65, 0.12, 20), new THREE.MeshToonMaterial({ color: 0xfacc15 })), 1.04);
const crown = addInkOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.95, 16), new THREE.MeshToonMaterial({ color: 0xeab308 })), 1.05);
crown.position.y = 0.5;
const ribbon = new THREE.Mesh(new THREE.CylinderGeometry(0.87, 0.87, 0.16, 16), new THREE.MeshToonMaterial({ color: 0xdc2626 }));
ribbon.position.y = 0.14;
hat.add(brim, crown, ribbon);
hat.position.set(0, 6.25, 0.25); hat.rotation.z = 0.16;
skeleton.add(hat);
scene.add(skeleton);

const digGroup = new THREE.Group();
const tapeMat = new THREE.MeshToonMaterial({ color: 0xfacc15 });
for (let i = 0; i < 4; i++) {
  const stake = addInkOutline(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8), new THREE.MeshToonMaterial({ color: 0xea580c })));
  stake.position.set(i < 2 ? -3.2 : 3.2, 0.7, i % 2 === 0 ? -3.2 : 3.2);
  digGroup.add(stake);
}
const tapeF = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.12, 0.04), tapeMat); tapeF.position.set(0, 1.15, 3.2);
const tapeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.12, 6.4), tapeMat); tapeL.position.set(-3.2, 1.15, 0);
const tapeR = tapeL.clone(); tapeR.position.x = 3.2;
digGroup.add(tapeF, tapeL, tapeR);
scene.add(digGroup);

function createToonActor(tunicColor, hairColor, isModern = false) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
  const ctx = c.getContext('2d'); const tex = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 3.3), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }));
  mesh.userData.draw = (expr = 'idle', armAngle = 0) => {
    ctx.clearRect(0, 0, 512, 1024); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#18181b'; ctx.lineWidth = 14;
    ctx.fillStyle = isModern ? '#1e3a8a' : '#d97706';
    ctx.beginPath(); ctx.roundRect(195, 740, 46, 210, 20); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(271, 740, 46, 210, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = tunicColor;
    ctx.beginPath(); ctx.roundRect(156, 390, 200, 380, 65); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isModern ? '#94a3b8' : '#78350f';
    ctx.fillRect(162, 600, 188, 32); ctx.strokeRect(162, 600, 188, 32);
    ctx.save(); ctx.translate(156, 440); ctx.rotate(armAngle); ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.roundRect(-36, 0, 44, 210, 22); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(356, 440); ctx.rotate(-armAngle); ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.roundRect(-8, 0, 44, 210, 22); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath(); ctx.roundRect(166, 130, 180, 240, 88); ctx.fill(); ctx.stroke();
    if (isModern) {
      ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(256, 165, 102, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillRect(140, 158, 232, 22); ctx.strokeRect(140, 158, 232, 22);
    } else {
      ctx.fillStyle = hairColor; ctx.beginPath(); ctx.arc(256, 160, 95, Math.PI * 0.95, Math.PI * 0.05); ctx.fill(); ctx.stroke();
    }
    if (expr === 'shock' || expr === 'fear') {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(224, 245, 22, 0, Math.PI * 2); ctx.arc(294, 245, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#18181b'; ctx.beginPath(); ctx.arc(224, 245, 8, 0, Math.PI * 2); ctx.arc(294, 245, 8, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(259, 315, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.fillStyle = '#18181b'; ctx.beginPath(); ctx.arc(226, 245, 13, 0, Math.PI * 2); ctx.arc(296, 245, 13, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(260, 300, 26, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    }
    tex.needsUpdate = true;
  };
  mesh.userData.draw('idle', 0); scene.add(mesh); return mesh;
}

const farmer = createToonActor('#dc2626', '#451a03', false);
const neighbor1 = createToonActor('#2563eb', '#1e293b', false);
const neighbor2 = createToonActor('#059669', '#78350f', false);
const arch1 = createToonActor('#f8fafc', '#1e293b', true);
const arch2 = createToonActor('#e2e8f0', '#78350f', true);

const crows = [];
const crowMat = new THREE.MeshBasicMaterial({ color: 0x09090b, side: THREE.DoubleSide });
for (let i = 0; i < 6; i++) {
  const crow = new THREE.Group();
  const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.18), crowMat); wL.position.x = -0.22;
  const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.18), crowMat); wR.position.x = 0.22;
  crow.add(wL, wR); crow.userData = { wL, wR, phase: i * 1.1 }; scene.add(crow); crows.push(crow);
}

const rainGeo = new THREE.BufferGeometry();
const rainCount = 400; const rainPos = new Float32Array(rainCount * 3);
for (let i = 0; i < rainCount; i++) { rainPos[i*3]=(Math.random()-0.5)*28; rainPos[i*3+1]=Math.random()*18; rainPos[i*3+2]=(Math.random()-0.5)*28; }
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rainPoints = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.14 }));
scene.add(rainPoints);

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };

window.renderFrame = (f) => {
  const isModern = f >= 660;
  hat.visible = !isModern; digGroup.visible = isModern;
  farmer.visible = !isModern; neighbor1.visible = !isModern && f >= 345; neighbor2.visible = !isModern && f >= 470;
  arch1.visible = isModern; arch2.visible = isModern; rainPoints.visible = f >= 185 && f < 345;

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
    for (let i = 0; i < rainCount; i++) { arr[i*3+1] -= 0.45; if (arr[i*3+1] < 0) arr[i*3+1] = 18; }
    rainPoints.geometry.attributes.position.needsUpdate = true;
  }

  const bob = Math.abs(Math.sin(f * 0.16)) * 0.14;
  farmer.position.set(-2.3, 1.65 + bob, 2.5); farmer.userData.draw(f >= 185 && f < 345 ? 'shock' : 'idle', Math.sin(f * 0.15) * 0.35);
  neighbor1.position.set(2.5, 1.65 + bob * 0.9, 3.1); neighbor1.userData.draw(f >= 470 ? 'fear' : 'idle', f >= 470 ? 0.5 : 0.1);
  neighbor2.position.set(3.7, 1.65 + bob * 1.1, 3.8); neighbor2.userData.draw('fear', 0.6);
  arch1.position.set(2.1, 1.65 + bob * 0.5, 2.3); arch1.userData.draw(f >= 805 ? 'shock' : 'idle', f >= 805 ? 0.45 : 0.15);
  arch2.position.set(-2.4, 1.65 + bob * 0.5, 2.7); arch2.userData.draw(f >= 805 ? 'shock' : 'idle', 0.2);

  if (f < 185) { const t = smooth(f / 184); camera.position.set(0.5 - t * 0.9, 3.6 + t * 1.0, 7.6 + t * 5.2); camera.lookAt(0, 3.7, 0); }
  else if (f < 345) { const t = smooth((f - 185) / 159); camera.position.set(-4.0 + t * 1.5, 2.5 + t * 0.4, 8.8 - t * 1.0); camera.lookAt(0, 2.4, 0); }
  else if (f < 470) { const t = smooth((f - 345) / 124); camera.position.set(3.6 - t * 2.0, 3.3, 9.4); camera.lookAt(0, 3.4, 0); }
  else if (f < 660) { const t = smooth((f - 470) / 189); camera.position.set(-3.4 + t * 6.8, 3.8, 11.8); camera.lookAt(0, 3.4, 0); }
  else if (f < 805) { const t = smooth((f - 660) / 144); camera.position.set(3.6 - t * 1.4, 2.8 + t * 0.4, 7.6 - t * 0.8); camera.lookAt(0.2, 3.4, 0); }
  else { const t = smooth((f - 805) / 148); camera.position.set(1.5 - t * 1.5, 4.8 + t * 0.7, 6.2 - t * 1.6); camera.lookAt(0, 5.1, 0.8); }
  renderer.render(scene, camera);
};
window.ready = true;
