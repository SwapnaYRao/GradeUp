// DESIGN: the parts of a brand (colour fields, type, the grade line, a marker, a disc)
// float apart in space, then click together into one coherent poster as you scroll or hover.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { SceneContext, SceneApp, ViewState } from '../stage';
import { C, mat, studioLights, contactShadow, ease, span, fitDistance, rng } from '../kit';

export default function design({ tier }: SceneContext): SceneApp {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  studioLights(scene, tier, { key: new THREE.Vector3(4, 7, 9), size: 4 });
  const poster = new THREE.Group();
  scene.add(poster);
  const sh = contactShadow(2.6, 0.25);
  sh.position.y = -2.6;
  scene.add(sh);

  const r = rng(11);
  type Part = { mesh: THREE.Object3D; home: THREE.Vector3; away: THREE.Vector3; rot: THREE.Euler };
  const parts: Part[] = [];
  const add = (mesh: THREE.Object3D, x: number, y: number, z: number) => {
    mesh.traverse((o) => ((o as THREE.Mesh).castShadow = true));
    const away = new THREE.Vector3(x * 1.6 + (r() - 0.5) * 2.2, y * 1.3 + (r() - 0.5) * 1.6, (r() - 0.3) * 3.2);
    const rot = new THREE.Euler((r() - 0.5) * 1.4, (r() - 0.5) * 1.6, (r() - 0.5) * 1.2);
    parts.push({ mesh, home: new THREE.Vector3(x, y, z), away, rot });
    poster.add(mesh);
  };
  const rb = (w: number, h: number, d: number, c: number, rough = 0.8) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.015), mat(c, { rough }));

  // backplate: the page
  const plate = rb(3.2, 4.2, 0.06, C.paper, 0.95);
  plate.receiveShadow = true;
  add(plate, 0, 0, 0);
  // forest field, upper two-thirds
  add(rb(3.2, 2.3, 0.08, C.forest), 0, 0.95, 0.08);
  // orange disc, the one bright thing
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 48), mat(C.orange, { rough: 0.4 }));
  disc.rotation.x = Math.PI / 2;
  const discG = new THREE.Group();
  discG.add(disc);
  add(discG, 0.85, 1.4, 0.2);
  // headline bars (type)
  add(rb(2.2, 0.22, 0.06, C.ivory), -0.35, 0.55, 0.16);
  add(rb(1.6, 0.22, 0.06, C.ivory), -0.65, 0.22, 0.16);
  // body lines
  add(rb(2.4, 0.07, 0.04, C.charcoal), -0.2, -0.65, 0.07);
  add(rb(2.0, 0.07, 0.04, C.charcoal), -0.4, -0.85, 0.07);
  add(rb(2.3, 0.07, 0.04, C.charcoal), -0.25, -1.05, 0.07);
  // the grade line with its step
  const step = new THREE.Shape();
  step.moveTo(-1.45, 0); step.lineTo(0.6, 0); step.lineTo(0.6, 0.12); step.lineTo(1.45, 0.12); step.lineTo(1.45, 0.16); step.lineTo(0.56, 0.16); step.lineTo(0.56, 0.04); step.lineTo(-1.45, 0.04);
  const stepMesh = new THREE.Mesh(new THREE.ExtrudeGeometry(step, { depth: 0.05, bevelEnabled: false }), mat(C.charcoal, { rough: 0.5 }));
  add(stepMesh, 0, -1.48, 0.05);
  // sage block and orange pill (the marker)
  add(rb(0.9, 0.5, 0.08, C.sage), 1.0, -1.75, 0.08);
  add(new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 6, 16).rotateZ(Math.PI / 2), mat(C.orange, { rough: 0.4 })), -1.15, -1.78, 0.12);

  let dist = 10;
  function resize(aspect: number) {
    dist = fitDistance(camera, 5.6, aspect, 1.05);
  }
  let hoverBoost = 0;

  function update(dt: number, t: number, s: ViewState) {
    hoverBoost = THREE.MathUtils.damp(hoverBoost, s.hover ? 1 : 0, 3, dt || 1);
    const k = ease.inOut(Math.min(1, span(s.progress, 0.2, 0.55) + hoverBoost * 0.6));
    parts.forEach((p, i) => {
      const float = (1 - k) * Math.sin(t * 0.8 + i) * 0.06;
      p.mesh.position.lerpVectors(p.away, p.home, k);
      p.mesh.position.y += float;
      p.mesh.position.z += (1 - k) * 0 + k * 0;
      p.mesh.rotation.set(p.rot.x * (1 - k), p.rot.y * (1 - k), p.rot.z * (1 - k));
    });
    poster.rotation.y = -0.35 * (1 - k) + s.px * 0.3 + Math.sin(t * 0.3) * 0.04;
    poster.rotation.x = -s.py * 0.15;
    camera.position.set(0.4, 0.3, dist);
    camera.lookAt(0, 0, 0);
  }
  return { scene, camera, update, resize };
}
