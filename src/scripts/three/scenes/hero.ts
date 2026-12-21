// HERO: "Higher ground". An architect's contour model of a Lakeland fell on a model board.
// UP stands on the summit: the logo's raised superscript made physical.
// An orange route climbs the contours. On scroll the model opens into an exploded section and UP rises.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { SceneContext, SceneApp, ViewState } from '../stage';
import { C, mat, studioLights, wordGeometry, contactShadow, ease, span, fitDistance } from '../kit';

export default function hero({ tier, renderer }: SceneContext): SceneApp {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  studioLights(scene, tier, { key: new THREE.Vector3(-4, 10, 7), size: 6, intensity: 2.6 });

  const root = new THREE.Group();
  scene.add(root);

  // Model board
  const board = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.14, 4.8), mat(C.charcoal, { rough: 0.6 }));
  base.position.y = -0.07;
  const top = new THREE.Mesh(new THREE.BoxGeometry(6.3, 0.06, 4.7), mat(C.paper, { rough: 0.9 }));
  top.position.y = 0.03;
  top.receiveShadow = true;
  board.add(base, top);
  board.position.x = 0.35;
  root.add(board);
  const shadow = contactShadow(5.2, 0.35);
  shadow.position.y = -0.15;
  shadow.scale.set(1.25, 0.85, 1);
  root.add(shadow);

  // Contour slabs
  const L = tier === 'high' ? 11 : 8;
  const H = 0.15;
  const boardTop = 0.06;
  const palette = [C.stone, C.paper, C.ivory, C.sage, C.paper, C.sage, C.sageDeep, C.sage, C.forest2, C.forest, C.forest, C.forest];
  const layers: THREE.Mesh[] = [];
  const centre = (i: number) => new THREE.Vector2(0.55 + 0.55 * (i / L), -0.35 - 0.25 * (i / L));
  const radius = (i: number, a: number) => {
    const k = 1 - 0.86 * (i / L);
    return 2.15 * k * (1 + 0.14 * Math.sin(2 * a + i * 0.45) + 0.07 * Math.sin(3 * a - i * 0.9) + 0.04 * Math.sin(5 * a + 1.3));
  };
  const seg = tier === 'high' ? 120 : 64;
  for (let i = 0; i < L; i++) {
    const shape = new THREE.Shape();
    const c = centre(i);
    for (let s = 0; s <= seg; s++) {
      const a = (s / seg) * Math.PI * 2;
      const r = radius(i, a);
      const x = c.x + Math.cos(a) * r;
      const y = c.y + Math.sin(a) * r;
      s === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
    }
    const geo = new THREE.ExtrudeGeometry(shape, { depth: H, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.012, bevelSegments: 1, curveSegments: 1 });
    geo.rotateX(-Math.PI / 2); // extrude upwards; shape y -> -z
    const m = new THREE.Mesh(geo, mat(palette[Math.min(i, palette.length - 1)], { rough: 0.85 }));
    m.castShadow = m.receiveShadow = true;
    m.userData.baseY = boardTop + i * H;
    layers.push(m);
    root.add(m);
  }
  const summitI = L - 1;
  const summit = centre(summitI);
  const summitTop = boardTop + L * H;

  // The route: a line that climbs the contours to the summit
  const pts: THREE.Vector3[] = [];
  const a0 = 2.2;
  for (let i = 0; i <= summitI; i++) {
    const a = a0 + i * 0.95;
    const c = centre(i);
    const r = radius(i, a) * 1.015 + 0.02;
    pts.push(new THREE.Vector3(c.x + Math.cos(a) * r, boardTop + (i + 1) * H + 0.012, -(c.y + Math.sin(a) * r)));
  }
  pts.unshift(new THREE.Vector3(0.6, boardTop + 0.01, 2.2));
  pts.push(new THREE.Vector3(summit.x, summitTop + 0.012, -summit.y));
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const routeGeo = new THREE.TubeGeometry(curve, 220, 0.022, 8, false);
  const route = new THREE.Mesh(routeGeo, mat(C.orange, { rough: 0.45, emissive: 0.15 }));
  route.castShadow = true;
  root.add(route);
  const routeIndexCount = routeGeo.index!.count;


  // UP on the summit
  const up = wordGeometry('UP', 0.6, 0.24, 0.025);
  up.geo.translate(-up.width / 2, 0, -0.12);
  const upMesh = new THREE.Mesh(up.geo, mat(C.orange, { rough: 0.38, emissive: 0.08 }));
  upMesh.castShadow = true;
  const upPivot = new THREE.Group();
  upPivot.position.set(summit.x, summitTop, -summit.y);
  upPivot.rotation.y = -0.25;
  upPivot.add(upMesh);
  root.add(upPivot);

  // An arrowhead on the end of the U's right stem, so the U itself points up.
  // Built in glyph units (cap height 1) and extruded like the letters, then scaled to match.
  const UH = 0.6, stemX = (0.6485 + 0.8939) / 2;
  const tri = new THREE.Shape();
  tri.moveTo(stemX - 0.27, 0.93);
  tri.lineTo(stemX + 0.27, 0.93);
  tri.lineTo(stemX, 1.27);
  tri.closePath();
  const arrowGeo = new THREE.ExtrudeGeometry(tri, { depth: 0.24 / UH, bevelEnabled: true, bevelThickness: 0.025 / UH, bevelSize: 0.025 / UH, bevelSegments: 2 });
  arrowGeo.scale(UH, UH, UH);
  arrowGeo.translate(-up.width / 2, 0, -0.12);
  arrowGeo.computeVertexNormals();
  const arrow = new THREE.Mesh(arrowGeo, upMesh.material);
  arrow.castShadow = true;
  upMesh.add(arrow);

  // A lone hiker standing still on top of the P, back to us, looking out over the fells
  // (after Swapna's reference photo): dark clothes, orange rucksack, a soft cast shadow.
  const hiker = new THREE.Group();
  const dark = mat(C.charcoal, { rough: 0.85 });
  const navy = mat(0x22303a, { rough: 0.85 });
  const part = (geo: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rz = 0) => {
    const mesh = new THREE.Mesh(geo, m);
    mesh.position.set(x, y, z);
    mesh.rotation.z = rz;
    mesh.castShadow = true;
    hiker.add(mesh);
    return mesh;
  };
  // legs slightly apart, boots, torso, arms at the sides, head
  part(new THREE.CapsuleGeometry(0.016, 0.085, 4, 10), navy, 0, 0.06, -0.022, 0.06);
  part(new THREE.CapsuleGeometry(0.016, 0.085, 4, 10), navy, 0, 0.06, 0.022, -0.06);
  part(new THREE.BoxGeometry(0.04, 0.018, 0.026), dark, 0.008, 0.009, -0.026);
  part(new THREE.BoxGeometry(0.04, 0.018, 0.026), dark, 0.008, 0.009, 0.026);
  part(new THREE.CapsuleGeometry(0.03, 0.06, 4, 12), dark, 0, 0.165, 0);
  part(new THREE.CapsuleGeometry(0.011, 0.075, 4, 8), dark, 0, 0.155, -0.043, -0.1);
  part(new THREE.CapsuleGeometry(0.011, 0.075, 4, 8), dark, 0, 0.155, 0.043, 0.1);
  part(new THREE.SphereGeometry(0.022, 16, 12), dark, 0, 0.236, 0);
  // the orange rucksack on their back, facing the camera
  const pack = new RoundedBoxGeometry(0.036, 0.08, 0.058, 2, 0.01);
  part(pack, mat(C.orange, { rough: 0.6 }), 0.036, 0.172, 0);
  part(new THREE.BoxGeometry(0.012, 0.026, 0.04), mat(0xd9481a, { rough: 0.6 }), 0.058, 0.155, 0);
  // soft shadow pooled at the feet
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ color: C.charcoal, transparent: true, opacity: 0.28, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2;
  pool.scale.set(1.5, 0.9, 1);
  pool.position.set(-0.03, 0.002, 0);
  hiker.add(pool);
  // stand on the flat top of the P's bowl (glyph x ≈ 1.3, cap height), back turned to the viewer
  hiker.position.set(1.3 * UH - up.width / 2, UH + 0.022, 0);
  hiker.rotation.y = -Math.PI / 2 + 0.3; // built facing -x; turn so the rucksack faces us
  hiker.scale.setScalar(1.7);
  upMesh.add(hiker);
  upMesh.receiveShadow = true;

  // A small marker where the route begins: the waymark
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 24), mat(C.orange, { rough: 0.4 }));
  post.position.copy(pts[0]).setY(boardTop + 0.02);
  root.add(post);

  const look = new THREE.Vector3(0.55, -0.15, 0.3);
  let dist = 12;

  function resize(aspect: number) {
    dist = fitDistance(camera, 5.5, aspect, aspect < 1 ? 1.05 : 1.0);
  }

  function update(_dt: number, t: number, s: ViewState) {
    const open = ease.inOut(span(s.progress, 0.5, 0.92));
    // Layers build in one by one, then open up into an exploded section on scroll
    layers.forEach((m, i) => {
      const k = ease.out(span(s.intro, i * 0.045, i * 0.045 + 0.45));
      m.position.y = m.userData.baseY - boardTop * 0 + (1 - k) * 2.2 + open * i * 0.2;
      m.visible = k > 0.001;
    });
    const routeK = span(s.intro, 0.45, 1);
    routeGeo.setDrawRange(0, Math.floor((routeK * (1 - open * 0.6)) * routeIndexCount / 3) * 3);
    route.position.y = open * 0.0;
    route.visible = open < 0.35;

    const upIn = ease.out(span(s.intro, 0.55, 1));
    upPivot.position.y = summitTop + open * (summitI * 0.2 + 0.9) + (1 - upIn) * 1.2 + Math.sin(t * 1.4) * 0.03 + (s.hover ? 0.08 : 0);
    upMesh.scale.setScalar(0.001 + 0.999 * upIn);

    upPivot.rotation.y = -0.25 + s.px * 0.25;


    root.rotation.y = Math.sin(t * 0.18) * 0.06;

    // Camera: gentle orbit with the pointer, rising as the visitor scrolls
    const az = 0.62 + s.px * 0.16 - open * 0.25;
    const el = 0.4 + s.py * 0.06 + open * 0.12;
    const d = dist * (1 - open * 0.08);
    camera.position.set(Math.sin(az) * Math.cos(el) * d + look.x, Math.sin(el) * d + look.y, Math.cos(az) * Math.cos(el) * d);
    camera.lookAt(look.x, look.y + open * 1.1, look.z);
  }

  renderer.setClearColor(0x000000, 0);
  return { scene, camera, update, resize };
}
