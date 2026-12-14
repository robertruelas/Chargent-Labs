import * as THREE from "three";
import { BRAND, createRenderer, disposeScene, makeCoreCoin, placeTag, startLoop, trackPointer } from "./runtime";

// Option A, "Orbit": the Labs hexagon as a solid 3D frame around the Chargent coin,
// with every package orbiting it on a tilted ring. Each package sends yellow
// payment dots down its trace into the core. The whole piece tilts toward the pointer.

function hexPoints(r: number) {
  return Array.from({ length: 6 }, (_, k) => {
    const a = Math.PI / 2 + (k * Math.PI) / 3;
    return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
  });
}

export function createOrbitScene(container: HTMLElement, tags: HTMLElement[], reduce: boolean) {
  const renderer = createRenderer(container);
  if (!renderer) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0, 17);

  const root = new THREE.Group();
  scene.add(root);

  // Hexagon frame: white face, turquoise sides
  const outer = new THREE.Shape(hexPoints(3.35));
  outer.holes.push(new THREE.Path(hexPoints(2.95)));
  const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.5, bevelEnabled: false });
  frameGeo.translate(0, 0, -0.25);
  const hexFrame = new THREE.Mesh(frameGeo, [
    new THREE.MeshBasicMaterial({ color: BRAND.white }),
    new THREE.MeshBasicMaterial({ color: BRAND.turquoise }),
  ]);
  root.add(hexFrame);

  // Dashed inner hexagon and a thin outer one, like the logo
  const dashed = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(hexPoints(2.7).map((p) => new THREE.Vector3(p.x, p.y, 0))),
    new THREE.LineDashedMaterial({ color: BRAND.turquoise, dashSize: 0.22, gapSize: 0.16, transparent: true, opacity: 0.6 }),
  );
  dashed.computeLineDistances();
  root.add(dashed);

  const halo = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(hexPoints(3.95).map((p) => new THREE.Vector3(p.x, p.y, 0))),
    new THREE.LineBasicMaterial({ color: BRAND.turquoise, transparent: true, opacity: 0.35 }),
  );
  root.add(halo);

  // Brackets between the hexagons, at each corner
  const bracketGeo = new THREE.BoxGeometry(0.12, 0.42, 0.12);
  const bracketMat = new THREE.MeshBasicMaterial({ color: BRAND.white });
  hexPoints(3.65).forEach((p) => {
    const b = new THREE.Mesh(bracketGeo, bracketMat);
    b.position.set(p.x, p.y, 0);
    b.rotation.z = Math.atan2(p.y, p.x);
    halo.add(b);
  });

  const core = makeCoreCoin();
  root.add(core.group);

  // Orbit of package nodes
  const orbit = new THREE.Group();
  orbit.rotation.set(1.18, 0, -0.32);
  root.add(orbit);
  const ORBIT_R = 5.2;
  const orbitPts = Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * ORBIT_R, Math.sin(a) * ORBIT_R, 0);
  });
  orbit.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(orbitPts),
      new THREE.LineBasicMaterial({ color: BRAND.turquoise, transparent: true, opacity: 0.4 }),
    ),
  );

  const nodeGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.34, 6);
  const nodeEdges = new THREE.EdgesGeometry(nodeGeo);
  const nodeMat = new THREE.MeshBasicMaterial({ color: BRAND.deepTeal });
  const nodeLineMat = new THREE.LineBasicMaterial({ color: BRAND.turquoise });
  const traceMat = new THREE.LineBasicMaterial({ color: BRAND.turquoise, transparent: true, opacity: 0.7 });
  const pulseGeo = new THREE.SphereGeometry(0.12, 16, 12);
  const pulseMat = new THREE.MeshBasicMaterial({ color: BRAND.yellow });

  const nodes = tags.map((_, i) => {
    const mesh = new THREE.Mesh(nodeGeo, nodeMat);
    mesh.add(new THREE.LineSegments(nodeEdges, nodeLineMat));
    orbit.add(mesh);
    const traceGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const trace = new THREE.Line(traceGeo, traceMat);
    root.add(trace);
    const pulse = new THREE.Mesh(pulseGeo, pulseMat);
    root.add(pulse);
    return { mesh, trace, pulse, phase: i / Math.max(1, tags.length), world: new THREE.Vector3() };
  });

  // Drifting square particles for depth
  const COUNT = 420;
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 26;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
    pos[i * 3 + 2] = -14 + Math.random() * 24;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const dust = new THREE.Points(
    dustGeo,
    new THREE.PointsMaterial({ color: BRAND.turquoise, size: 0.06, transparent: true, opacity: 0.55 }),
  );
  scene.add(dust);

  const pointer = trackPointer(container);
  const local = new THREE.Vector3();
  const coreWorld = new THREE.Vector3();
  let W = 1;
  let H = 1;

  const stop = startLoop({
    container,
    renderer,
    reduce,
    resize(w, h) {
      W = w;
      H = h;
      camera.aspect = w / h;
      // Keep the orbit in frame on narrow boxes
      camera.position.z = w / h < 1 ? 16 / Math.max(0.62, w / h) : 15.5;
      camera.updateProjectionMatrix();
    },
    frame(t, dt) {
      pointer.step(dt);
      const intro = reduce ? 1 : Math.min(1, t / 1.6);
      const eased = 1 - Math.pow(1 - intro, 3);

      root.rotation.y = pointer.state.x * 0.38 + Math.sin(t * 0.35) * 0.12;
      root.rotation.x = pointer.state.y * 0.26 + Math.sin(t * 0.27) * 0.05;
      root.scale.setScalar(0.6 + eased * 0.4);

      hexFrame.rotation.y = Math.sin(t * 0.5) * 0.45;
      hexFrame.rotation.x = Math.cos(t * 0.37) * 0.18;
      dashed.rotation.z = -t * 0.08;
      halo.rotation.z = t * 0.05;
      core.group.rotation.y = Math.sin(t * 0.8) * 0.3;
      core.update(t);

      orbit.rotation.z = -0.32 + t * 0.09;
      core.group.getWorldPosition(coreWorld);
      root.updateMatrixWorld();

      nodes.forEach((n, i) => {
        const a = (i / nodes.length) * Math.PI * 2;
        n.mesh.position.set(Math.cos(a) * ORBIT_R, Math.sin(a) * ORBIT_R, 0);
        n.mesh.rotation.y = t * 0.8 + i;
        n.mesh.updateMatrixWorld();
        n.mesh.getWorldPosition(n.world);

        // Trace from node into the coin edge, in root space
        local.copy(n.world);
        root.worldToLocal(local);
        const end = local.clone().setLength(1.8);
        const attr = n.trace.geometry.getAttribute("position") as THREE.BufferAttribute;
        const start = local.clone().lerp(end, 1 - eased);
        attr.setXYZ(0, start.x, start.y, start.z);
        attr.setXYZ(1, end.x, end.y, end.z);
        attr.needsUpdate = true;

        const f = (t * 0.42 + n.phase) % 1;
        n.pulse.visible = !reduce && intro >= 1;
        n.pulse.position.copy(local).lerp(end, f);

        // Tags ride on their nodes and dim when the node passes behind the core
        const behind = n.world.z < coreWorld.z - 0.4;
        placeTag(tags[i], n.world, camera, W, H, { lift: 16, opacity: eased * (behind ? 0.55 : 1) });
        tags[i].style.zIndex = behind ? "1" : "3";
      });

      const p = dustGeo.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < COUNT; i++) {
        let z = p.getZ(i) + dt * 1.2;
        if (z > 10) z = -14;
        p.setZ(i, z);
      }
      p.needsUpdate = true;
      dust.rotation.z = t * 0.01;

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
