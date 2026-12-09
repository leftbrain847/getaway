// Getaway: the browser game. three.js renders the pure sim in sim.js.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import {
  CFG, makeCity, makeCar, stepCar, collideWalls, collideCars, dropSpikes, onSpikes, judge, chaseTarget, fleeNode, steerTo,
  speedOf, forwardOf, forwardSpeed, aheadOf, rng, sight,
} from './sim.js';
import { MARKER, markerPose } from './marker.js';
import { TOUCH, stickSteer, knobAt, padArm, stickPedal, DRIVE_SLIDERS, clampSlider, roadAssist, smoothSteer } from './controls.js';
import { makeTraffic, trafficStep, makeRoadblock, stepHeli } from './sim.js';
import { buildFrontage, FRONTAGE } from './frontage.js';

const LOOK = {
  exposure: 1.05,
  bloom: { strength: 0.85, radius: 0.55, threshold: 0.72 },
  fog: 0x05070d, fogDensity: 0.0065,
  sky: 0x04060b,
  neon: [0xff2d75, 0x29e6ff, 0xffb02e, 0x9d5cff, 0x2dff9a],
  copFlashHz: 5,
  camera: { back: 9.5, up: 3.6, lag: 4.5, fov: 68, fovFast: 84 },
  rain: 2400,
  pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
};
// phones: fewer pixels, smaller shadows, less rain (the priority platform)
const PHONE = matchMedia('(pointer: coarse)').matches;
if (PHONE) Object.assign(LOOK, { pixelRatio: Math.min(window.devicePixelRatio || 1, 1.5), rain: 1100, shadowMap: 1024 });
const STEP = 1 / 120;

// ---------- renderer ----------
const canvas = document.getElementById('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(LOOK.pixelRatio);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = LOOK.exposure;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(LOOK.sky);
scene.fog = new THREE.FogExp2(LOOK.fog, LOOK.fogDensity);
const camera = new THREE.PerspectiveCamera(LOOK.camera.fov, 1, 0.1, 900);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), LOOK.bloom.strength, LOOK.bloom.radius, LOOK.bloom.threshold);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------- reflections: a night-city environment map (neon strips on black) ----------
function nightEnv() {
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x020308);
  const r = rng(3);
  for (let i = 0; i < 70; i++) {
    const c = new THREE.Color(LOOK.neon[i % LOOK.neon.length]).multiplyScalar(2 + r() * 4);
    const m = new THREE.Mesh(new THREE.BoxGeometry(1 + r() * 6, 0.3 + r() * 2, 0.2), new THREE.MeshBasicMaterial({ color: c }));
    const a = r() * Math.PI * 2, d = 18 + r() * 10;
    m.position.set(Math.cos(a) * d, -2 + r() * 14, Math.sin(a) * d); m.lookAt(0, m.position.y, 0); env.add(m);
  }
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x1a2240).multiplyScalar(1.4) }));
  sky.position.y = 30; sky.rotation.x = Math.PI / 2; env.add(sky);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(env, 0.02).texture; pm.dispose();
  return tex;
}
scene.environment = nightEnv();

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0x3a4a80, 0x0a0a12, 0.55));
const moon = new THREE.DirectionalLight(0x9fb4ff, 0.9);
moon.castShadow = true;
moon.shadow.mapSize.set(LOOK.shadowMap || 2048, LOOK.shadowMap || 2048);
Object.assign(moon.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 400 });
moon.shadow.bias = -0.0005;
scene.add(moon, moon.target);

// ---------- textures ----------
function windowTexture(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = '#07080c'; g.fillRect(0, 0, 256, 512);
  for (let y = 8; y < 512; y += 16) for (let x = 6; x < 256; x += 14) {
    const lit = r();
    if (lit < 0.42) continue;
    const warm = r() < 0.7;
    const l = 30 + r() * 45;
    g.fillStyle = lit > 0.93 ? `hsl(${warm ? 40 : 200},80%,${l + 20}%)` : lit > 0.6 ? `hsl(${warm ? 35 : 210},60%,${l * 0.55}%)` : '#0d1018';
    g.fillRect(x, y, 9, 10);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8; return t;
}
function asphaltTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'); const r = rng(11);
  g.fillStyle = '#1b1d22'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) { const v = 18 + r() * 30; g.fillStyle = `rgb(${v},${v},${v + 4})`; g.fillRect(r() * 512, r() * 512, 2, 2); }
  for (let i = 0; i < 30; i++) { g.fillStyle = 'rgba(5,6,9,0.35)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 60, 8 + r() * 30, r() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function puddleRoughness() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const r = rng(5);
  g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,40,40,${0.3 + r() * 0.4})`; g.beginPath(); g.ellipse(r() * 256, r() * 256, 10 + r() * 40, 5 + r() * 20, r() * 3, 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---------- city ----------
const city = makeCity();
function buildCity() {
  const group = new THREE.Group();
  const asphalt = asphaltTexture(), rough = puddleRoughness();
  asphalt.repeat.set(city.size / 14, city.size / 14); rough.repeat.set(city.size / 22, city.size / 22);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(city.size, city.size), new THREE.MeshStandardMaterial({ map: asphalt, roughnessMap: rough, roughness: 1, metalness: 0.2, envMapIntensity: 1.1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; group.add(ground);
  // lane markings
  const dash = new THREE.MeshStandardMaterial({ color: 0xd9c25a, emissive: 0x3a300a, roughness: 0.5 });
  const dashGeo = new THREE.PlaneGeometry(0.25, 3); dashGeo.rotateX(-Math.PI / 2);
  const dashes = [];
  for (const r of city.roads) for (let s = -city.half + 4; s < city.half; s += 7) {
    if (city.roads.some((q) => Math.abs(q - s) < CFG.city.road / 2 + 1)) continue;
    dashes.push([r, s, 0], [s, r, Math.PI / 2]);
  }
  const dm = new THREE.InstancedMesh(dashGeo, dash, dashes.length);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  dashes.forEach(([x, z, a], i) => dm.setMatrixAt(i, m4.compose(new THREE.Vector3(x, 0.02, z), q.setFromAxisAngle(up, a), one)));
  group.add(dm);
  // sidewalks + buildings
  const walk = new THREE.MeshStandardMaterial({ color: 0x4a4c52, roughness: 0.55, metalness: 0.15, envMapIntensity: 0.8 });
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x8a8c90, roughness: 0.45, metalness: 0.1 });
  const mats = [0, 1, 2, 3].map((i) => {
    const t = windowTexture(20 + i);
    return new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 1.3, roughness: 0.35, metalness: 0.55, envMapIntensity: 0.9 });
  });
  const park = new THREE.MeshStandardMaterial({ color: 0x0c1a10, roughness: 0.95 });
  const neonMats = LOOK.neon.map((c) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(3.2) }));
  const r = rng(42);
  for (const b of city.buildings) {
    const w = b.maxX - b.minX, d = b.maxZ - b.minZ, cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
    // raised sidewalk with a stone curb around it (the curb's face is what the headlights catch)
    const side = new THREE.Mesh(new THREE.BoxGeometry(w + 2.6, 0.22, d + 2.6), b.park ? park : walk);
    side.position.set(cx, 0.11, cz); side.receiveShadow = true; group.add(side);
    const curbGeo = new THREE.BoxGeometry(w + 3, 0.2, d + 3);
    const curb = new THREE.Mesh(curbGeo, curbMat); curb.position.set(cx, 0.1, cz); curb.receiveShadow = true; group.add(curb);
    if (b.park) {
      for (let i = 0; i < 6; i++) {
        const tree = new THREE.Mesh(new THREE.ConeGeometry(2 + r() * 1.5, 7 + r() * 4, 7), new THREE.MeshStandardMaterial({ color: 0x0e2a16, roughness: 0.9 }));
        tree.position.set(b.minX + 6 + r() * (w - 12), 4.5, b.minZ + 6 + r() * (d - 12)); tree.castShadow = true; group.add(tree);
      }
      continue;
    }
    // the street faces are 3D_engine buildings (frontage.js); a tower rises from the block's middle behind them
    const inset = FRONTAGE.depth + 1;
    b.h = Math.max(b.h, 34);
    const geo = new THREE.BoxGeometry(w - 2 * inset, b.h, d - 2 * inset);
    const uv = geo.attributes.uv;
    const faceScale = [[d - 2 * inset, b.h], [d - 2 * inset, b.h], [0, 0], [0, 0], [w - 2 * inset, b.h], [w - 2 * inset, b.h]];
    for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
      const i = f * 4 + k, [su, sv] = faceScale[f];
      uv.setXY(i, uv.getX(i) * su / 12, uv.getY(i) * sv / 24);
    }
    const mesh = new THREE.Mesh(geo, mats[Math.floor(b.hue * mats.length)]);
    mesh.position.set(cx, b.h / 2, cz); mesh.rotation.y = b.yaw || 0; mesh.castShadow = mesh.receiveShadow = true; group.add(mesh);
    // neon signs on the street faces, and a rooftop beacon on tall ones
    if (r() < 0.55) {
      const sw = 3 + r() * 6, sh = 0.6 + r() * 1.6;
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), neonMats[Math.floor(r() * neonMats.length)]);
      const side = Math.floor(r() * 4), y = 30 + r() * Math.max(1, b.h - 34);
      if (side === 0) { sign.position.set(cx, y, b.maxZ - inset + 0.05); }
      else if (side === 1) { sign.position.set(cx, y, b.minZ + inset - 0.05); sign.rotation.y = Math.PI; }
      else if (side === 2) { sign.position.set(b.maxX - inset + 0.05, y, cz); sign.rotation.y = Math.PI / 2; }
      else { sign.position.set(b.minX + inset - 0.05, y, cz); sign.rotation.y = -Math.PI / 2; }
      group.add(sign);
    }
    if (b.h > 60) {
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2020).multiplyScalar(4) }));
      beacon.position.set(cx, b.h + 1, cz); group.add(beacon);
    }
  }
  // street lamps: instanced poles and glowing heads; a few real lights are placed near the player each frame
  const lampSpots = [];
  for (const rx of city.roads) for (const rz of city.roads) {
    const o = CFG.city.road / 2 + 0.8;
    lampSpots.push([rx + o, rz + o], [rx - o, rz - o]);
  }
  const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 8, 6), new THREE.MeshStandardMaterial({ color: 0x22252c, metalness: 0.8, roughness: 0.4 }), lampSpots.length);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.45, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffc887).multiplyScalar(5) }), lampSpots.length);
  lampSpots.forEach(([x, z], i) => {
    pole.setMatrixAt(i, m4.makeTranslation(x, 4, z));
    head.setMatrixAt(i, m4.makeTranslation(x, 8.1, z));
  });
  group.add(pole, head);
  return { group, lampSpots };
}
const built = buildCity();
scene.add(built.group);
const frontage = buildFrontage(city.buildings, rng(77));
scene.add(frontage.group);
frontage.update(0, 0);
const lampLights = Array.from({ length: 6 }, () => { const l = new THREE.PointLight(0xffc887, 60, 34, 1.6); scene.add(l); return l; });

// ---------- cars ----------
// car bodies: a side profile extruded across the car with a rounded bevel, then a glass greenhouse and a roof
const CAR_SHAPES = {
  // [z, y] around the side, front at +z (metres)
  coupe: { body: [[-2.25, 0.32], [2.2, 0.32], [2.28, 0.5], [2.15, 0.78], [1.0, 0.95], [-1.6, 0.98], [-2.25, 0.92]], width: 1.94,
    glass: [[-1.45, 0.95], [0.95, 0.95], [0.1, 1.33], [-0.9, 1.33], [-1.7, 1.0]], gw: 1.62 },
  sedan: { body: [[-2.4, 0.34], [2.3, 0.34], [2.38, 0.52], [2.25, 0.84], [1.15, 0.98], [-1.85, 1.0], [-2.4, 0.95]], width: 1.98,
    glass: [[-1.6, 0.98], [1.05, 0.98], [0.35, 1.45], [-1.15, 1.45], [-1.9, 1.02]], gw: 1.7 },
  hatch: { body: [[-1.95, 0.34], [1.95, 0.34], [2.02, 0.52], [1.9, 0.8], [0.95, 0.96], [-1.85, 0.98], [-1.98, 0.9]], width: 1.82,
    glass: [[-1.85, 0.96], [0.9, 0.96], [0.2, 1.48], [-1.75, 1.46], [-1.9, 1.0]], gw: 1.6 },
};
function profileGeo(pts, width, bevel) {
  const sh = new THREE.Shape(pts.map(([z, y]) => new THREE.Vector2(z, y)));
  const g = new THREE.ExtrudeGeometry(sh, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 1 });
  g.rotateY(-Math.PI / 2); g.translate(width / 2 - bevel, 0, 0); g.computeVertexNormals();
  return g;
}
const carGeos = {};
for (const [k, c] of Object.entries(CAR_SHAPES)) carGeos[k] = { body: profileGeo(c.body, c.width, 0.12), glass: profileGeo(c.glass, c.gw, 0.08) };
const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 20); wheelGeo.rotateZ(Math.PI / 2);
const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.8 });
const rimMat = new THREE.MeshStandardMaterial({ color: 0xb0b4bc, metalness: 1, roughness: 0.25 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x05070b, metalness: 0.3, roughness: 0.04, clearcoat: 1, envMapIntensity: 2.2 });
const headMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xeaf2ff).multiplyScalar(6) });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.6 });

function carMesh(role, paint) {
  const g = new THREE.Group();
  const kind = role === 'racer' ? 'coupe' : role === 'cop' ? 'sedan' : (Math.random() < 0.5 ? 'hatch' : 'sedan');
  const shape = CAR_SHAPES[kind], geos = carGeos[kind];
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: paint, metalness: role === 'civ' ? 0.4 : 0.7, roughness: role === 'civ' ? 0.4 : 0.26, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.6 });
  const body = new THREE.Mesh(geos.body, bodyMat); body.castShadow = true; g.add(body);
  const glass = new THREE.Mesh(geos.glass, glassMat); glass.castShadow = true; g.add(glass);
  const nose = shape.body[2][0], tailZ = shape.body[0][0];
  // grille / diffuser
  const grille = new THREE.Mesh(new THREE.BoxGeometry(shape.width * 0.6, 0.14, 0.06), darkMat); grille.position.set(0, 0.46, nose + 0.13); g.add(grille);
  if (role === 'cop') {
    // two-tone: white doors over the black car
    const doors = new THREE.Mesh(new THREE.BoxGeometry(shape.width + 0.04, 0.34, 2.1), new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, metalness: 0.3, roughness: 0.3, clearcoat: 1 }));
    doors.position.set(0, 0.68, -0.15); g.add(doors);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 0.12), darkMat); bar.position.set(0, 0.5, nose + 0.15); g.add(bar);
  } else if (role === 'racer') {
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.4), bodyMat); spoiler.position.set(0, 1.18, tailZ + 0.25); g.add(spoiler);
    for (const x of [-0.7, 0.7]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.1), darkMat); post.position.set(x, 1.05, tailZ + 0.25); g.add(post); }
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.01, 1.1), new THREE.MeshStandardMaterial({ color: 0xf0f0f0, roughness: 0.3 }));
    stripe.position.set(0, 0.965, 1.55); stripe.rotation.x = 0.12; g.add(stripe);
  }
  const wz = Math.min(1.45, nose - 0.75);
  const wheels = [];
  for (const [x, z] of [[-0.86, wz], [0.86, wz], [-0.86, -wz], [0.86, -wz]]) {
    const w = new THREE.Group(); w.position.set(x, 0.36, z);
    w.add(new THREE.Mesh(wheelGeo, wheelMat));
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.29, 12).rotateZ(Math.PI / 2), rimMat); w.add(rim);
    g.add(w); wheels.push(w);
  }
  for (const x of [-0.62, 0.62]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.05), headMat); h.position.set(x, 0.7, nose + 0.06); h.rotation.x = -0.5; g.add(h); }
  // the rear: what you look at all chase long. Light clusters at the corners joined by a thin bar, reverse lamps,
  // a lit plate, a dark diffuser with exhausts, and a bumper line
  const tailMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff1020).multiplyScalar(2) });
  const tz = tailZ - 0.14, hw = shape.width / 2; // the bevel puts the surface 0.12 m past the profile
  const tailY = shape.body[shape.body.length - 1][1] - 0.14;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(shape.width * 0.62, 0.035, 0.04), tailMat); bar.position.set(0, tailY + 0.02, tz); g.add(bar);
  for (const sx of [-1, 1]) {
    const cl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.13, 0.06), tailMat); cl.position.set(sx * (hw - 0.3), tailY, tz); g.add(cl);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.16, 0.03), new THREE.MeshPhysicalMaterial({ color: 0x300406, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55 }));
    lens.position.set(sx * (hw - 0.3), tailY, tz - 0.035); g.add(lens);
    const rev = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.04), new THREE.MeshBasicMaterial({ color: 0x9aa0a8 })); rev.position.set(sx * (hw - 0.62), tailY - 0.03, tz); g.add(rev);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.12, 0.1), bodyMat); mirror.position.set(sx * (hw + 0.08), 1.02, shape.glass[1][0] - 0.2); g.add(mirror);
  }
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.13, 0.03), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xdfe4ea).multiplyScalar(1.3) }));
  plate.position.set(0, tailY - 0.2, tz - 0.01); g.add(plate);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(shape.width * 0.96, 0.05, 0.06), darkMat); bumper.position.set(0, tailY - 0.31, tz); g.add(bumper);
  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(shape.width * 0.8, 0.12, 0.3), darkMat); diffuser.position.set(0, 0.36, tailZ + 0.12); g.add(diffuser);
  if (role !== 'civ') for (const sx of [-1, 1]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.14, 12).rotateX(Math.PI / 2), rimMat); pipe.position.set(sx * (role === 'racer' ? 0.32 : 0.55), 0.36, tz - 0.02); g.add(pipe);
  }
  // dark wheel wells so the tyres read from behind
  for (const z of [wz, -wz]) { const well = new THREE.Mesh(new THREE.BoxGeometry(shape.width - 0.05, 0.3, 0.9), darkMat); well.position.set(0, 0.46, z); g.add(well); }
  const parts = { group: g, wheels, tailMat, spin: 0 };
  if (role === 'cop') {
    const red = new THREE.MeshBasicMaterial({ color: 0xff0000 }), blue = new THREE.MeshBasicMaterial({ color: 0x0040ff });
    const top = shape.glass[2][1] + 0.08;
    const rl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.28), red); rl.position.set(-0.33, top, -0.4);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.28), blue); bl.position.set(0.33, top, -0.4);
    const light = new THREE.PointLight(0xff0000, 30, 22, 1.5); light.position.set(0, 2.2, 0);
    g.add(rl, bl, light);
    Object.assign(parts, { red, blue, light });
  } else if (role === 'racer') {
    const spot = new THREE.SpotLight(0xeaf2ff, 260, 70, 0.5, 0.45, 1.4);
    spot.position.set(0, 0.9, 2.2); spot.target.position.set(0, 0, 18);
    g.add(spot, spot.target); parts.spot = spot;
  }
  scene.add(g);
  return parts;
}

// ---------- effects: sparks, rain, spike strips ----------
const SPARKS = 400;
const sparkGeo = new THREE.BufferGeometry();
sparkGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
const sparkVel = new Float32Array(SPARKS * 3), sparkLife = new Float32Array(SPARKS);
const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: new THREE.Color(0xffb040).multiplyScalar(4), size: 0.18, transparent: true }));
scene.add(sparks);
let sparkNext = 0;
function burst(x, z, n, power) {
  const p = sparkGeo.attributes.position.array;
  for (let k = 0; k < n; k++) {
    const i = sparkNext++ % SPARKS;
    p[i * 3] = x; p[i * 3 + 1] = 0.5; p[i * 3 + 2] = z;
    sparkVel[i * 3] = (Math.random() - 0.5) * power; sparkVel[i * 3 + 1] = Math.random() * power * 0.6; sparkVel[i * 3 + 2] = (Math.random() - 0.5) * power;
    sparkLife[i] = 0.4 + Math.random() * 0.5;
  }
}
function stepSparks(dt) {
  const p = sparkGeo.attributes.position.array;
  for (let i = 0; i < SPARKS; i++) {
    if (sparkLife[i] <= 0) { p[i * 3 + 1] = -50; continue; }
    sparkLife[i] -= dt; sparkVel[i * 3 + 1] -= 18 * dt;
    p[i * 3] += sparkVel[i * 3] * dt; p[i * 3 + 1] = Math.max(0.02, p[i * 3 + 1] + sparkVel[i * 3 + 1] * dt); p[i * 3 + 2] += sparkVel[i * 3 + 2] * dt;
  }
  sparkGeo.attributes.position.needsUpdate = true;
}
const rainGeo = new THREE.BufferGeometry();
const rainPos = new Float32Array(LOOK.rain * 6);
rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x8aa0c8, transparent: true, opacity: 0.35 }));
rain.frustumCulled = false; scene.add(rain);
for (let i = 0; i < LOOK.rain; i++) { rainPos[i * 6 + 1] = Math.random() * 40; }
function stepRain(dt, cx, cz) {
  for (let i = 0; i < LOOK.rain; i++) {
    let y = rainPos[i * 6 + 1] - 32 * dt;
    if (y < 0 || Math.abs(rainPos[i * 6] - cx) > 40 || Math.abs(rainPos[i * 6 + 2] - cz) > 40) {
      rainPos[i * 6] = cx + (Math.random() - 0.5) * 80; rainPos[i * 6 + 2] = cz + (Math.random() - 0.5) * 80; y = 10 + Math.random() * 30;
    }
    rainPos[i * 6 + 1] = y; rainPos[i * 6 + 3] = rainPos[i * 6] + 0.05; rainPos[i * 6 + 4] = y + 0.9; rainPos[i * 6 + 5] = rainPos[i * 6 + 2];
  }
  rainGeo.attributes.position.needsUpdate = true;
}
const spikeMat = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, metalness: 0.9, roughness: 0.3, emissive: 0x332200 });
function spikeMesh(s) {
  const g = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.BoxGeometry(CFG.spikes.length, 0.08, 0.5), new THREE.MeshStandardMaterial({ color: 0x15161a }));
  g.add(bar);
  for (let x = -CFG.spikes.length / 2 + 0.3; x < CFG.spikes.length / 2; x += 0.45) {
    const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.3, 5), spikeMat); c.position.set(x, 0.18, 0); g.add(c);
  }
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(CFG.spikes.length, 0.12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd040).multiplyScalar(2) }));
  glow.position.set(0, 0.05, 0.4); g.add(glow);
  g.position.set(s.x, 0.05, s.z); g.rotation.y = s.heading; scene.add(g);
  return g;
}

// ---------- the helicopter: a dark body high up and a spotlight cone on the street ----------
// the target marker: a glowing arrow and ring over the racer when you're the cop, seen through buildings
const marker = new THREE.Group();
{
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(MARKER.color).multiplyScalar(MARKER.glow), depthTest: false, transparent: true, opacity: 0.95 });
  const arrow = new THREE.Mesh(new THREE.ConeGeometry(1.1, 2.2, 4), mat); arrow.rotation.x = Math.PI; arrow.position.y = 1.1;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.16, 6, 24), mat); ring.rotation.x = Math.PI / 2; ring.position.y = 3;
  for (const m of [arrow, ring]) { m.renderOrder = 999; marker.add(m); }
  marker.visible = false; scene.add(marker);
}
const heliMesh = new THREE.Group();
{
  const hb = new THREE.Mesh(new THREE.CapsuleGeometry(1.1, 3, 4, 10).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x15171c, metalness: 0.6, roughness: 0.4 }));
  const boom = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 4.5), hb.material); boom.position.z = -3.6;
  const blink = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2020).multiplyScalar(6) })); blink.position.y = -1.1;
  const beam = new THREE.SpotLight(0xdfe8ff, 9000, 90, 0.34, 0.35, 1.2); beam.position.set(0, -1, 0);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(CFG.heli.radius, CFG.heli.height, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x9fb4ff, transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide }));
  cone.position.y = -CFG.heli.height / 2;
  heliMesh.add(hb, boom, blink, beam, beam.target, cone);
  heliMesh.userData = { beam, blink };
  heliMesh.visible = false; scene.add(heliMesh);
}

// ---------- game state ----------
const $ = (id) => document.getElementById(id);
let state = null;

function roadSpot(i, j) { return { x: city.roads[i], z: city.roads[j] }; }

function newGame(player) {
  wheel = 0;
  paused = false; $('paused').hidden = true;
  Object.assign(touch, { gas: false, brake: false, nitro: false, drift: false, steer: 0, throttle: 0, pedalBrake: 0 });
  if (state) for (const c of [state.racer, ...state.cops]) scene.remove(c.mesh.group);
  if (state) for (const s of state.spikes) scene.remove(s.mesh);
  if (state) for (const c of state.traffic) scene.remove(c.mesh.group);
  const n = city.roads.length, mid = Math.floor(n / 2);
  const a = roadSpot(mid, 1);
  const racer = makeCar({ x: a.x, z: a.z + 30, heading: 0, role: 'racer', ai: player !== 'racer' });
  racer.mesh = carMesh('racer', player === 'racer' ? 0xd0102a : 0xff7a00);
  const cops = [];
  const copCount = player === 'racer' ? 2 : 2;
  for (let k = 0; k < copCount; k++) {
    const cop = makeCar({ x: a.x + (k ? 4 : -4), z: a.z - 4 - k * 9, heading: 0, role: 'cop', ai: !(player === 'cop' && k === 0) });
    cop.mesh = carMesh('cop', 0x0c0d12); cops.push(cop);
  }
  heliMesh.visible = false;
  state = { player, racer, cops, spikes: [], bust: 0, escape: 0, lost: 0, time: 0, over: null, heat: 1, next: null, r: rng(Date.now() & 0xffff), msgT: 0 };
  state.traffic = makeTraffic(city, state.r);
  const civColors = [0x9aa3ad, 0x2b3a55, 0xe8e6df, 0x5b1d24, 0x1d4a3a, 0x6b6f75, 0xc9a24a, 0x14161a];
  state.traffic.forEach((c, k) => { c.mesh = carMesh('civ', civColors[k % civColors.length]); });
  state.me = player === 'racer' ? racer : cops[0];
  state.me.tune = { accel: settings.accel, speed: settings.speed };
  $('spikeArm').hidden = player !== 'cop';
  $('menu').hidden = true; $('end').hidden = true; $('hud').hidden = false;
  flash(player === 'racer' ? 'LOSE THE COPS' : 'BUST THE RACER', 2.5);
  camPos.set(state.me.x, 6, state.me.z - 12);
}

function flash(text, secs = 1.4) { const m = $('msg'); m.textContent = text; m.classList.add('show'); state.msgT = secs; }

// ---------- input ----------
const keys = new Set();
window.addEventListener('keydown', (e) => { keys.add(e.code); if (e.code === 'KeyE' || e.code === 'KeyQ') act(); if (e.code === 'Escape' && state && !state.over) pause(); });
window.addEventListener('keyup', (e) => keys.delete(e.code));
const touch = { left: false, right: false, gas: false, brake: false, nitro: false, drift: false, steer: 0, throttle: 0, pedalBrake: 0 };
// the football game's controls: a glass stick steers (bottom right), the d-pad does the rest (bottom left)
function bindStick(el) {
  const knob = $('knob'); let id = null, cx = 0, cy = 0;
  const move = (e) => { const k = knobAt(e.clientX - cx, e.clientY - cy); knob.style.transform = `translate(${k.x}px,${k.y}px)`; touch.steer = stickSteer(e.clientX - cx, e.clientY - cy); const p = stickPedal(e.clientX - cx, e.clientY - cy); touch.throttle = p.throttle; touch.pedalBrake = p.brake; };
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch { /* pointer already gone */ } const r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; el.classList.add('held'); move(e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  const up = (e) => { if (e.pointerId !== id) return; id = null; touch.steer = 0; touch.throttle = 0; touch.pedalBrake = 0; knob.style.transform = ''; el.classList.remove('held'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
}
function bindPad(el) {
  let id = null, arm = null;
  const set = (next) => {
    if (next === arm) return;
    if (arm) { const k = TOUCH.arms[arm]; if (k !== 'act') touch[k] = false; el.querySelector(`[data-arm="${arm}"]`).classList.remove('lit'); }
    arm = next;
    if (arm) { const k = TOUCH.arms[arm]; if (k === 'act') act(); else touch[k] = true; el.querySelector(`[data-arm="${arm}"]`).classList.add('lit'); if (navigator.vibrate) navigator.vibrate(8); }
  };
  const at = (e) => { const r = el.getBoundingClientRect(); set(padArm(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2)); };
  el.addEventListener('pointerdown', (e) => { e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch { /* pointer already gone */ } el.classList.add('held'); at(e); });
  el.addEventListener('pointermove', (e) => { if (e.pointerId === id) at(e); });
  const up = (e) => { if (e.pointerId !== id) return; id = null; set(null); el.classList.remove('held'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
}
bindStick($('stick')); bindPad($('pad'));
// settings (the gear): stick side (left by default) and inverted steering (off), remembered on this device
const SETTINGS_KEY = 'getaway.settings.v1';
const settings = { side: 'left', invert: false, autoGas: false, stickGas: false, accel: 1, speed: 1, steer: 1, assist: DRIVE_SLIDERS.assist.def, response: DRIVE_SLIDERS.response.def };
try { Object.assign(settings, JSON.parse(localStorage.getItem('getaway.stick-side.v1') === 'right' ? '{"side":"right"}' : '{}'), JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')); } catch { /* defaults */ }
function applySettings() {
  for (const key of Object.keys(DRIVE_SLIDERS)) {
    settings[key] = clampSlider(key, settings[key]);
    const inp = $('set_' + key); if (inp) { inp.value = settings[key]; $('val_' + key).textContent = '×' + settings[key].toFixed(2); }
  }
  if (state && state.me) state.me.tune = { accel: settings.accel, speed: settings.speed };
  document.body.classList.toggle('stick-right', settings.side === 'right');
  $('setSide').textContent = settings.side === 'right' ? 'Right' : 'Left';
  $('setInvert').textContent = settings.invert ? 'On' : 'Off';
  $('setInvert').classList.toggle('onBtn', settings.invert);
  settings.autoGas = settings.autoGas === true; $('setAuto').textContent = settings.autoGas ? 'On' : 'Off'; $('setAuto').classList.toggle('onBtn', settings.autoGas);
  settings.stickGas = settings.stickGas === true; $('setStickGas').textContent = settings.stickGas ? 'On' : 'Off'; $('setStickGas').classList.toggle('onBtn', settings.stickGas);
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch { /* no storage: still works this visit */ }
}
$('setSide').onclick = () => { settings.side = settings.side === 'left' ? 'right' : 'left'; applySettings(); };
$('setInvert').onclick = () => { settings.invert = !settings.invert; applySettings(); };
$('setAuto').onclick = () => { settings.autoGas = !settings.autoGas; applySettings(); };
$('setStickGas').onclick = () => { settings.stickGas = !settings.stickGas; applySettings(); };
// sliders: acceleration, top speed, steering sensitivity (built from DRIVE_SLIDERS)
for (const [key, d] of Object.entries(DRIVE_SLIDERS)) {
  const row = document.createElement('div'); row.className = 'setRow slideRow';
  const name = document.createElement('span'); name.textContent = d.label;
  const val = document.createElement('b'); val.id = 'val_' + key;
  const inp = document.createElement('input'); Object.assign(inp, { type: 'range', id: 'set_' + key, min: d.min, max: d.max, step: d.step });
  inp.oninput = () => { settings[key] = Number(inp.value); applySettings(); };
  const head = document.createElement('div'); head.className = 'slideHead'; head.append(name, val);
  row.append(head, inp); $('setDone').before(row);
}
applySettings();
let pausedBySettings = false;
for (const b of document.querySelectorAll('.gear')) b.onclick = () => {
  $('settings').hidden = false;
  if (state && !state.over && !paused) { pausedBySettings = true; pause(); $('paused').hidden = true; }
};
$('setDone').onclick = () => { $('settings').hidden = true; if (pausedBySettings) { pausedBySettings = false; pause(); } };
applySettings();
// full screen, landscape locked where the browser allows (Android Chrome; iPhone Safari: Add to Home Screen instead)
function canFull() { return !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen); }
async function goFull() {
  const el = document.documentElement;
  try {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) await (el.requestFullscreen ? el.requestFullscreen({ navigationUI: 'hide' }) : el.webkitRequestFullscreen());
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape').catch(() => {});
  } catch { /* refused: play on in the page */ }
}
function toggleFull() {
  if (document.fullscreenElement || document.webkitFullscreenElement) Promise.resolve((document.exitFullscreen || document.webkitExitFullscreen).call(document)).catch(() => {});
  else goFull();
}
for (const b of document.querySelectorAll('.fs')) { if (!canFull()) b.hidden = true; b.onclick = toggleFull; }
function act() {
  if (!state || state.over || state.player !== 'cop') return;
  const s = dropSpikes(state.me);
  if (s) { s.mesh = spikeMesh(s); state.spikes.push(s); flash('SPIKE STRIP DOWN'); }
}
let wheel = 0;
function playerInput(c) {
  const k = (...codes) => codes.some((x) => keys.has(x));
  // the chase camera looks down +z, so the screen's right is the sim's -x: a right input is a negative sim steer
  const screen = Math.max(-1, Math.min(1, (k('KeyD', 'ArrowRight') ? 1 : 0) - (k('KeyA', 'ArrowLeft') ? 1 : 0) + touch.steer));
  const want = Math.max(-1, Math.min(1, -screen * settings.steer * (settings.invert ? -1 : 1)));
  wheel = smoothSteer(wheel, want, STEP, settings.response);
  const steer = roadAssist(c.heading, wheel, forwardSpeed(c), settings.assist);
  c.input = {
    // gas is the d-pad's middle (or auto gas); pushing the stick up adds gas only with Stick gas on. Pulling back always brakes, then reverses
    // NOS is gas too: one thumb can't hold the pad's middle and ▲ at once
    throttle: k('KeyW', 'ArrowUp') || touch.gas || touch.nitro || (settings.autoGas && !touch.brake && !touch.pedalBrake && !k('KeyS', 'ArrowDown')) ? 1 : settings.stickGas ? touch.throttle : 0,
    brake: k('KeyS', 'ArrowDown') || touch.brake ? 1 : touch.pedalBrake, // held back: brakes, then reverses once stopped
    steer, handbrake: k('Space') || touch.drift, nitro: k('ShiftLeft', 'ShiftRight') || touch.nitro,
  };
}
let paused = false;
const COARSE = PHONE;
function pause() { paused = !paused; $('paused').hidden = !paused; }

// ---------- AI ----------
function stepAI(dt) {
  const { racer, cops } = state;
  for (const cop of cops) {
    if (!cop.ai || cop.parked) { if (cop.parked) cop.input = { throttle: 0, brake: 1, steer: 0, handbrake: true, nitro: false }; continue; }
    const t = chaseTarget(city, cop, racer);
    steerTo(cop, t.x, t.z, dt, { slowCorners: !sight(city, cop.x, cop.z, racer.x, racer.z) });
    // ahead of the racer and on its line: drop spikes in its path
    const ahead = aheadOf(racer, cop.x, cop.z), d = Math.hypot(cop.x - racer.x, cop.z - racer.z);
    if (ahead > 15 && d < 45 && Math.abs(Math.cos(cop.heading - racer.heading)) > 0.8 && state.r() < dt * 0.8) {
      const s = dropSpikes(cop); if (s) { s.mesh = spikeMesh(s); state.spikes.push(s); if (state.player === 'racer') flash('SPIKES AHEAD!'); }
    }
  }
  if (racer.ai) {
    if (!state.next || Math.hypot(state.next.x - racer.x, state.next.z - racer.z) < 9) state.next = fleeNode(city, racer, cops, state.r);
    steerTo(racer, state.next.x, state.next.z, dt);
  }
}

// ---------- sim step ----------
function step(dt) {
  state.time += dt;
  playerInput(state.me);
  stepAI(dt);
  for (const c of state.traffic) trafficStep(city, c, state.traffic, dt, state.r);
  const cars = [state.racer, ...state.cops, ...state.traffic];
  for (const c of cars) { c.spikeCd = Math.max(0, c.spikeCd - dt); stepCar(c, dt); const hit = collideWalls(c, city); if (hit > 8) { burst(c.x, c.z, Math.min(40, hit * 2), 9); if (c === state.me) shake = Math.min(1, hit / 30); } }
  for (let i = 0; i < cars.length; i++) for (let j = i + 1; j < cars.length; j++) {
    const r = collideCars(cars[i], cars[j]);
    if (r && r.speed > 4) {
      burst((cars[i].x + cars[j].x) / 2, (cars[i].z + cars[j].z) / 2, Math.min(60, r.speed * 3), 12);
      if (cars[i] === state.me || cars[j] === state.me) shake = Math.min(1, r.speed / 20);
      if (r.pit && r.pit.role !== 'civ') flash(r.pit === state.me ? 'YOU GOT PIT!' : 'PIT MANEUVER!');
    }
  }
  for (const s of state.spikes) {
    s.life -= dt;
    for (const c of cars) if (!c.popped && c.role !== s.owner && onSpikes(c, s)) {
      c.popped = true; burst(c.x, c.z, 50, 8);
      flash(c === state.racer ? (state.player === 'racer' ? 'TIRES BLOWN!' : 'SPIKED HIM!') : 'COP SPIKED');
    }
  }
  state.spikes = state.spikes.filter((s) => { if (s.life > 0) return true; scene.remove(s.mesh); return false; });
  // heat 2+: roadblocks ahead (racer mode); heat 3+: the helicopter's spotlight
  if (state.player === 'racer' && state.heat >= CFG.roadblock.heat && state.time > (state.nextBlock ?? 0)) {
    state.nextBlock = state.time + 22;
    for (const c of state.cops.filter((c) => c.parked)) scene.remove(c.mesh.group);
    state.cops = state.cops.filter((c) => !c.parked);
    const rb = makeRoadblock(city, state.racer);
    for (const c of rb) { c.mesh = carMesh('cop', 0x0c0d12); state.cops.push(c); }
    if (rb.length) flash('ROADBLOCK AHEAD!');
  }
  if (state.player === 'racer' && state.heat >= CFG.heli.heat && !state.heli) {
    state.heli = { x: state.racer.x + 120, z: state.racer.z }; heliMesh.visible = true; flash('AIR SUPPORT: STAY OUT OF THE LIGHT');
  }
  if (state.heli) stepHeli(state.heli, state.racer, dt);
  // heat: more cops join a long chase
  if (state.player === 'racer' && state.cops.length < 4 && state.time > state.heat * 35) {
    state.heat++;
    const far = city.roads[state.r() < 0.5 ? 0 : city.roads.length - 1];
    const cop = makeCar({ x: far, z: state.racer.z, heading: far > 0 ? -Math.PI / 2 : Math.PI / 2, role: 'cop', ai: true });
    cop.mesh = carMesh('cop', 0x0c0d12); state.cops.push(cop);
    flash(`HEAT ${state.heat}: BACKUP INBOUND`);
  }
  const verdict = judge(state, dt, city);
  if (verdict) endGame(verdict);
}

function endGame(v) {
  state.over = v;
  const win = (v === 'escaped') === (state.player === 'racer');
  const t = state.time.toFixed(1);
  $('endTitle').textContent = v === 'busted' ? 'BUSTED' : (state.player === 'racer' ? 'ESCAPED' : 'HE GOT AWAY');
  $('endTitle').className = win ? 'win' : 'lose';
  $('endText').textContent = state.player === 'racer' ? (win ? `You lost the cops in ${t} s.` : `Pursuit lasted ${t} s.`) : (win ? `Busted in ${t} s.` : `Chase lasted ${t} s.`);
  setTimeout(() => { $('end').hidden = false; }, 900);
}

// ---------- render sync ----------
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let shake = 0, frameNo = 0;
function sync(dt, now) {
  const flashOn = Math.floor(now / 1000 * LOOK.copFlashHz) % 2 === 0;
  for (const c of [state.racer, ...state.cops, ...state.traffic]) {
    const m = c.mesh;
    m.group.position.set(c.x, 0, c.z);
    m.group.rotation.y = c.heading;
    const sp = speedOf(c);
    const lean = c.yaw * 0.04 + c.steer * Math.min(1, sp / 30) * 0.12;
    m.group.rotation.z = -lean;
    m.group.position.y = c.popped ? -0.12 : 0;
    m.spin += (sp * Math.sign(c.vx * Math.sin(c.heading) + c.vz * Math.cos(c.heading))) / 0.36 * dt;
    m.wheels.forEach((w, i) => { w.rotation.x = m.spin; if (i < 2) w.rotation.y = c.steer; });
    m.tailMat.color.setRGB(c.input.brake > 0 ? 8 : 2, 0.1, 0.15);
    if (m.light) {
      m.red.color.setRGB(flashOn ? 12 : 0.4, 0, 0); m.blue.color.setRGB(0, flashOn ? 0.1 : 0.6, flashOn ? 0.4 : 14);
      m.light.color.setHex(flashOn ? 0xff1020 : 0x1040ff);
    }
  }
  // the nearest lamps get real lights
  const me = state.me;
  const near = built.lampSpots.map(([x, z]) => [x, z, (x - me.x) ** 2 + (z - me.z) ** 2]).sort((a, b) => a[2] - b[2]);
  lampLights.forEach((l, i) => l.position.set(near[i][0], 7.6, near[i][1]));
  if ((frameNo++ & 7) === 0) frontage.update(me.x, me.z);
  marker.visible = state.player === 'cop' && !state.over;
  if (marker.visible) {
    const p = markerPose(state.racer.x, state.racer.z, camera.position.x, camera.position.z, now / 1000);
    marker.position.set(p.x, p.y, p.z); marker.scale.setScalar(p.scale); marker.rotation.y = p.spin;
  }
  if (state.heli) {
    heliMesh.position.set(state.heli.x, CFG.heli.height, state.heli.z);
    heliMesh.rotation.y = Math.atan2(state.racer.x - state.heli.x, state.racer.z - state.heli.z);
    heliMesh.userData.beam.target.position.set(0, -CFG.heli.height, 0);
    heliMesh.userData.blink.visible = Math.floor(now / 500) % 2 === 0;
  }
  moon.position.set(me.x + 60, 140, me.z + 40); moon.target.position.set(me.x, 0, me.z);
  // chase camera
  const f = forwardOf(me.heading), sp = speedOf(me);
  const back = LOOK.camera.back + sp * 0.03;
  const want = new THREE.Vector3(me.x - f.x * back, LOOK.camera.up + sp * 0.01, me.z - f.z * back);
  camPos.lerp(want, 1 - Math.exp(-LOOK.camera.lag * dt));
  camLook.set(me.x + f.x * 6, 1.2, me.z + f.z * 6);
  camera.position.copy(camPos);
  if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake * 0.6; shake = Math.max(0, shake - dt * 2.5); }
  camera.lookAt(camLook);
  const fov = LOOK.camera.fov + (LOOK.camera.fovFast - LOOK.camera.fov) * Math.min(1, sp / 55) + (me.boosting ? 6 : 0);
  camera.fov += (fov - camera.fov) * Math.min(1, 4 * dt); camera.updateProjectionMatrix();
  bloom.strength = LOOK.bloom.strength + (me.boosting ? 0.35 : 0);
}

// ---------- HUD + minimap ----------
const mini = $('mini'), mg = mini.getContext('2d');
function drawMini(now) {
  // drawn as the chase camera sees the world: +z up, +x to the LEFT (the camera looks down +z)
  const W = mini.width, S = W / city.size, me = state.me;
  const X = (x) => W - (x + city.half) * S, Z = (z) => W - (z + city.half) * S;
  mg.clearRect(0, 0, W, W);
  mg.fillStyle = 'rgba(8,11,20,0.78)'; mg.fillRect(0, 0, W, W);
  for (const b of city.buildings) {
    mg.fillStyle = b.park ? 'rgba(50,140,80,0.75)' : 'rgba(110,125,160,0.8)';
    mg.fillRect(X(b.maxX), Z(b.maxZ), (b.maxX - b.minX) * S, (b.maxZ - b.minZ) * S);
  }
  const dot = (c, col, r) => { mg.fillStyle = col; mg.beginPath(); mg.arc(X(c.x), Z(c.z), r, 0, 7); mg.fill(); };
  for (const s of state.spikes) dot(s, 'rgba(255,210,60,0.9)', 2.5);
  for (const c of state.traffic || []) dot(c, 'rgba(220,220,230,0.7)', 2.2);
  if (state.heli) { mg.strokeStyle = 'rgba(255,255,255,0.8)'; mg.lineWidth = 2; mg.beginPath(); mg.arc(X(state.heli.x), Z(state.heli.z), CFG.heli.radius * S, 0, 7); mg.stroke(); }
  const blink = Math.floor(now / 200) % 2;
  for (const c of state.cops) if (c !== me) dot(c, blink ? '#ff3040' : '#3070ff', 4);
  if (state.racer !== me) {
    // the target: a line to him, a pulsing ring and a big outlined dot
    const tx = X(state.racer.x), tz = Z(state.racer.z), pulse = (now / 900) % 1;
    mg.strokeStyle = 'rgba(255,160,32,0.55)'; mg.lineWidth = 1.5; mg.setLineDash([4, 4]);
    mg.beginPath(); mg.moveTo(X(me.x), Z(me.z)); mg.lineTo(tx, tz); mg.stroke(); mg.setLineDash([]);
    mg.strokeStyle = `rgba(255,160,32,${1 - pulse})`; mg.lineWidth = 2.5; mg.beginPath(); mg.arc(tx, tz, 6 + pulse * 14, 0, 7); mg.stroke();
    dot(state.racer, '#fff', 8); dot(state.racer, '#ff9a20', 6);
  }
  mg.save(); mg.translate(X(me.x), Z(me.z)); mg.rotate(-me.heading); mg.fillStyle = '#fff';
  mg.beginPath(); mg.moveTo(0, -7); mg.lineTo(5, 5); mg.lineTo(0, 2); mg.lineTo(-5, 5); mg.closePath(); mg.fill(); mg.restore();
}
let hudDt = 1 / 60;
function hud(now) {
  const me = state.me;
  $('speed').textContent = Math.round(speedOf(me) * 3.6);
  $('nitro').style.width = `${(me.nitro / CFG.nitro.full) * 100}%`;
  $('bust').style.width = `${state.bust * 100}%`;
  $('escape').style.width = `${state.escape * 100}%`;
  $('escapeLabel').textContent = state.player === 'racer' ? 'ESCAPE' : 'LOSING HIM';
  const left = state.player === 'cop' ? Math.max(0, CFG.copWin.seconds - state.time) : state.time;
  $('clock').textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
  $('heat').textContent = state.player === 'racer' ? `HEAT ${state.heat}` : `SPIKES ${me.spikesLeft} · TARGET ${Math.round(Math.hypot(state.racer.x - me.x, state.racer.z - me.z))} M`;
  $('tires').hidden = !me.popped;
  if (state.msgT > 0) { state.msgT -= hudDt; if (state.msgT <= 0) $('msg').classList.remove('show'); }
  drawMini(now);
}

// ---------- loop ----------
let last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (state && !paused) {
    if (!state.over) { acc += dt; while (acc >= STEP) { step(STEP); acc -= STEP; } }
    stepSparks(dt);
    stepRain(dt, camera.position.x, camera.position.z);
    sync(dt, now);
    hudDt = dt; hud(now);
  } else if (!state) {
    // menu: slow orbit over the city
    const t = now / 1000 * 0.06;
    camera.position.set(Math.cos(t) * 160, 70, Math.sin(t) * 160); camera.lookAt(0, 10, 0);
    stepRain(dt, 0, 0);
  }
  composer.render();
}
requestAnimationFrame(frame);

$('playRacer').onclick = () => { if (PHONE) goFull(); newGame('racer'); };
$('playCop').onclick = () => { if (PHONE) goFull(); newGame('cop'); };
$('again').onclick = () => newGame(state.player);
$('swap').onclick = () => newGame(state.player === 'racer' ? 'cop' : 'racer');
$('resume').onclick = pause;
$('pauseBtn').onclick = () => { if (state && !state.over) pause(); };
$('menuBtn').onclick = () => { heliMesh.visible = false; $('end').hidden = true; $('hud').hidden = true; $('menu').hidden = false; if (state) { for (const c of [state.racer, ...state.cops, ...state.traffic]) scene.remove(c.mesh.group); for (const s of state.spikes) scene.remove(s.mesh); } state = null; };
