// THE CLIMB: one set of 25 blocks moves through five states as the visitor scrolls.
// Understand: scattered observations. Identify: one opportunity found (orange, ringed).
// Design: blocks fall into an ordered grid. Improve: tiles are lifted and refined.
// Grow: the grid becomes a rising stair, crowned in orange.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { SceneContext, SceneApp, ViewState } from '../stage';
import { C, mat, studioLights, contactShadow, ease, clamp01, fitDistance, rng } from '../kit';

type Pose = { p: THREE.Vector3; r: THREE.Euler; s: THREE.Vector3; c: THREE.Color };

export default function climb({ tier }: SceneContext): SceneApp {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  studioLights(scene, tier, { key: new THREE.Vector3(4, 10, 7), size: 4.5 });
  const root = new THREE.Group();
  scene.add(root);
  const sh = contactShadow(3.4, 0.28);
  sh.position.y = -0.02;
  root.add(sh);

  const N = 25, G = 0.62, focus = 12;
  const geo = new RoundedBoxGeometry(0.52, 0.52, 0.52, 3, 0.06);
  const blocks = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.65 }), N);
  blocks.castShadow = blocks.receiveShadow = true;
  root.add(blocks);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 12, 80), mat(C.orange, { emissive: 0.3 }));
  root.add(ring);

  const r = rng(5);
  const col = (h: number) => new THREE.Color(h);
  const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const scatter = Array.from({ length: N }, () => V((r() - 0.5) * 4.2, 0.6 + r() * 2.2, (r() - 0.5) * 2.6));
  const scatterRot = Array.from({ length: N }, () => new THREE.Euler(r() * 3, r() * 3, r() * 3));
  const grid = (i: number) => V(((i % 5) - 2) * G, 0.27, (Math.floor(i / 5) - 2) * G);
  const lifted = new Set([3, 7, 12, 16, 21]);

  const poses: Pose[][] = [
    // 0 Understand
    scatter.map((p, i) => ({ p: p.clone(), r: scatterRot[i], s: V(0.7, 0.7, 0.7), c: col(i % 3 ? C.sage : C.stone) })),
    // 1 Identify
    scatter.map((p, i) => i === focus
      ? { p: V(0, 1.6, 0.6), r: new THREE.Euler(0.4, 0.6, 0), s: V(1.25, 1.25, 1.25), c: col(C.orange) }
      : { p: p.clone().multiplyScalar(1.12), r: scatterRot[i], s: V(0.55, 0.55, 0.55), c: col(C.stone) }),
    // 2 Design
    Array.from({ length: N }, (_, i) => ({ p: grid(i).setY(0.08), r: new THREE.Euler(), s: V(1.1, 0.3, 1.1), c: col((i + Math.floor(i / 5)) % 2 ? C.paper : C.sage) })),
    // 3 Improve
    Array.from({ length: N }, (_, i) => {
      const up = lifted.has(i);
      return { p: grid(i).setY(up ? 0.3 : 0.08), r: new THREE.Euler(), s: V(1.1, up ? 1.1 : 0.3, 1.1), c: col(i === focus ? C.orange : up ? C.forest2 : C.sage) };
    }),
    // 4 Grow
    Array.from({ length: N }, (_, i) => {
      const x = i % 5, z = Math.floor(i / 5);
      const h = 0.35 + x * 0.55;
      return { p: V((x - 2) * G, h * 0.26, (z - 2) * G * 0.9), r: new THREE.Euler(), s: V(1.1, h, 1.0), c: col(x === 4 ? C.orange : x >= 2 ? C.forest : C.sage) };
    }),
  ];

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const p = new THREE.Vector3(), s3 = new THREE.Vector3(), c = new THREE.Color();
  let dist = 10;
  function resize(aspect: number) {
    dist = fitDistance(camera, 5.2, aspect, 1.0);
  }

  function update(_dt: number, t: number, s: ViewState) {
    const x = THREE.MathUtils.clamp(s.ext, 0, 4);
    const i0 = Math.min(3, Math.floor(x));
    const k = ease.inOut(clamp01((x - i0 - 0.2) / 0.6)); // hold at each stage, move between
    const A = poses[i0], B = poses[i0 + 1];
    for (let i = 0; i < N; i++) {
      const a = A[i], b = B[i];
      const stagger = ease.inOut(clamp01(k * 1.6 - (i / N) * 0.6));
      p.lerpVectors(a.p, b.p, stagger);
      if (i0 <= 1) p.y += Math.sin(t * 0.9 + i) * 0.05 * (1 - (i0 === 1 ? stagger : 0));
      qa.setFromEuler(a.r);
      qb.setFromEuler(b.r);
      q.slerpQuaternions(qa, qb, stagger);
      s3.lerpVectors(a.s, b.s, stagger);
      m4.compose(p, q, s3);
      blocks.setMatrixAt(i, m4);
      c.copy(a.c).lerp(b.c, stagger);
      blocks.setColorAt(i, c);
    }
    blocks.instanceMatrix.needsUpdate = true;
    blocks.instanceColor!.needsUpdate = true;

    // ring marks the opportunity during Identify
    const ringK = x < 1 ? clamp01((x - 0.6) / 0.4) : x < 2 ? 1 - clamp01((x - 1.3) / 0.5) : 0;
    ring.scale.setScalar(0.001 + ringK);
    ring.position.set(0, 1.6, 0.6);
    ring.rotation.set(Math.PI / 2 + Math.sin(t) * 0.2, 0, t * 0.6);

    root.rotation.y = -0.5 + x * 0.12 + s.px * 0.2 + Math.sin(t * 0.25) * 0.04;
    const el = 0.42 + x * 0.05 + s.py * 0.05;
    camera.position.set(0, Math.sin(el) * dist + 0.6, Math.cos(el) * dist);
    camera.lookAt(0, 1.15 - x * 0.14, 0);
  }
  return { scene, camera, update, resize };
}
