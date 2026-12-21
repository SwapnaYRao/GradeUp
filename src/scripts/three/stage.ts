// Grade UP 3D stage: mounts a small, self-contained WebGL view inside an element.
// Each view loads lazily, renders only while on screen, respects reduced motion,
// and leaves the element's HTML fallback in place if WebGL is unavailable.
import * as THREE from 'three';
import { ext } from './ext';

export type Tier = 'high' | 'low';

export interface ViewState {
  /** pointer inside the view, -1..1, damped */
  px: number;
  py: number;
  hover: boolean;
  /** element's journey through the viewport: 0 entering at the bottom, 1 leaving at the top */
  progress: number;
  /** external progress supplied by the page (e.g. a pinned scroll sequence) */
  ext: number;
  /** 0..1 build-in after first appearance */
  intro: number;
  /** drag rotation in radians, from pointer drag or buttons */
  drag: number;
}

export interface SceneContext {
  el: HTMLElement;
  renderer: THREE.WebGLRenderer;
  tier: Tier;
  reduced: boolean;
}

export interface SceneApp {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  update(dt: number, t: number, s: ViewState): void;
  resize?(aspect: number): void;
  dispose?(): void;
}

export type SceneFactory = (ctx: SceneContext) => SceneApp | Promise<SceneApp>;

export interface MountOptions {
  /** progress used for the single still frame when motion is reduced */
  staticProgress?: number;
  staticExt?: number;
  /** read external progress every frame */
  ext?: () => number;
  /** allow drag-to-rotate */
  draggable?: boolean;
  /** replace the element's own scroll position with an external progress (0–1) */
  progress?: () => number;
  /** when this returns false the scene keeps its last frame and stops drawing */
  active?: () => boolean;
}

let webglOK: boolean | null = null;
export function hasWebGL(): boolean {
  if (webglOK !== null) return webglOK;
  try {
    const c = document.createElement('canvas');
    webglOK = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    webglOK = false;
  }
  return webglOK;
}

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const deviceTier = (): Tier =>
  matchMedia('(max-width: 860px), (pointer: coarse)').matches || (navigator.hardwareConcurrency ?? 8) <= 4 ? 'low' : 'high';

const damp = THREE.MathUtils.damp;

export function mount(el: HTMLElement, load: () => Promise<{ default: SceneFactory }>, opts: MountOptions = {}) {
  if (!hasWebGL()) return;
  let started = false;
  const lazy = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting) && !started) {
        started = true;
        lazy.disconnect();
        start().catch((err) => console.warn('[grade-up 3d]', err));
      }
    },
    { rootMargin: '300px 0px' },
  );
  lazy.observe(el);

  async function start() {
    const reduced = reducedMotion();
    const tier = deviceTier();
    const { default: factory } = await load();

    const renderer = new THREE.WebGLRenderer({ antialias: tier === 'high', alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === 'high' ? 2 : 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = tier === 'high';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const canvas = renderer.domElement;
    canvas.className = 'gu3d-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);

    const app = await factory({ el, renderer, tier, reduced });
    const state: ViewState = { px: 0, py: 0, hover: false, progress: 0, ext: 0, intro: reduced ? 1 : 0, drag: 0 };
    const target = { px: 0, py: 0, drag: 0 };

    const resize = () => {
      const w = Math.max(1, el.clientWidth);
      const h = Math.max(1, el.clientHeight);
      renderer.setSize(w, h, false);
      app.camera.aspect = w / h;
      app.resize?.(w / h);
      app.camera.updateProjectionMatrix();
      if (reduced || !visible) renderStill();
    };

    const measureProgress = () => {
      if (opts.progress) {
        state.progress = damp(state.progress, opts.progress(), 4, 1 / 60);
        return;
      }
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      state.progress = THREE.MathUtils.clamp((vh - r.top) / (vh + r.height), 0, 1);
    };

    const renderStill = () => {
      state.progress = opts.staticProgress ?? 0.5;
      state.ext = opts.staticExt ?? opts.ext?.() ?? 1;
      state.intro = 1;
      app.update(0, 0, state);
      renderer.render(app.scene, app.camera);
    };

    // Pointer: subtle parallax and optional drag
    if (!reduced) {
      let dragging = false;
      let lastX = 0;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        target.px = ((e.clientX - r.left) / r.width) * 2 - 1;
        target.py = -(((e.clientY - r.top) / r.height) * 2 - 1);
        state.hover = true;
        if (dragging) {
          target.drag += (e.clientX - lastX) * 0.01;
          lastX = e.clientX;
        }
      });
      el.addEventListener('pointerleave', () => {
        target.px = 0;
        target.py = 0;
        state.hover = false;
        dragging = false;
      });
      if (opts.draggable) {
        el.addEventListener('pointerdown', (e) => {
          if ((e.target as HTMLElement).closest('button, a')) return;
          dragging = true;
          lastX = e.clientX;
          el.classList.add('dragging');
        });
        addEventListener('pointerup', () => {
          dragging = false;
          el.classList.remove('dragging');
        });
      }
    }
    // Keyboard-accessible rotation buttons: <button data-rotate="-1|1">
    el.querySelectorAll<HTMLButtonElement>('[data-rotate]').forEach((b) =>
      b.addEventListener('click', () => {
        target.drag += Number(b.dataset.rotate) * 0.6;
        if (reduced) {
          state.drag = target.drag;
          renderStill();
        }
      }),
    );

    let visible = true;
    const vis = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? false;
      if (visible && !reduced) loop();
    });

    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    el.classList.add('is-3d');

    if (reduced) {
      renderStill();
      return;
    }

    let raf = 0;
    let last = performance.now();
    const t0 = last;
    function loop() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }
    function frame(now: number) {
      if (!visible || document.hidden) return;
      if (opts.active && !opts.active()) {
        last = now;
        raf = requestAnimationFrame(frame);
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      measureProgress();
      state.px = damp(state.px, target.px, 4, dt);
      state.py = damp(state.py, target.py, 4, dt);
      state.drag = damp(state.drag, target.drag, 6, dt);
      state.intro = Math.min(1, state.intro + dt / 1.8);
      if (opts.ext) state.ext = damp(state.ext, opts.ext(), 5, dt);
      app.update(dt, (now - t0) / 1000, state);
      renderer.render(app.scene, app.camera);
      raf = requestAnimationFrame(frame);
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && visible) {
        last = performance.now();
        loop();
      }
    });
    vis.observe(el);
  }
}

/** Mount every [data-scene] element on the page. */
export function mountAll(registry: Record<string, () => Promise<{ default: SceneFactory }>>, extras: Record<string, MountOptions> = {}) {
  if (!hasWebGL()) {
    document.documentElement.classList.add('no-webgl');
    return;
  }
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((el) => {
    const name = el.dataset.scene!;
    const loader = registry[name];
    if (!loader) return;
    const o: MountOptions = { draggable: el.hasAttribute('data-draggable'), ...(extras[name] ?? {}) };
    // Page-provided hooks, named by data attributes and looked up each frame
    const { progressKey, activeKey, staticProgress, staticExt } = el.dataset;
    if (staticExt) o.staticExt = Number(staticExt);
    if (progressKey) o.progress = () => ext[progressKey]?.() ?? 0;
    if (activeKey) o.active = () => (ext[activeKey]?.() ?? 1) > 0;
    if (staticProgress) o.staticProgress = Number(staticProgress);
    const { extKey, extValue } = el.dataset;
    if (extKey) o.ext = () => ext[extKey]?.() ?? 0;
    if (extValue) {
      o.ext = () => Number(extValue);
      o.staticExt = Number(extValue);
    }
    mount(el, loader, o);
  });
}
