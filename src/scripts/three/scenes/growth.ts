// GROWTH: a spiral stair that builds itself step by step as you scroll,
// from sage at the bottom through forest to an orange top step.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { SceneContext, SceneApp, ViewState } from '../stage';
import { C, mat, studioLights, contactShadow, ease, span, fitDistance } from '../kit';

export default function growth({ tier }: SceneContext): SceneApp {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  studioLights(scene, tier, { key: new THREE.Vector3(5, 10, 6), size: 4 });
  const root = new THREE.Group();
  scene.add(root);

  const N = tier === 'high' ? 34 : 24;
  const rise = 0.11;
  const turn = 0.36;
  const radius = 1.05;
  const stepGeo = new RoundedBoxGeometry(1.0, 0.09, 0.34, 2, 0.02);
  stepGeo.translate(0.5, 0, 0);
  const steps = new THREE.InstancedMesh(stepGeo, new THREE.MeshStandardMaterial({ roughness: 0.7 }), N);
  steps.castShadow = steps.receiveShadow = true;
  const cA = new THREE.Color(C.sage), cB = new THREE.Color(C.forest), cTop = new THREE.Color(C.orange), tmpC = new THREE.Color();
  for (let i = 0; i < N; i++) {
    const u = i / (N - 1);
    if (i >= N - 2) tmpC.copy(cTop);
    else tmpC.copy(cA).lerp(cB, Math.pow(u, 0.8));
    steps.setColorAt(i, tmpC);
  }
  root.add(steps);

  const H = N * rise;
  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, H + 0.4, 24), mat(C.charcoal, { rough: 0.5 }));
  column.position.y = H / 2;
  column.castShadow = true;
  root.add(column);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.75, 0.12, 64), mat(C.paper, { rough: 0.9 }));
  plinth.position.y = -0.1;
  plinth.receiveShadow = true;
  root.add(plinth);
  const sh = contactShadow(2.4, 0.3);
  sh.position.y = -0.17;
  root.add(sh);

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scl = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  let dist = 10;
  function resize(aspect: number) {
    dist = fitDistance(camera, Math.max(H, 3.4) + 0.8, aspect, 1.0);
  }

  function update(_dt: number, t: number, s: ViewState) {
    const grown = ease.out(span(s.progress, 0.12, 0.62)) * N;
    for (let i = 0; i < N; i++) {
      const k = THREE.MathUtils.clamp(grown - i, 0, 1);
      const a = i * turn;
      pos.set(Math.cos(a) * 0.08, i * rise + (1 - k) * 0.6, Math.sin(a) * 0.08);
      q.setFromAxisAngle(Y, -a);
      scl.set(Math.max(0.001, k) * radius, 1, 1);
      m4.compose(pos, q, scl);
      steps.setMatrixAt(i, m4);
    }
    steps.instanceMatrix.needsUpdate = true;
    root.rotation.y = t * 0.12 + s.px * 0.4;
    const lookY = Math.min(grown, N) * rise * 0.55;
    camera.position.set(0, lookY + 1.4 + s.py * 0.4, dist);
    camera.lookAt(0, lookY, 0);
  }
  return { scene, camera, update, resize };
}
