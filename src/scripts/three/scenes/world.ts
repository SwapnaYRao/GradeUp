// IMMERSIVE DIGITAL: a small explorable Lakeland world. A round diorama with fells, a lake,
// slate-roofed cottages, woodland and an orange boat. Drag (or use the buttons) to turn it.
import * as THREE from 'three';
import type { SceneContext, SceneApp, ViewState } from '../stage';
import { C, mat, studioLights, contactShadow, ease, span, fitDistance, rng } from '../kit';

export default function world({ tier }: SceneContext): SceneApp {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const { key } = studioLights(scene, tier, { key: new THREE.Vector3(-5, 8, 5), size: 4.5, intensity: 2.7 });
  const root = new THREE.Group();
  scene.add(root);
  const r = rng(23);

  const R = 2.6;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 0.96, 0.5, 96), mat(C.charcoal, { rough: 0.7 }));
  base.position.y = -0.25;
  const land = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.02, R - 0.02, 0.06, 96), mat(C.sage, { rough: 0.95 }));
  land.position.y = 0.03;
  land.receiveShadow = true;
  root.add(base, land);
  const sh = contactShadow(3.4, 0.35);
  sh.position.y = -0.52;
  root.add(sh);

  // lake with a gently moving surface
  const lakeC = new THREE.Vector2(0.45, 0.25);
  const lakeGeo = new THREE.CircleGeometry(1.05, 64);
  lakeGeo.scale(1.25, 0.8, 1);
  lakeGeo.rotateX(-Math.PI / 2);
  const lake = new THREE.Mesh(lakeGeo, mat(C.water, { rough: 0.12, metal: 0.15 }));
  lake.position.set(lakeC.x, 0.065, lakeC.y);
  lake.receiveShadow = true;
  root.add(lake);
  const ripples = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.215, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 }));
    m.rotation.x = -Math.PI / 2;
    m.position.set(lakeC.x - 0.3, 0.07, lakeC.y + 0.1);
    root.add(m);
    return m;
  });

  const insideLake = (x: number, z: number) => ((x - lakeC.x) / 1.4) ** 2 + ((z - lakeC.y) / 0.95) ** 2 < 1;

  // fells: faceted peaks at the back
  const fell = (x: number, z: number, h: number, rad: number, c: number) => {
    const m = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7, 1), mat(c, { rough: 0.9 }));
    (m.material as THREE.MeshStandardMaterial).flatShading = true;
    m.position.set(x, h / 2 + 0.06, z);
    m.rotation.y = r() * Math.PI;
    m.castShadow = m.receiveShadow = true;
    root.add(m);
  };
  fell(-1.0, -1.3, 1.5, 0.95, C.forest2);
  fell(0.1, -1.7, 1.1, 0.8, C.forest);
  fell(-1.85, -0.4, 0.9, 0.6, C.sageDeep);
  fell(1.4, -1.35, 0.75, 0.55, C.forest2);

  // woodland
  const trees = tier === 'high' ? 46 : 22;
  const treeGeo = new THREE.ConeGeometry(0.09, 0.32, 6);
  treeGeo.translate(0, 0.16, 0);
  const forest = new THREE.InstancedMesh(treeGeo, mat(C.forest, { rough: 0.85 }), trees);
  forest.castShadow = true;
  const m4 = new THREE.Matrix4();
  let placed = 0;
  while (placed < trees) {
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * (R - 0.25);
    const x = Math.cos(a) * d, z = Math.sin(a) * d;
    if (insideLake(x, z) || z < -0.9 || (x > -0.2 && x < 1.3 && z > 1.1)) continue;
    const s = 0.7 + r() * 0.7;
    m4.compose(new THREE.Vector3(x, 0.06, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
    forest.setMatrixAt(placed++, m4);
  }
  root.add(forest);

  // cottages with slate roofs
  const cottage = (x: number, z: number, rot: number, w = 0.34) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, 0.22), mat(C.ivory, { rough: 0.9 }));
    body.position.y = 0.16;
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, w + 0.04, 3), mat(C.charcoal, { rough: 0.6 }));
    roof.rotation.z = Math.PI / 2;
    roof.position.y = 0.32;
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.09, 0.01), mat(C.orange));
    door.position.set(0, 0.105, 0.115);
    body.castShadow = roof.castShadow = true;
    g.add(body, roof, door);
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    root.add(g);
  };
  cottage(0.1, 1.55, 0.2);
  cottage(0.6, 1.75, -0.1, 0.28);
  cottage(1.15, 1.45, -0.4, 0.4);
  cottage(-1.6, 0.9, 0.7, 0.3);

  // jetty and boat
  const jetty = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.03, 0.5), mat(C.stone));
  jetty.position.set(0.55, 0.09, 1.0);
  root.add(jetty);
  const boat = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.14, 4, 12).rotateZ(Math.PI / 2), mat(C.orange, { rough: 0.4 }));
  hull.scale.y = 0.6;
  const sail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 3), mat(C.paper));
  sail.position.y = 0.12;
  hull.castShadow = sail.castShadow = true;
  boat.add(hull, sail);
  root.add(boat);

  let dist = 10;
  function resize(aspect: number) {
    dist = fitDistance(camera, 6.2, aspect, 1.0);
  }
  key.target = root;

  function update(_dt: number, t: number, s: ViewState) {
    const k = ease.out(span(s.intro, 0, 1));
    root.scale.setScalar(0.85 + 0.15 * k);
    root.rotation.y = t * 0.08 + s.drag + s.px * 0.12;
    const ba = t * 0.35;
    boat.position.set(lakeC.x + Math.cos(ba) * 0.85, 0.09 + Math.sin(t * 2) * 0.01, lakeC.y + Math.sin(ba) * 0.5);
    boat.rotation.y = -ba;
    lake.position.y = 0.065 + Math.sin(t * 1.3) * 0.004;
    ripples.forEach((m, i) => {
      const p = (t * 0.25 + i / 3) % 1;
      m.scale.setScalar(0.5 + p * 3);
      (m.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - p);
    });
    const el = 0.55 + s.py * 0.08 - span(s.progress, 0.3, 0.9) * 0.12;
    camera.position.set(0, Math.sin(el) * dist + 0.2, Math.cos(el) * dist);
    camera.lookAt(0, 0.25, 0);
  }
  return { scene, camera, update, resize };
}
