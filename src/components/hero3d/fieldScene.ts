import * as THREE from "three";
import { BRAND, createRenderer, disposeScene, makeCoreCoin, placeTag, startLoop, trackPointer } from "./runtime";

// Option B, "Hex field": a hexagonal island of hexagonal cells that ripples like a
// live signal. Each package is a raised turquoise tower; yellow payment coins hop
// across the cells from every package into the floating Chargent coin at the center.
// At rest the field drifts very slowly; moving the pointer over it drives the motion,
// so the waves, coins and ripple only run as fast as the pointer moves.

const S = 0.5; // cell radius
const R = 8; // island radius in cells
const DIRS: [number, number][] = [
  [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1],
];
const STEPS = [BRAND.deepTeal, BRAND.darkTeal, BRAND.teal, BRAND.turquoise].map((c) => new THREE.Color(c));
const YELLOW = new THREE.Color(BRAND.yellow);

const hexDist = (q: number, r: number) => (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
const toXZ = (q: number, r: number) => ({ x: S * Math.sqrt(3) * (q + r / 2), z: S * 1.5 * r });

export function createFieldScene(container: HTMLElement, tags: HTMLElement[], reduce: boolean) {
  const renderer = createRenderer(container);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const target = new THREE.Vector3(0, 0.6, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 1.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2);
  sun.position.set(-5, 10, 7);
  scene.add(sun);

  // Cells, skipping the six package towers
  const pkgCells = DIRS.slice(0, tags.length).map(([dq, dr]) => ({ q: dq * 5, r: dr * 5 }));
  const isPkg = (q: number, r: number) => pkgCells.some((c) => c.q === q && c.r === r);
  const cells: { x: number; z: number; d: number }[] = [];
  for (let q = -R; q <= R; q++) {
    for (let r = Math.max(-R, -q - R); r <= Math.min(R, -q + R); r++) {
      if (isPkg(q, r)) continue;
      const { x, z } = toXZ(q, r);
      cells.push({ x, z, d: hexDist(q, r) });
    }
  }

  const cellGeo = new THREE.CylinderGeometry(S * 0.9, S * 0.9, 1, 6);
  cellGeo.translate(0, 0.5, 0);
  const cellMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const field = new THREE.InstancedMesh(cellGeo, cellMat, cells.length);
  field.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(field);
  const heights = new Float32Array(cells.length);

  // Package towers with a turquoise edge outline
  const towerMat = new THREE.MeshLambertMaterial({ color: BRAND.turquoise, flatShading: true });
  const edgeMat = new THREE.LineBasicMaterial({ color: BRAND.white });
  const towers = pkgCells.map(({ q, r }, i) => {
    const { x, z } = toXZ(q, r);
    const m = new THREE.Mesh(cellGeo, towerMat);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(cellGeo), edgeMat));
    m.position.set(x, 0, z);
    scene.add(m);
    return { mesh: m, x, z, phase: i * 1.1, top: new THREE.Vector3() };
  });

  const core = makeCoreCoin();
  core.group.scale.setScalar(0.62);
  scene.add(core.group);

  // Payment coins hopping from a tower to the core
  const coinGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.06, 28);
  const coinMat = new THREE.MeshBasicMaterial({ color: YELLOW });
  const coins = Array.from({ length: Math.max(6, tags.length * 2) }, (_, i) => {
    const m = new THREE.Mesh(coinGeo, coinMat);
    scene.add(m);
    return { m, from: i % Math.max(1, towers.length), f: (i * 0.37) % 1 };
  });

  const pointer = trackPointer(container);
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.5);
  const hit = new THREE.Vector3(9999, 0, 9999);
  const ndc = new THREE.Vector2();
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let W = 1;
  let H = 1;
  // Motion clock: creeps forward at rest, advances with pointer speed
  let clock = 0;
  let energy = 0;
  let lastX = 0;
  let lastY = 0;

  const heightAt = (x: number, z: number, d: number, t: number) => {
    const r = Math.hypot(x, z);
    const wave = Math.sin(r * 1.05 - t * 1.7) * 0.5 + 0.5;
    const swell = Math.sin(x * 0.45 + t * 0.6) * Math.cos(z * 0.5 - t * 0.45) * 0.5 + 0.5;
    let h = 0.18 + wave * 0.55 + swell * 0.35;
    const dp = (x - hit.x) ** 2 + (z - hit.z) ** 2;
    h += pointer.state.ease * energy * 1.3 * Math.exp(-dp / 2.4);
    if (d <= 1) h = 0.15; // landing pad under the core
    return h * Math.min(1, (R + 1 - d) / 2.2 + 0.25);
  };

  const stop = startLoop({
    container,
    renderer,
    reduce,
    resize(w, h) {
      W = w;
      H = h;
      camera.aspect = w / h;
      // On the wide layout, nudge the island right so it clears the headline column
      if (w / h > 1) camera.setViewOffset(w, h, -w * 0.07, 0, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    },
    frame(t, dt) {
      pointer.step(dt);
      const { tx, ty, inside } = pointer.state;
      const speed = dt > 0 && inside ? Math.min(3, Math.hypot(tx - lastX, ty - lastY) / dt) : 0;
      lastX = tx;
      lastY = ty;
      energy += (Math.min(1, speed * 0.8) - energy) * (1 - Math.exp(-dt * (speed > energy ? 6 : 1.5)));
      clock += dt * (0.12 + energy * 1.1);
      const intro = reduce ? 1 : Math.min(1, t / 1.8);
      const rise = 1 - Math.pow(1 - intro, 3);

      // Camera on a slow sway, pulled further back on narrow boxes so the island fits
      const narrow = Math.max(0, Math.min(1, 1.3 - camera.aspect));
      const fit = Math.max(1, 1.2 / Math.max(0.5, camera.aspect));
      const ang = Math.sin(clock * 0.12) * 0.22 + pointer.state.x * 0.12;
      const dist = 26.5 * fit * (1 - narrow * 0.12);
      camera.position.set(Math.sin(ang) * dist * 0.66, dist * (0.62 + narrow * 0.35 + pointer.state.y * 0.04), Math.cos(ang) * dist * 0.66);
      camera.lookAt(target);

      ndc.set(pointer.state.tx, -pointer.state.ty);
      ray.setFromCamera(ndc, camera);
      if (!ray.ray.intersectPlane(plane, hit)) hit.set(9999, 0, 9999);

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        // Cells rise from the center outward during the intro
        const local = Math.min(1, Math.max(0, rise * 1.6 - c.d / (R * 1.4)));
        const h = Math.max(0.02, heightAt(c.x, c.z, c.d, clock) * local);
        heights[i] = h;
        dummy.position.set(c.x, 0, c.z);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        field.setMatrixAt(i, dummy.matrix);
        const step = h < 0.45 ? 0 : h < 0.8 ? 1 : h < 1.15 ? 2 : 3;
        field.setColorAt(i, color.copy(STEPS[step]));
      }
      field.instanceMatrix.needsUpdate = true;
      if (field.instanceColor) field.instanceColor.needsUpdate = true;

      towers.forEach((tw, i) => {
        const h = (1.7 + Math.sin(clock * 1.3 + tw.phase) * 0.18) * rise;
        tw.mesh.scale.set(1, Math.max(0.02, h), 1);
        tw.top.set(tw.x, h, tw.z);
        placeTag(tags[i], tw.top, camera, W, H, { lift: 10, opacity: rise });
      });

      core.group.position.set(0, 2.1 + Math.sin(clock * 1.1) * 0.12, 0);
      core.group.quaternion.copy(camera.quaternion);
      core.group.rotateY(Math.sin(clock * 0.7) * 0.35);
      core.update(clock);

      coins.forEach((c) => {
        c.f += dt * (0.04 + energy * 0.3);
        if (c.f >= 1) {
          c.f = 0;
          c.from = (c.from + 1 + Math.floor(Math.random() * 2)) % towers.length;
        }
        const tw = towers[c.from];
        const vis = !reduce && intro >= 1 && c.f > 0 && towers.length > 0;
        c.m.visible = vis;
        if (!vis) return;
        const f = c.f;
        const x = tw.x * (1 - f);
        const z = tw.z * (1 - f);
        const base = f < 0.12 ? tw.top.y : f > 0.86 ? 0.15 + (core.group.position.y - 0.15) * ((f - 0.86) / 0.14) : heightAt(x, z, 2, clock);
        const hop = Math.abs(Math.sin(f * Math.PI * 4)) * 0.55;
        c.m.position.set(x, base + hop + 0.12, z);
        c.m.rotation.set(clock * 3, 0, f * 6);
      });

      renderer.render(scene, camera);
    },
  });

  return () => {
    stop();
    pointer.dispose();
    disposeScene(scene);
    renderer.dispose();
    renderer.domElement.remove();
  };
}
