import * as THREE from "three";

// Shared plumbing for the 3D hero scenes: renderer setup, sizing, a render loop that
// pauses when the hero is off screen, and pointer tracking for parallax.

export const BRAND = {
  turquoise: "#49DFA9",
  darkTeal: "#005452",
  deepTeal: "#003F3D",
  teal: "#2E8787",
  yellow: "#FFCC33",
  white: "#FFFFFF",
};

export function createRenderer(container: HTMLElement): THREE.WebGLRenderer | null {
  try {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.setAttribute("aria-hidden", "true");
    container.prepend(canvas);
    return renderer;
  } catch {
    return null;
  }
}

export interface LoopOptions {
  container: HTMLElement;
  renderer: THREE.WebGLRenderer;
  reduce: boolean;
  resize: (w: number, h: number) => void;
  frame: (t: number, dt: number) => void;
}

// Runs frame() on every animation frame while the container is on screen.
// With reduced motion it draws one still frame after each resize instead.
export function startLoop({ container, renderer, reduce, resize, frame }: LoopOptions) {
  let raf = 0;
  let visible = true;
  let last = performance.now();
  let t = 0;

  const size = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    resize(w, h);
    if (reduce) frame(6, 0);
  };
  const ro = new ResizeObserver(size);
  ro.observe(container);
  size();

  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;
    frame(t, dt);
    if (visible) raf = requestAnimationFrame(tick);
  };
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !reduce && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
  });
  io.observe(container);
  if (!reduce) raf = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
  };
}

// Pointer position over an element, -1..1 on each axis, eased toward the latest value.
export function trackPointer(el: HTMLElement) {
  const state = { x: 0, y: 0, tx: 0, ty: 0, inside: false, ease: 0 };
  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    state.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
    state.inside = state.tx > -1.2 && state.tx < 1.2 && state.ty > -1.2 && state.ty < 1.2;
  };
  const onLeave = () => {
    state.tx = 0;
    state.ty = 0;
    state.inside = false;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  return {
    state,
    step(dt: number) {
      const k = 1 - Math.exp(-dt * 4);
      state.x += (state.tx - state.x) * k;
      state.y += (state.ty - state.y) * k;
      state.ease += ((state.inside ? 1 : 0) - state.ease) * k;
    },
    dispose() {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    },
  };
}

export function disposeScene(scene: THREE.Object3D) {
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    m.geometry?.dispose();
    const mat = m.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
    else mat?.dispose();
  });
}

// Places an HTML tag over a point in the scene, centered above it and kept inside the box.
const v = new THREE.Vector3();
export function placeTag(
  tag: HTMLElement,
  world: THREE.Vector3,
  camera: THREE.Camera,
  w: number,
  h: number,
  opts: { lift?: number; opacity?: number } = {},
) {
  v.copy(world).project(camera);
  const tw = tag.offsetWidth;
  const th = tag.offsetHeight;
  let x = ((v.x + 1) / 2) * w - tw / 2;
  let y = ((1 - v.y) / 2) * h - th - (opts.lift ?? 14);
  x = Math.min(Math.max(x, 4), w - tw - 4);
  y = Math.min(Math.max(y, 4), h - th - 4);
  tag.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  tag.style.opacity = String(opts.opacity ?? 1);
}

// The Chargent core: a turquoise coin with a white "C" and a dark teal center,
// the same mark as the classic hero, built in 3D.
export function makeCoreCoin() {
  const group = new THREE.Group();
  const basic = (c: string) => new THREE.MeshBasicMaterial({ color: c });

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.34, 72), [
    basic(BRAND.darkTeal),
    basic(BRAND.turquoise),
    basic(BRAND.turquoise),
  ]);
  disc.rotation.x = Math.PI / 2;
  group.add(disc);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.05, 8, 96), basic(BRAND.darkTeal));
  rim.position.z = 0.18;
  group.add(rim);

  // Dashed orbit ring on the coin face
  const ringPts: THREE.Vector3[] = [];
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    ringPts.push(new THREE.Vector3(Math.cos(a) * 1.48, Math.sin(a) * 1.48, 0));
    const b = a + (Math.PI * 2) / 48 / 3;
    ringPts.push(new THREE.Vector3(Math.cos(b) * 1.48, Math.sin(b) * 1.48, 0));
  }
  const ring = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(ringPts),
    new THREE.LineBasicMaterial({ color: BRAND.darkTeal, transparent: true, opacity: 0.55 }),
  );
  ring.position.z = 0.18;
  group.add(ring);

  // The C: a thick ring, open to the right
  const open = 0.62;
  const c = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.24, 16, 80, Math.PI * 2 - open * 2), basic(BRAND.white));
  c.rotation.z = open;
  c.position.z = 0.2;
  c.scale.z = 0.5;
  group.add(c);

  const center = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.2, 48), basic(BRAND.darkTeal));
  center.rotation.x = Math.PI / 2;
  center.position.z = 0.22;
  group.add(center);

  return {
    group,
    update(t: number) {
      ring.rotation.z = t * 0.26;
      const s = 1 + Math.sin(t * 2.2) * 0.08;
      center.scale.set(s, 1, s);
    },
  };
}
