import * as THREE from "three";

export function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const withGeo = child as { geometry?: THREE.BufferGeometry };
    if (withGeo.geometry) {
      withGeo.geometry.dispose();
    }
    const withMat = child as { material?: THREE.Material | THREE.Material[] };
    if (withMat.material) {
      const mats = Array.isArray(withMat.material)
        ? withMat.material
        : [withMat.material];
      mats.forEach((m) => m.dispose());
    }
  });
}

export function buildLandmark(i: number, hue: THREE.Color): THREE.Group {
  const g = new THREE.Group();
  g.position.set(15, 0, -95);

  const stone = new THREE.MeshStandardMaterial({
    color: 0x14171a,
    roughness: 0.9,
    metalness: 0.05,
    flatShading: true,
  });
  const metal = new THREE.MeshStandardMaterial({
    color: 0x272c31,
    roughness: 0.38,
    metalness: 0.85,
  });
  const glow = new THREE.MeshStandardMaterial({
    color: hue,
    emissive: hue,
    emissiveIntensity: 2.2,
    roughness: 0.5,
  });
  const glass = new THREE.MeshStandardMaterial({
    color: hue,
    emissive: hue,
    emissiveIntensity: 0.5,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.6,
  });
  const lineM = new THREE.LineBasicMaterial({
    color: hue,
    transparent: true,
    opacity: 0.85,
  });

  const M = (
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    parent: THREE.Object3D = g,
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };

  const ticks: Array<(t: number) => void> = [];

  switch (i) {
    case 0: {
      M(new THREE.CylinderGeometry(8, 11, 3, 9), stone, 0, -1.2, 0);
      M(new THREE.DodecahedronGeometry(2.6), stone, -9, 0, 3).scale.set(
        1,
        0.6,
        1,
      );
      M(new THREE.DodecahedronGeometry(1.8), stone, 8, -0.2, -2).scale.set(
        1.3,
        0.7,
        1,
      );
      M(new THREE.DodecahedronGeometry(1.2), stone, 13, -0.3, 4);
      M(new THREE.BoxGeometry(1.6, 19, 1.6), stone, 0, 9.5, 0);
      M(new THREE.BoxGeometry(1.75, 0.3, 1.75), glow, 0, 14, 0);
      M(new THREE.BoxGeometry(1.75, 0.3, 1.75), glow, 0, 19.1, 0);
      const r = M(new THREE.TorusGeometry(3.4, 0.07, 8, 96), glow, 0, 23, 0);
      r.rotation.x = Math.PI / 2;
      ticks.push((t) => {
        r.position.y = 23 + Math.sin(t * 0.8) * 0.4;
        r.rotation.z = t * 0.2;
      });
      break;
    }
    case 1: {
      M(new THREE.BoxGeometry(26, 1.2, 12), stone, 0, -0.2, 0);
      const cols: ReadonlyArray<readonly [number, number]> = [
        [-8, 14],
        [-3, 22],
        [3, 17],
        [8.5, 11],
      ];
      cols.forEach(([x, h]) => {
        const geo = new THREE.BoxGeometry(
          2.6,
          h,
          2.6,
          1,
          Math.max(2, Math.round(h / 2.6)),
          1,
        );
        const w = new THREE.LineSegments(
          new THREE.WireframeGeometry(geo),
          lineM,
        );
        w.position.set(x, h / 2 + 0.4, 0);
        g.add(w);
        geo.dispose();
        M(new THREE.BoxGeometry(1.2, h, 1.2), metal, x, h / 2 + 0.4, 0);
        M(new THREE.BoxGeometry(2.8, 0.25, 2.8), glow, x, h + 0.5, 0);
      });
      const arm = new THREE.Group();
      arm.position.set(-3, 22.8, 0);
      g.add(arm);
      M(new THREE.BoxGeometry(18, 0.35, 0.35), glow, 5, 0, 0, arm);
      M(new THREE.BoxGeometry(0.06, 6, 0.06), metal, 12, -3, 0, arm);
      ticks.push((t) => {
        arm.rotation.y = Math.sin(t * 0.25) * 0.9;
      });
      break;
    }
    case 2: {
      M(new THREE.CylinderGeometry(4, 6, 2, 7), stone, 0, -0.8, 0);
      const cr = M(new THREE.OctahedronGeometry(3.2, 0), glass, 0, 12, 0);
      cr.scale.set(1, 1.9, 1);
      const tori = [6, 8.6, 11.4].map((r) =>
        M(new THREE.TorusGeometry(r, 0.13, 8, 128), glow, 0, 12, 0),
      );
      const shards: Array<{
        s: THREE.Mesh;
        r: number;
        a: number;
        y: number;
        sp: number;
      }> = [];
      for (let k = 0; k < 9; k++) {
        shards.push({
          s: M(new THREE.TetrahedronGeometry(0.6 + Math.random() * 0.6), glass),
          r: 14 + Math.random() * 4,
          a: Math.random() * 6.28,
          y: 6 + Math.random() * 12,
          sp: 0.1 + Math.random() * 0.15,
        });
      }
      ticks.push((t) => {
        cr.rotation.y = t * 0.3;
        tori.forEach((m, k) =>
          m.rotation.set(
            k * 0.7 + 0.4 + t * 0.05 * (k + 1),
            k * 1.1 + t * 0.04 * (k + 1),
            0,
          ),
        );
        shards.forEach((o) => {
          const a = o.a + t * o.sp;
          o.s.position.set(
            Math.cos(a) * o.r,
            o.y + Math.sin(t + o.a) * 0.6,
            Math.sin(a) * o.r * 0.6,
          );
          o.s.rotation.set(t * 0.5, t * 0.3, 0);
        });
      });
      break;
    }
    case 3: {
      M(new THREE.CylinderGeometry(9, 12, 2.4, 8), stone, 0, -1, 0);
      const slabs: THREE.Group[] = [];
      for (let k = 0; k < 6; k++) {
        const sg = new THREE.Group();
        sg.position.y = 1.2 + k * 2.6;
        g.add(sg);
        const w = 11 - k * 1.1;
        const d = 7 - k * 0.6;
        M(new THREE.BoxGeometry(w, 1.8, d), metal, 0, 0, 0, sg);
        M(
          new THREE.BoxGeometry(w + 0.06, 0.12, d + 0.06),
          glow,
          0,
          -0.95,
          0,
          sg,
        );
        slabs.push(sg);
      }
      const core = M(new THREE.BoxGeometry(0.8, 6, 0.8), glow, 0, 19, 0);
      ticks.push((t) => {
        slabs.forEach((s, k) => {
          s.rotation.y = Math.sin(t * 0.3 + k * 0.6) * 0.35 * (k % 2 ? 1 : -1);
        });
        core.rotation.y = t * 0.6;
      });
      break;
    }
    case 4: {
      M(new THREE.CylinderGeometry(6, 9, 2.4, 6), stone, 0, -1, 0);
      M(new THREE.CylinderGeometry(0.35, 2.8, 36, 6), metal, 0, 18, 0);
      for (let k = 0; k < 3; k++) {
        const f = M(new THREE.BoxGeometry(0.3, 11, 5), metal, 0, 5.5, 0);
        f.rotation.y = (k * Math.PI * 2) / 3;
        f.translateZ(3.2);
      }
      const tip = M(new THREE.OctahedronGeometry(0.9), glow, 0, 37, 0);
      const ring = M(new THREE.TorusGeometry(4.2, 0.22, 8, 96), glow, 0, 4, 0);
      ring.rotation.x = Math.PI / 2;
      ticks.push((t) => {
        const k = (t * 0.12) % 1;
        ring.position.y = 3 + k * 30;
        const s = 1 - k * 0.75;
        ring.scale.set(s, s, 1);
        tip.rotation.y = t;
      });
      break;
    }
    case 5: {
      const cl = new THREE.Group();
      cl.position.y = 13;
      g.add(cl);
      const core = M(
        new THREE.IcosahedronGeometry(3.4, 1),
        new THREE.MeshStandardMaterial({
          color: 0x2a0c0a,
          emissive: hue,
          emissiveIntensity: 0.55,
          roughness: 0.3,
          metalness: 0.6,
          flatShading: true,
        }),
        0,
        0,
        0,
        cl,
      );
      const nodes: THREE.Vector3[] = [];
      for (let k = 0; k < 18; k++) {
        const v = new THREE.Vector3()
          .randomDirection()
          .multiplyScalar(8 + Math.random() * 7);
        v.y *= 0.6;
        M(
          new THREE.IcosahedronGeometry(0.45 + Math.random() * 0.35, 0),
          glow,
          v.x,
          v.y,
          v.z,
          cl,
        );
        nodes.push(v);
      }
      const pts: THREE.Vector3[] = [];
      nodes.forEach((v, k) => {
        if (k % 3 === 0) pts.push(new THREE.Vector3(), v);
        nodes
          .map((w, j) => ({ j, d: w.distanceTo(v) }))
          .filter((o) => o.j !== k)
          .sort((a, b) => a.d - b.d)
          .slice(0, 2)
          .forEach((o) => {
            const targetNode = nodes[o.j];
            if (targetNode) pts.push(v, targetNode);
          });
      });
      lineM.opacity = 0.5;
      cl.add(
        new THREE.LineSegments(
          new THREE.BufferGeometry().setFromPoints(pts),
          lineM,
        ),
      );
      M(new THREE.CylinderGeometry(0.08, 0.08, 13, 6), metal, 0, 6.5, 0);
      ticks.push((t) => {
        cl.rotation.y = t * 0.08;
        core.rotation.x = t * 0.2;
        cl.position.y = 13 + Math.sin(t * 0.5) * 0.5;
      });
      break;
    }
    case 6: {
      M(new THREE.TorusGeometry(17, 0.9, 16, 160, Math.PI), metal);
      M(new THREE.TorusGeometry(17, 0.18, 8, 160, Math.PI), glow, 0, 0, 0.95);
      const halo = M(new THREE.TorusGeometry(5, 0.1, 8, 128), glow, 0, 24, 0);
      halo.rotation.x = Math.PI / 2;
      const crystalDefs: ReadonlyArray<readonly [number, number, number, number]> =
        [
          [0, 4, 0, 3.2],
          [-3.5, 2.4, 1, 2],
          [3, 2, -1, 1.7],
          [1.2, 1.5, 2.5, 1.1],
        ];
      const crystals = crystalDefs.map(([x, y, z, s]) => {
        const c = M(new THREE.OctahedronGeometry(s, 0), glass, x, y, z);
        c.scale.y = 2.2;
        return c;
      });
      M(new THREE.CylinderGeometry(6, 8, 1.6, 10), stone, 0, -0.6, 0);
      ticks.push((t) => {
        halo.position.y = 24 + Math.sin(t * 0.6) * 0.6;
        halo.rotation.z = t * 0.15;
        crystals.forEach((c, k) => {
          c.rotation.y = t * 0.2 * (k % 2 ? 1 : -1);
        });
      });
      break;
    }
  }

  g.userData.tick = (t: number) => ticks.forEach((f) => f(t));
  return g;
}

