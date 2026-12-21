// Shared palette, materials, lights and helpers for Grade UP scenes.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { glyphs } from './glyphs';
import type { Tier } from './stage';

export const C = {
  ivory: 0xf6f1e7,
  paper: 0xfbf8f2,
  sage: 0xdce3d3,
  sageDeep: 0xbccab0,
  forest: 0x1e3b2f,
  forest2: 0x2a4d3e,
  charcoal: 0x1b1b19,
  stone: 0xd9d1c1,
  orange: 0xff5b1f,
  cobalt: 0x2f4bd8,
  water: 0x2c5a55,
};

const matCache = new Map<string, THREE.Material>();
export function mat(color: number, opts: { rough?: number; metal?: number; emissive?: number } = {}) {
  const key = `${color}-${opts.rough ?? 0.75}-${opts.metal ?? 0}-${opts.emissive ?? 0}`;
  let m = matCache.get(key) as THREE.MeshStandardMaterial | undefined;
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.75,
      metalness: opts.metal ?? 0,
      emissive: opts.emissive ? new THREE.Color(color) : new THREE.Color(0x000000),
      emissiveIntensity: opts.emissive ?? 0,
    });
    matCache.set(key, m);
  }
  return m;
}

/** Warm studio light: sky/ground fill, a soft key light with shadows, and a cool rim. */
export function studioLights(scene: THREE.Scene, tier: Tier, opts: { key?: THREE.Vector3; size?: number; intensity?: number } = {}) {
  const hemi = new THREE.HemisphereLight(0xfff6ea, 0x8fa595, 1.35);
  scene.add(hemi);
  const key = new THREE.DirectionalLight(0xfff1e0, opts.intensity ?? 2.4);
  key.position.copy(opts.key ?? new THREE.Vector3(5, 9, 6));
  if (tier === 'high') {
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    const s = opts.size ?? 6;
    Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.5, far: 40 });
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 4;
  }
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xdbe4ff, 0.6);
  rim.position.set(-6, 4, -5);
  scene.add(rim);
  return { hemi, key, rim };
}

/** A soft round contact shadow drawn on a canvas texture (cheap, works on every tier). */
export function contactShadow(radius: number, opacity = 0.28) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grd.addColorStop(0, `rgba(20,30,25,${opacity})`);
  grd.addColorStop(1, 'rgba(20,30,25,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  return m;
}

/** Extruded brand lettering. Height = cap height in world units; origin at baseline-left. */
export function wordGeometry(word: keyof typeof glyphs, height: number, depth: number, bevel = 0.02) {
  const loader = new SVGLoader();
  const data = loader.parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${glyphs[word].d}"/></svg>`);
  const shapes = data.paths.flatMap((p) => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth: depth / height,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel / height,
    bevelSize: bevel / height,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.scale(height, height, height);
  geo.computeVertexNormals();
  return { geo, width: glyphs[word].width * height };
}

export const ease = {
  smooth: (x: number) => x * x * (3 - 2 * x),
  out: (x: number) => 1 - Math.pow(1 - x, 3),
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
};
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** progress of x within [a,b], clamped */
export const span = (x: number, a: number, b: number) => clamp01((x - a) / (b - a));

/** Seeded random so every visitor sees the same composition. */
export function rng(seed = 7) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Keep a subject framed as the view's aspect changes. */
export function fitDistance(camera: THREE.PerspectiveCamera, size: number, aspect: number, margin = 1.15) {
  const vfov = THREE.MathUtils.degToRad(camera.fov);
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
  const fov = Math.min(vfov, hfov);
  return (size * margin) / 2 / Math.tan(fov / 2);
}

export function disposeScene(scene: THREE.Scene) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
  });
}
