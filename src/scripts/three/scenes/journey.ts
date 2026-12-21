// EXPERIENCE: the customer journey as a walking route with waymarker posts.
// Two posts are friction points (orange). A cobalt "better route" arches over them,
// and a traveller walks the route, taking the better path.
import * as THREE from 'three';
import type { SceneContext, SceneApp, ViewState } from '../stage';
import { C, mat, studioLights, contactShadow, ease, span, fitDistance } from '../kit';

export default function journey({ tier }: SceneContext): SceneApp {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  studioLights(scene, tier, { key: new THREE.Vector3(3, 9, 6), size: 5 });
  const root = new THREE.Group();
  scene.add(root);

  const ground = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.16, 3.6), mat(C.sage, { rough: 0.95 }));
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  root.add(ground);
  const sh = contactShadow(4.6, 0.3);
  sh.scale.set(1.1, 0.5, 1);
  sh.position.y = -0.17;
  root.add(sh);

  // contour hairlines on the ground
  const lineMat = new THREE.LineBasicMaterial({ color: C.sageDeep });
  for (let k = 0; k < 5; k++) {
    const p: THREE.Vector3[] = [];
    for (let i = 0; i <= 60; i++) {
      const x = -4 + (i / 60) * 8;
      p.push(new THREE.Vector3(x, 0.002, -1.4 + k * 0.7 + Math.sin(x * 0.9 + k) * 0.12));
    }
    root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(p), lineMat));
  }

  const path = new THREE.CatmullRomCurve3(
    [[-3.8, 0.6], [-2.4, -0.4], [-1, 0.5], [0.4, -0.5], [1.7, 0.45], [3, -0.3], [3.9, 0.3]].map(([x, z]) => new THREE.Vector3(x, 0.02, z)),
  );
  const tube = new THREE.Mesh(new THREE.TubeGeometry(path, 200, 0.035, 8, false), mat(C.charcoal, { rough: 0.5 }));
  tube.castShadow = true;
  root.add(tube);

  // better route: arches over the friction section
  const a = 0.3, b = 0.66;
  const bp: THREE.Vector3[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const p = path.getPointAt(a + (b - a) * u);
    p.y += Math.sin(Math.PI * u) * 0.95;
    bp.push(p);
  }
  const better = new THREE.CatmullRomCurve3(bp);
  const betterGeo = new THREE.TubeGeometry(better, 120, 0.03, 8, false);
  const betterMesh = new THREE.Mesh(betterGeo, mat(C.cobalt, { rough: 0.35, emissive: 0.12 }));
  betterMesh.castShadow = true;
  root.add(betterMesh);
  const betterCount = betterGeo.index!.count;

  // waymarker posts
  const stops = [0.04, 0.2, 0.4, 0.56, 0.78, 0.96];
  const friction = new Set([2, 3]);
  const posts = stops.map((t, i) => {
    const g = new THREE.Group();
    const p = path.getPointAt(t);
    const isF = friction.has(i);
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.62, 0.09), mat(C.charcoal, { rough: 0.6 }));
    pole.position.y = 0.31;
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 32), mat(isF ? C.orange : C.ivory, { rough: 0.45 }));
    cap.position.y = 0.66;
    cap.rotation.x = 0.35;
    pole.castShadow = cap.castShadow = true;
    g.add(pole, cap);
    g.position.set(p.x, 0, p.z + 0.35);
    if (isF) g.rotation.z = i === 2 ? 0.16 : -0.12;
    g.userData = { baseRot: g.rotation.z, x: p.x };
    root.add(g);
    return g;
  });

  // traveller
  const traveller = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.16, 6, 16), mat(C.charcoal, { rough: 0.4 }));
  traveller.castShadow = true;
  root.add(traveller);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 8, 40), mat(C.cobalt, { emissive: 0.4 }));
  halo.rotation.x = Math.PI / 2;
  root.add(halo);

  let dist = 10;
  const tmp = new THREE.Vector3();
  function resize(aspect: number) {
    dist = fitDistance(camera, aspect < 1.4 ? 8.8 : 6.6, aspect, 1.02);
  }

  function update(_dt: number, t: number, s: ViewState) {
    const reveal = ease.out(span(s.progress, 0.12, 0.45));
    betterGeo.setDrawRange(0, Math.floor((reveal * betterCount) / 3) * 3);
    posts.forEach((g, i) => {
      const near = s.hover ? Math.max(0, 1 - Math.abs(g.userData.x / 4 - s.px) * 3) : 0;
      g.position.y = near * 0.18;
      const fixed = friction.has(i) ? reveal : 0;
      g.rotation.z = g.userData.baseRot * (1 - fixed);
      g.scale.setScalar(ease.out(span(s.intro, i * 0.08, i * 0.08 + 0.4)) || 0.001);
    });

    // traveller walks the route; takes the better route when it is drawn
    const u = (t * 0.07) % 1;
    if (u > a && u < b && reveal > 0.98) {
      better.getPointAt((u - a) / (b - a), tmp);
      halo.visible = true;
    } else {
      path.getPointAt(u, tmp);
      halo.visible = false;
    }
    traveller.position.set(tmp.x, tmp.y + 0.17, tmp.z);
    halo.position.set(tmp.x, tmp.y + 0.06, tmp.z);

    root.rotation.y = s.px * 0.12;
    const el = 0.62 + s.py * 0.08;
    camera.position.set(0.6, Math.sin(el) * dist, Math.cos(el) * dist);
    camera.lookAt(0, 0.25, 0);
  }

  return { scene, camera, update, resize };
}
