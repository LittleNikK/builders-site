import * as THREE from "three";
import { buildLandmark, disposeObject3D } from "./landmarks";
import { ATM_F, ATM_V, PLANET_F, PLANET_V, SKY_F, SKY_V, WATER_F, WATER_V } from "./shaders";
import type { EngineDebugInfo, WorldConfig, WorldEngine, WorldLayout } from "./types";

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const wrap = (a: number) => {
  let out = a;
  while (out > Math.PI) out -= Math.PI * 2;
  while (out < -Math.PI) out += Math.PI * 2;
  return out;
};

interface AnimEntry {
  t0: number;
  ms: number;
  fn: (k: number, dt: number) => void;
  res: () => void;
}

interface BuoyUserData {
  lamp: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
  ring: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  sel: boolean;
  base: THREE.Vector3;
}

export type { EngineDebugInfo, WorldConfig, WorldEngine, WorldLayout };

export async function createWorld(
  container: HTMLElement,
  cfg: WorldConfig,
): Promise<WorldEngine> {
  const { Vector3, Color } = THREE;
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const cv = renderer.domElement;
  cv.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab";
  container.appendChild(cv);

  let W = 1;
  let H = 1;
  const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 4000);

  const oceans = cfg.oceans.map((o) => ({
    ...o,
    hueC: new Color(o.hue),
    env: {
      deep: new Color(o.deep),
      horizon: new Color(o.horizon),
      zenith: new Color(o.zenith),
      sun: new Color(o.sun),
    },
  }));

  const ll = (lat: number, lon: number) => {
    const a = (lat * Math.PI) / 180;
    const b = (lon * Math.PI) / 180;
    return new Vector3(
      Math.cos(a) * Math.sin(b),
      Math.sin(a),
      Math.cos(a) * Math.cos(b),
    );
  };
  const centers = oceans.map((o) => ll(o.lat, o.lon));
  const RED = new Color("#ff1a0a");
  const GREY = new Color("#59636b");
  const AMBER = new Color("#ffb02e");
  const WHITE = new Color("#ffffff");

  // ---------- WORLD ----------
  const world = new THREE.Scene();
  world.background = new Color("#03060a");
  const tiltG = new THREE.Group();
  world.add(tiltG);
  const globe = new THREE.Group();
  tiltG.add(globe);

  const tl = new THREE.TextureLoader();
  const textureFiles = [
    "earth_night_4096.jpg",
    "earth_day_4096.jpg",
    "earth_specular_2048.jpg",
    "earth_bump_roughness_clouds_4096.jpg",
  ] as const;

  let loadedTextures: THREE.Texture[] = [];
  try {
    loadedTextures = await Promise.all(
      textureFiles.map((f) => tl.loadAsync(`/textures/earth/${f}`)),
    );
  } catch (err) {
    renderer.dispose();
    cv.remove();
    throw err;
  }

  const [tN, tD, tS, tB] = loadedTextures;
  if (!tN || !tD || !tS || !tB) {
    renderer.dispose();
    cv.remove();
    throw new Error("Failed to load required Earth textures");
  }

  const aniso = renderer.capabilities.getMaxAnisotropy();
  [tN, tD].forEach((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = aniso;
  });
  tS.anisotropy = aniso;
  tB.anisotropy = aniso;

  const pU = {
    uTime: { value: 0 },
    uCenters: { value: centers },
    uColors: { value: oceans.map((o) => o.hueC) },
    uState: { value: [0, 0, 0, 0, 0, 0, 0] },
    uHover: { value: -1 },
    uSel: { value: -1 },
    uLight: { value: new Vector3(-0.95, 0.2, -0.45).normalize() },
    uNight: { value: tN },
    uDay: { value: tD },
    uSpec: { value: tS },
    uBRC: { value: tB },
  };

  const planet = new THREE.Mesh(
    new THREE.SphereGeometry(1, 128, 96),
    new THREE.ShaderMaterial({
      uniforms: pU,
      vertexShader: PLANET_V,
      fragmentShader: PLANET_F,
    }),
  );
  planet.rotation.y = -Math.PI / 2;
  globe.add(planet);

  const atmU = {
    uC: { value: new Color("#3d82ff") },
    uCenter: { value: new Vector3() },
    uR: { value: 1.075 },
  };
  const atm = new THREE.Mesh(
    new THREE.SphereGeometry(1.075, 64, 48),
    new THREE.ShaderMaterial({
      uniforms: atmU,
      vertexShader: ATM_V,
      fragmentShader: ATM_F,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  tiltG.add(atm);

  const rings: Array<THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>> =
    [];
  const pulses: Array<
    THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>
  > = [];
  const beacons: Array<
    THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>
  > = [];

  centers.forEach((c) => {
    const mk = (r0: number, r1: number) => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(r0, r1, 64),
        new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.6,
          side: THREE.DoubleSide,
          depthWrite: false,
        }),
      );
      m.position.copy(c).multiplyScalar(1.004);
      m.lookAt(c.clone().multiplyScalar(2));
      globe.add(m);
      return m;
    };
    rings.push(mk(0.05, 0.058));
    const p = mk(0.05, 0.056);
    p.visible = false;
    pulses.push(p);
    const l = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([
        c.clone(),
        c.clone().multiplyScalar(1.09),
      ]),
      new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.5,
      }),
    );
    l.visible = false;
    globe.add(l);
    beacons.push(l);
  });

  const circle = (r: number, seg = 256) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      pts.push(new Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  };
  const orbitA = new THREE.LineLoop(
    circle(1.5),
    new THREE.LineBasicMaterial({
      color: 0x9fb3c0,
      transparent: true,
      opacity: 0.16,
    }),
  );
  orbitA.rotation.set(0.36, 0, 0.2);
  orbitA.visible = false;
  world.add(orbitA);
  const orbitB = new THREE.LineLoop(
    circle(1.82),
    new THREE.LineBasicMaterial({
      color: 0x9fb3c0,
      transparent: true,
      opacity: 0.07,
    }),
  );
  orbitB.rotation.set(-0.5, 0, -0.32);
  orbitB.visible = false;
  world.add(orbitB);
  const sat = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.018, 0.018),
    new THREE.MeshBasicMaterial({ color: 0xffffff }),
  );
  orbitA.add(sat);

  let stars: THREE.Points;
  {
    const n = 2600;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const v = new Vector3()
        .randomDirection()
        .multiplyScalar(60 + Math.random() * 40);
      pos.set([v.x, v.y, v.z], i * 3);
      const b = 0.25 + Math.random() * 0.75;
      col.set([b, b, b * 1.05], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    stars = new THREE.Points(
      g,
      new THREE.PointsMaterial({
        size: 1.5,
        sizeAttenuation: false,
        vertexColors: true,
        transparent: true,
        opacity: 0.8,
        depthWrite: false,
      }),
    );
    world.add(stars);
  }

  // network: city lights, arcs, travelling pulses, journey route
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const g = c.getContext("2d");
    if (g) {
      const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.22, "rgba(255,225,170,.85)");
      gr.addColorStop(1, "rgba(255,170,70,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 64, 64);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();

  const arcPts = (a: THREE.Vector3, b: THREE.Vector3, n = 72) => {
    const ang = a.angleTo(b);
    const lift = 0.03 + ang * 0.11;
    const pts: THREE.Vector3[] = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      pts.push(
        a
          .clone()
          .lerp(b, t)
          .normalize()
          .multiplyScalar(1.003 + lift * Math.sin(Math.PI * t)),
      );
    }
    return pts;
  };

  const CITIES: ReadonlyArray<readonly [number, number]> = [
    [40.7, -74],
    [51.5, -0.1],
    [6.5, 3.4],
    [30, 31.2],
    [25.2, 55.3],
    [19, 72.8],
    [1.35, 103.8],
    [35.7, 139.7],
    [-33.9, 151.2],
    [-23.5, -46.6],
    [34, -118.2],
    [-1.3, 36.8],
    [-26.2, 28],
    [55.7, 37.6],
    [37.5, 127],
    [19.4, -99.1],
    [-12, -77],
    [-6.2, 106.8],
    [41, 29],
    [48.8, 2.3],
    [43.6, -79.4],
    [22.3, 114.2],
    [13.7, 100.5],
    [-34.6, -58.4],
    [64.1, -21.9],
  ];
  const cityV = CITIES.map(([a, b]) => ll(a, b));
  const PAIRS: ReadonlyArray<readonly [number, number]> = [
    [0, 1],
    [1, 19],
    [19, 13],
    [1, 3],
    [3, 4],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 14],
    [14, 21],
    [6, 8],
    [0, 9],
    [9, 23],
    [0, 10],
    [10, 7],
    [2, 12],
    [2, 11],
    [11, 4],
    [0, 15],
    [15, 16],
    [1, 24],
    [24, 0],
    [20, 0],
    [18, 13],
    [17, 8],
    [22, 6],
    [3, 2],
    [10, 20],
    [21, 7],
    [12, 9],
    [2, 9],
    [5, 11],
  ];

  const netArcs = PAIRS.map(([a, b]) => {
    const va = cityV[a];
    const vb = cityV[b];
    if (!va || !vb) return [];
    return arcPts(va, vb);
  });
  const netMat = new THREE.LineBasicMaterial({
    color: 0xffb24d,
    transparent: true,
    opacity: 0.3,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  netArcs.forEach((pts) =>
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), netMat)),
  );
  globe.add(
    new THREE.Points(
      new THREE.BufferGeometry().setFromPoints(
        cityV.map((v) => v.clone().multiplyScalar(1.004)),
      ),
      new THREE.PointsMaterial({
        map: glowTex,
        size: 18,
        sizeAttenuation: false,
        color: 0xffc46a,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );

  const PN = 28;
  const pulseGeo = new THREE.BufferGeometry();
  const pulsePos = new Float32Array(PN * 3);
  pulseGeo.setAttribute("position", new THREE.BufferAttribute(pulsePos, 3));
  const pulseState = Array.from({ length: PN }, () => ({
    a: Math.floor(Math.random() * netArcs.length),
    t: Math.random(),
    s: 0.12 + Math.random() * 0.22,
  }));
  globe.add(
    new THREE.Points(
      pulseGeo,
      new THREE.PointsMaterial({
        map: glowTex,
        size: 11,
        sizeAttenuation: false,
        color: 0xffe2a8,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );

  const journey: Array<{
    l: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
    pts: THREE.Vector3[];
    on: boolean;
  }> = [];
  for (let i = 0; i < 6; i++) {
    const cA = centers[i];
    const cB = centers[i + 1];
    if (!cA || !cB) continue;
    const pts = arcPts(cA, cB, 120);
    const m = new THREE.LineBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.15,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), m);
    globe.add(l);
    journey.push({ l, pts, on: false });
  }
  const jGeo = new THREE.BufferGeometry();
  const jPos = new Float32Array(6 * 3);
  jGeo.setAttribute("position", new THREE.BufferAttribute(jPos, 3));
  globe.add(
    new THREE.Points(
      jGeo,
      new THREE.PointsMaterial({
        map: glowTex,
        size: 20,
        sizeAttenuation: false,
        color: 0xffffff,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    ),
  );

  const along = (
    pts: THREE.Vector3[],
    t: number,
    out: Float32Array,
    k: number,
  ) => {
    if (pts.length === 0) return;
    const tc = clamp(t, 0, 1);
    const f = tc * (pts.length - 1);
    const i0 = Math.floor(f);
    const i1 = Math.min(i0 + 1, pts.length - 1);
    const u = f - i0;
    const p0 = pts[i0];
    const p1 = pts[i1];
    if (!p0 || !p1) return;
    out[k * 3] = lerp(p0.x, p1.x, u);
    out[k * 3 + 1] = lerp(p0.y, p1.y, u);
    out[k * 3 + 2] = lerp(p0.z, p1.z, u);
  };

  // ---------- SEA ----------
  const sea = new THREE.Scene();
  const env = {
    deep: new Color(),
    horizon: new Color(),
    zenith: new Color(),
    sun: new Color(),
    hue: new Color(),
  };
  const seaFog = new THREE.Fog(0x000000, 30, 300);
  sea.fog = seaFog;
  const sU = {
    uTime: { value: 0 },
    uTravel: { value: 0 },
    uAmp: { value: 1 },
    uDeep: { value: env.deep },
    uHorizon: { value: env.horizon },
    uZenith: { value: env.zenith },
    uSunCol: { value: env.sun },
    uHue: { value: env.hue },
    uSunDir: { value: new Vector3(0.25, 0.12, -1).normalize() },
    uAurora: { value: 0 },
    uGrid: { value: 1 },
  };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(1500, 48, 24),
    new THREE.ShaderMaterial({
      uniforms: sU,
      vertexShader: SKY_V,
      fragmentShader: SKY_F,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  sky.renderOrder = -1;
  sea.add(sky);

  const waterGeo = new THREE.PlaneGeometry(700, 700, 240, 240);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(
    waterGeo,
    new THREE.ShaderMaterial({
      uniforms: sU,
      vertexShader: WATER_V,
      fragmentShader: WATER_F,
    }),
  );
  water.position.z = -200;
  sea.add(water);

  const hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1.1);
  sea.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1.8);
  sun.position.set(20, 30, -60);
  sea.add(sun);

  const portal = new THREE.Group();
  {
    const m1 = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      fog: false,
    });
    portal.add(new THREE.Mesh(new THREE.TorusGeometry(7, 0.16, 16, 160), m1));
    const m2 = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
      fog: false,
    });
    portal.add(new THREE.Mesh(new THREE.TorusGeometry(8, 0.05, 8, 160), m2));
    for (let i = 0; i < 36; i++) {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.7, 0.08), m2);
      const a = (i / 36) * Math.PI * 2;
      t.position.set(Math.cos(a) * 8.8, Math.sin(a) * 8.8, 0);
      t.rotation.z = a + Math.PI / 2;
      portal.add(t);
    }
  }
  portal.visible = false;
  sea.add(portal);

  const BASE_POS = new Vector3(0, 5, 8);
  const BASE_TGT = new Vector3(0, 0.6, -60);
  let curOcean = 0;
  let landmark: THREE.Group | null = null;
  let buoys: THREE.Group[] = [];
  let route: THREE.Line<THREE.BufferGeometry, THREE.LineDashedMaterial> | null =
    null;
  let msKey = "";
  let buoySink = 0;
  let speed = 0.4;
  let camScript: { pos: THREE.Vector3; tgt: THREE.Vector3 } | null = null;
  let buoyAlpha = 1;
  const buoyGroup = new THREE.Group();
  sea.add(buoyGroup);

  function applyEnv(ia: number, ib: number, k: number) {
    const A = oceans[ia];
    const B = oceans[ib];
    if (!A || !B) return;
    env.deep.lerpColors(A.env.deep, B.env.deep, k);
    env.horizon.lerpColors(A.env.horizon, B.env.horizon, k);
    env.zenith.lerpColors(A.env.zenith, B.env.zenith, k);
    env.sun.lerpColors(A.env.sun, B.env.sun, k);
    env.hue.lerpColors(A.hueC, B.hueC, k);
    sU.uAmp.value = lerp(A.amp, B.amp, k);
    sU.uAurora.value = lerp(A.aurora, B.aurora, k);
    seaFog.color.copy(env.horizon);
    hemi.color.copy(env.zenith).lerp(WHITE, 0.25);
    hemi.groundColor.copy(env.deep);
    sun.color.copy(env.sun);
  }

  const buoyPos = (i: number, n: number) => {
    // Fan the buoys out left→right across the view (camera sits at x=0
    // looking down -z) instead of lining them up along the view axis, where
    // the far ones hid behind the near ones and their labels stacked.
    // Alternate buoys are staggered back a little so labels never share a row.
    const t = n > 1 ? i / (n - 1) : 0.5;
    const spread = Math.min(20, 5 + n * 2.6);
    return new Vector3(
      -spread / 2 + spread * t,
      0,
      -13 - 12 * t - (i % 2 ? 6 : 0),
    );
  };

  function makeBuoy(): THREE.Group {
    const g = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({
      color: 0x2a3036,
      roughness: 0.4,
      metalness: 0.8,
    });
    const f = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.55, 0.35, 16),
      metal,
    );
    f.position.y = 0.05;
    g.add(f);
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8),
      metal,
    );
    pole.position.y = 1.2;
    g.add(pole);
    const lamp = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.3),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0xffffff,
        emissiveIntensity: 1,
      }),
    );
    lamp.position.y = 2.5;
    g.add(lamp);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.8, 0.9, 48),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.15;
    g.add(ring);
    const ud: BuoyUserData = { lamp, ring, sel: false, base: new Vector3() };
    g.userData = ud;
    return g;
  }

  function rebuildBuoys(n: number) {
    buoys.forEach((b) => {
      buoyGroup.remove(b);
      disposeObject3D(b);
    });
    buoys = [];
    if (route) {
      buoyGroup.remove(route);
      disposeObject3D(route);
      route = null;
    }
    const pts = [new Vector3(-4, 0.6, 0)];
    for (let i = 0; i < n; i++) {
      const b = makeBuoy();
      const p = buoyPos(i, n);
      b.position.copy(p);
      (b.userData as BuoyUserData).base = p.clone();
      buoyGroup.add(b);
      buoys.push(b);
      pts.push(new Vector3(p.x, 0.6, p.z));
    }
    pts.push(new Vector3(14, 0.6, -82));
    const curve = new THREE.CatmullRomCurve3(pts);
    const ocean = oceans[curOcean];
    route = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(curve.getPoints(240)),
      new THREE.LineDashedMaterial({
        color: ocean ? ocean.hueC : WHITE,
        dashSize: 0.7,
        gapSize: 0.5,
        transparent: true,
        opacity: 0.6,
      }),
    );
    route.computeLineDistances();
    buoyGroup.add(route);
  }

  function Hjs(x: number, z: number): number {
    const p0 = x;
    const p1 = z - sU.uTravel.value;
    const t = time;
    const A = sU.uAmp.value;
    return (
      A *
      (0.42 * Math.sin(p0 * 0.11 + p1 * 0.045 + t * 0.8) +
        0.24 * Math.sin(-p0 * 0.065 + p1 * 0.15 + t * 1.1) +
        0.13 * Math.sin(p0 * 0.29 + p1 * 0.2 + t * 1.7) +
        0.07 * Math.sin(-p0 * 0.43 + p1 * 0.35 + t * 2.5))
    );
  }

  // ---------- STATE / CONTROL ----------
  const tick = (cb: (now: number) => void) => {
    let done = false;
    const f = () => {
      if (done) return;
      done = true;
      cb(performance.now());
    };
    return { r: requestAnimationFrame(f), t: setTimeout(f, 120) };
  };

  let mode: "world" | "sea" = "world";
  let time = 0;
  let last = performance.now();
  let raf: { r: number; t: ReturnType<typeof setTimeout> } | null = null;
  let yaw = 0.6;
  let pitch = 0.2;
  let vy = 0;
  let vp = 0;
  let target: { yaw: number; pitch: number } | null = null;
  let scripted = false;
  let distOverride: number | null = null;
  let fov = 38;
  let zoom = 1;
  let idle = 10;
  let labelAlpha = 1;
  let shiftX = 0;
  let shiftY = 0;
  let shiftTX = 0;
  let shiftTY = 0;
  let drag: { x: number; y: number; moved: number } | null = null;
  let hover = -1;
  let mx = 0;
  let my = 0;

  const anims: AnimEntry[] = [];
  const anim = (ms: number, fn: (k: number, dt: number) => void) =>
    new Promise<void>((res) => {
      if (ms <= 0) {
        fn(1, 0);
        res();
        return;
      }
      anims.push({ t0: performance.now(), ms, fn, res });
    });

  const fitK = () => {
    const a = W / H;
    return a < 1 ? 1.25 / a : a < 1.5 ? 1.5 / a : 1;
  };
  let lay: WorldLayout = { off: 1.0, tilt: 0.85, dist: 2.25 };
  let curOff = lay.off;
  let curTilt = lay.tilt;
  let bL = 0;
  let bR = 99999;

  const baseDist = () => lay.dist * fitK() * zoom;
  const seaFov = () => (W / H < 1 ? 62 : 38);
  const faceOf = (i: number) => {
    const o = oceans[i];
    if (!o) return { yaw: 0, pitch: 0 };
    return {
      yaw: (-o.lon * Math.PI) / 180,
      pitch: (o.lat * Math.PI) / 180,
    };
  };

  function resize() {
    W = container.clientWidth || 1;
    H = container.clientHeight || 1;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const sphere = new THREE.Sphere(new Vector3(), 1);
  const hit = new Vector3();

  function pick(e: PointerEvent): number {
    const r = cv.getBoundingClientRect();
    ndc.set(
      ((e.clientX - r.left) / r.width) * 2 - 1,
      -((e.clientY - r.top) / r.height) * 2 + 1,
    );
    ray.setFromCamera(ndc, camera);
    globe.updateMatrixWorld();
    sphere.center.setFromMatrixPosition(globe.matrixWorld);
    if (!ray.ray.intersectSphere(sphere, hit)) return -1;
    const lp = globe.worldToLocal(hit.clone()).normalize();
    let best = -1;
    let bd = -2;
    centers.forEach((c, i) => {
      const d = c.dot(lp);
      if (d > bd) {
        bd = d;
        best = i;
      }
    });
    return best;
  }

  const onPointerDown = (e: PointerEvent) => {
    if (mode !== "world" || scripted) return;
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
    cv.setPointerCapture(e.pointerId);
    cv.style.cursor = "grabbing";
    target = null;
    idle = 0;
  };

  const onPointerMove = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect();
    mx = ((e.clientX - r.left) / r.width) * 2 - 1;
    my = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (mode !== "world" || scripted) return;
    if (drag) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      const k = 0.0052 / fitK();
      yaw += dx * k;
      pitch += dy * k;
      vy = dx * k;
      vp = dy * k;
      idle = 0;
      return;
    }
    const h = pick(e);
    if (h !== hover) {
      hover = h;
      pU.uHover.value = h;
      cv.style.cursor = h >= 0 ? "pointer" : "grab";
      cfg.onHover(h);
    }
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!drag) return;
    const moved = drag.moved;
    drag = null;
    cv.style.cursor = "grab";
    if (moved < 6) {
      const i = pick(e);
      if (i >= 0) cfg.onRegionClick(i);
    }
  };

  const onPointerCancel = () => {
    drag = null;
  };

  const onPointerLeave = () => {
    if (hover !== -1 && mode === "world") {
      hover = -1;
      pU.uHover.value = -1;
      cfg.onHover(-1);
    }
  };

  const onWheel = (e: WheelEvent) => {
    if (mode !== "world" || scripted) return;
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(e.deltaY * 0.001), 0.72, 1.35);
  };

  cv.addEventListener("pointerdown", onPointerDown);
  cv.addEventListener("pointermove", onPointerMove);
  cv.addEventListener("pointerup", onPointerUp);
  cv.addEventListener("pointercancel", onPointerCancel);
  cv.addEventListener("pointerleave", onPointerLeave);
  cv.addEventListener("wheel", onWheel, { passive: false });

  const tmp = new Vector3();
  const tmp2 = new Vector3();

  function updateLabels() {
    const root = cfg.markerRoot;
    if (!root) return;

    if (mode === "world") {
      globe.updateMatrixWorld();
      const Cw = new Vector3().setFromMatrixPosition(globe.matrixWorld);
      const toC = Cw.clone().sub(camera.position);
      const d = toC.length();
      const C = Cw.clone().project(camera);
      const cy = (-C.y * 0.5 + 0.5) * H;
      let Rpx = H;
      if (d > 1.0001) {
        const al = Math.asin(1 / d);
        const dir = toC.clone().normalize();
        const ax = new Vector3()
          .crossVectors(dir, new Vector3(0, 1, 0))
          .normalize();
        const Pt = camera.position
          .clone()
          .add(dir.applyAxisAngle(ax, al).multiplyScalar(Math.sqrt(d * d - 1)))
          .project(camera);
        Rpx = Math.abs((-Pt.y * 0.5 + 0.5) * H - cy);
      }

      const items: Array<{
        el: HTMLElement;
        x: number;
        y: number;
        o: number;
        vo: number;
        f: number;
        th: number;
        Lx?: number;
        row?: number;
      }> = [];

      root.querySelectorAll<HTMLElement>("[data-marker]").forEach((el) => {
        const i = Number(el.dataset.marker);
        const center = centers[i];
        if (!center) return;
        const p = tmp.copy(center).applyMatrix4(globe.matrixWorld);
        const facing = tmp2
          .copy(p)
          .normalize()
          .dot(camera.position.clone().sub(p).normalize());
        p.project(camera);
        const x = (p.x * 0.5 + 0.5) * W;
        const y = (-p.y * 0.5 + 0.5) * H;
        const vo = clamp((facing - 0.08) / 0.2, 0, 1);
        const o = labelAlpha * (0.62 + 0.38 * vo);
        const pv = tmp2
          .copy(center)
          .applyMatrix4(globe.matrixWorld)
          .sub(Cw)
          .applyQuaternion(camera.quaternion.clone().invert());
        const nx = clamp(Math.atan2(pv.x, pv.z) / Math.PI, -1, 1);
        items.push({ el, x, y, o, vo, f: facing, th: -Math.PI / 2 + nx * 1.6 });
      });

      const vis = items
        .filter((it) => it.o > 0.02)
        .sort((a, b) => a.th - b.th);
      const span = Math.max(120, bR - bL);
      const n = Math.max(1, vis.length);
      const step = span / n;
      const sumW = vis.reduce((a, it) => {
        const lab = it.el.querySelector<HTMLElement>("[data-label]");
        return a + (lab?.offsetWidth || 120) + 10;
      }, 0);
      const rows = clamp(Math.ceil(sumW / span), 1, 3);
      const top = cy - Rpx;
      vis.forEach((it, k) => {
        it.Lx = bL + (k + 0.5) * step;
        it.row = k % rows;
      });
      items.forEach((it) => {
        const el = it.el;
        el.style.opacity = it.o.toFixed(3);
        const line = el.querySelector<HTMLElement>("[data-line]");
        const dot = el.querySelector<HTMLElement>("[data-dot]");
        const lab = el.querySelector<HTMLElement>("[data-label]");
        if (!lab) return;
        if (it.o <= 0.02 || it.Lx === undefined || it.row === undefined) {
          lab.style.pointerEvents = "none";
          return;
        }
        const lw = lab.offsetWidth || 120;
        const Lx = clamp(it.Lx, bL + lw / 2, bR - lw / 2);
        const Ly = Math.max(70 + rows * 64, top - 22) - it.row * 64;
        lab.style.transform = `translate(${Lx.toFixed(1)}px,${Ly.toFixed(1)}px) translate(-50%,-100%)`;
        lab.style.pointerEvents = it.o > 0.3 ? "auto" : "none";
        el.style.zIndex = String(100 + Math.round(it.f * 100));
        if (line) line.style.opacity = it.vo.toFixed(3);
        if (dot) dot.style.opacity = it.vo.toFixed(3);
        if (it.vo < 0.02) return;
        const dx = Lx - it.x;
        const dy = Ly - it.y;
        if (line) {
          line.style.width = Math.hypot(dx, dy).toFixed(1) + "px";
          line.style.transform = `translate(${it.x.toFixed(1)}px,${it.y.toFixed(1)}px) rotate(${Math.atan2(dy, dx).toFixed(4)}rad)`;
        }
        if (dot) {
          dot.style.transform = `translate(${(it.x - 4).toFixed(1)}px,${(it.y - 4).toFixed(1)}px)`;
        }
      });
    } else {
      root.querySelectorAll<HTMLElement>("[data-buoy]").forEach((el) => {
        const b = buoys[Number(el.dataset.buoy)];
        if (!b) {
          el.style.opacity = "0";
          return;
        }
        const p = tmp.copy(b.position);
        p.y += 3.0;
        p.project(camera);
        const vis = p.z < 1 && Math.abs(p.x) < 1.2;
        const o = vis ? clamp(1 - buoySink / 2, 0, 1) * buoyAlpha : 0;
        el.style.transform = `translate3d(${((p.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-p.y * 0.5 + 0.5) * H).toFixed(1)}px,0)`;
        el.style.opacity = o.toFixed(3);
        el.style.pointerEvents = o > 0.5 ? "auto" : "none";
      });
    }
  }

  let disposed = false;
  function frame(now: number) {
    if (disposed) return;
    raf = tick(frame);
    const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
    last = now;
    time += dt;

    for (const a of anims.slice()) {
      const k = Math.min(1, (now - a.t0) / a.ms);
      a.fn(k, dt);
      if (k >= 1) {
        const idx = anims.indexOf(a);
        if (idx !== -1) anims.splice(idx, 1);
        a.res();
      }
    }

    shiftX += (shiftTX - shiftX) * Math.min(1, dt * 4);
    shiftY += (shiftTY - shiftY) * Math.min(1, dt * 4);

    if (mode === "world") {
      pU.uTime.value = time;
      if (!scripted) {
        if (target) {
          yaw += wrap(target.yaw - yaw) * Math.min(1, dt * 3.2);
          pitch += (target.pitch - pitch) * Math.min(1, dt * 3.2);
        } else if (!drag) {
          yaw += vy;
          pitch += vp;
          vy *= 0.92;
          vp *= 0.92;
          if (idle > 5) yaw += dt * 0.03;
        }
        idle += dt;
      }
      pitch = clamp(pitch, -1.25, 1.25);
      globe.rotation.set(pitch, yaw, 0, "XYZ");
      tiltG.position.y = -curOff;
      tiltG.rotation.x = -curTilt;
      atmU.uCenter.value.set(0, -curOff, 0);
      stars.rotation.y = yaw * 0.04;
      stars.rotation.x = pitch * 0.04;

      pulseState.forEach((p, k) => {
        p.t += dt * p.s;
        if (p.t > 1) {
          p.t = 0;
          p.a = Math.floor(Math.random() * netArcs.length);
        }
        const arc = netArcs[p.a];
        if (arc) along(arc, p.t, pulsePos, k);
      });
      const pulseAttr = pulseGeo.attributes.position;
      if (pulseAttr) pulseAttr.needsUpdate = true;

      journey.forEach((j, k) => {
        if (j.on) along(j.pts, (time * 0.22 + k * 0.17) % 1, jPos, k);
        else {
          jPos[k * 3] = 0;
          jPos[k * 3 + 1] = 0;
          jPos[k * 3 + 2] = 0;
        }
      });
      const jAttr = jGeo.attributes.position;
      if (jAttr) jAttr.needsUpdate = true;

      sat.position.set(Math.cos(time * 0.25) * 1.5, 0, Math.sin(time * 0.25) * 1.5);
      pulses.forEach((p) => {
        if (!p.visible) return;
        const k = (time * 0.55) % 1;
        p.scale.setScalar(1 + k * 1.5);
        p.material.opacity = 0.85 * (1 - k);
      });
      camera.fov = fov;
      camera.position.set(0, 0, distOverride ?? baseDist());
      camera.up.set(0, 1, 0);
      camera.lookAt(0, 0, 0);
    } else {
      sU.uTime.value = time;
      sU.uTravel.value += speed * dt;
      if (camScript) {
        camera.position.copy(camScript.pos);
        camera.lookAt(camScript.tgt);
      } else {
        camera.position.set(
          BASE_POS.x + mx * 0.7,
          BASE_POS.y + Math.sin(time * 0.7) * 0.12,
          BASE_POS.z,
        );
        tmp.copy(BASE_TGT);
        tmp.x += mx * 2.5;
        tmp.y -= my * 1.2;
        camera.lookAt(tmp);
        camera.rotateZ(Math.sin(time * 0.5) * 0.006);
      }
      camera.fov = fov;
      sky.position.copy(camera.position);
      const tickFn = landmark?.userData.tick as ((t: number) => void) | undefined;
      if (tickFn) tickFn(time);
      buoys.forEach((b, i) => {
        const ud = b.userData as BuoyUserData;
        const p = ud.base;
        b.position.y = Hjs(p.x, p.z) - buoySink;
        b.rotation.z = Math.sin(time * 1.1 + i) * 0.06;
        b.rotation.x = Math.cos(time * 0.9 + i) * 0.05;
        ud.lamp.rotation.y = time * 0.8;
        const r = ud.ring;
        if (ud.sel) {
          const k = (time * 0.8) % 1;
          r.scale.setScalar(1 + k * 1.4);
          r.material.opacity = 0.9 * (1 - k);
        } else {
          r.scale.setScalar(1);
        }
      });
    }

    if (Math.abs(shiftX) > 0.5 || Math.abs(shiftY) > 0.5) {
      camera.setViewOffset(W, H, -shiftX, -shiftY, W, H);
    } else {
      camera.clearViewOffset();
    }
    camera.updateProjectionMatrix();
    renderer.render(mode === "world" ? world : sea, camera);
    updateLabels();
  }
  raf = tick(frame);

  // ---------- API ----------
  const api: WorldEngine = {
    setStates(arr) {
      pU.uState.value = arr.slice();
      arr.forEach((s, i) => {
        const ring = rings[i];
        const pulse = pulses[i];
        const beacon = beacons[i];
        const ocean = oceans[i];
        if (!ring || !pulse || !beacon || !ocean) return;
        const m = ring.material;
        if (s === 0) {
          m.color.copy(GREY);
          m.opacity = 0.5;
        } else if (s === 1) {
          m.color.copy(RED);
          m.opacity = 0.95;
        } else {
          m.color.copy(ocean.hueC);
          m.opacity = 0.9;
        }
        pulse.visible = s === 1;
        pulse.material.color.copy(RED);
        beacon.material.color.copy(m.color);
        beacon.material.opacity = s === 0 ? 0.3 : 0.85;
      });
      journey.forEach((j, i) => {
        const a = arr[i];
        j.on = a === 2;
        const m = j.l.material;
        if (a === 2) {
          m.color.set(0xffd9a0);
          m.opacity = 0.95;
        } else if (a === 1) {
          m.color.copy(RED);
          m.opacity = 0.45;
        } else {
          m.color.set(0x8fa3c0);
          m.opacity = 0.12;
        }
      });
    },
    focus(i) {
      if (mode !== "world" || i < 0) return;
      target = faceOf(i);
      idle = 0;
    },
    setHover(i) {
      if (mode === "world") pU.uHover.value = i;
    },
    setSelected(i) {
      pU.uSel.value = i;
    },
    setViewShift(x, y) {
      shiftTX = x;
      shiftTY = y;
    },
    setLayout(o) {
      const ch = o.off !== lay.off || o.tilt !== lay.tilt;
      lay = { ...lay, ...o };
      if (ch && !scripted) {
        curOff = lay.off;
        curTilt = lay.tilt;
      }
    },
    setLabelBounds(l, r) {
      bL = l;
      bR = r;
    },
    dive(i, ms) {
      scripted = true;
      target = null;
      const y0 = yaw;
      const p0 = pitch;
      const d0 = camera.position.z;
      const f0 = fov;
      const f = faceOf(i);
      const ty = y0 + wrap(f.yaw - y0);
      const sx = shiftTX;
      const sy = shiftTY;
      shiftTX = 0;
      shiftTY = 0;
      return anim(ms, (k) => {
        const a = ease(Math.min(1, k / 0.45));
        yaw = lerp(y0, ty, a);
        pitch = lerp(p0, f.pitch, a);
        const b = easeIn(clamp((k - 0.3) / 0.7, 0, 1));
        const c = ease(clamp(k / 0.6, 0, 1));
        curOff = lerp(lay.off, 0, c);
        curTilt = lerp(lay.tilt, 0, c);
        distOverride = lerp(d0, 1.035, b);
        fov = lerp(f0, 64, b);
        labelAlpha = 1 - clamp(k * 3, 0, 1);
      }).then(() => {
        shiftTX = sx;
        shiftTY = sy;
      });
    },
    enterSea(i, ms) {
      mode = "sea";
      scripted = false;
      distOverride = null;
      labelAlpha = 1;
      curOcean = i;
      applyEnv(i, i, 1);
      if (landmark) {
        sea.remove(landmark);
        disposeObject3D(landmark);
      }
      const ocean = oceans[i];
      landmark = buildLandmark(i, ocean ? ocean.hueC : WHITE);
      sea.add(landmark);
      msKey = "";
      buoySink = 0;
      buoyAlpha = 1;
      fov = seaFov();
      cv.style.cursor = "default";
      hover = -1;
      if (ms <= 0) {
        camScript = null;
        return Promise.resolve();
      }
      const fp = new Vector3(0, 70, 40);
      const ft = new Vector3(0, 0, -20);
      buoyAlpha = 0;
      return anim(ms, (k) => {
        const e = easeOut(k);
        camScript = {
          pos: fp.clone().lerp(BASE_POS, e),
          tgt: ft.clone().lerp(BASE_TGT, e),
        };
        buoyAlpha = clamp((k - 0.7) / 0.3, 0, 1);
      }).then(() => {
        camScript = null;
        buoyAlpha = 1;
      });
    },
    rise(ms) {
      const tp = new Vector3(0, 90, 30);
      const tt = new Vector3(0, 0, -30);
      return anim(ms, (k) => {
        const e = easeIn(k);
        camScript = {
          pos: BASE_POS.clone().lerp(tp, e),
          tgt: BASE_TGT.clone().lerp(tt, e),
        };
        buoyAlpha = 1 - clamp(k * 3, 0, 1);
      });
    },
    showWorld(i, ms) {
      mode = "world";
      camScript = null;
      cv.style.cursor = "grab";
      if (i >= 0) {
        const f = faceOf(i);
        yaw = f.yaw;
        pitch = f.pitch;
        target = f;
      }
      if (ms <= 0) {
        distOverride = null;
        fov = 38;
        scripted = false;
        labelAlpha = 1;
        curOff = lay.off;
        curTilt = lay.tilt;
        return Promise.resolve();
      }
      scripted = true;
      const sx = shiftTX;
      const sy = shiftTY;
      shiftX = 0;
      shiftY = 0;
      return anim(ms, (k) => {
        const e = easeOut(k);
        curOff = lerp(0, lay.off, e);
        curTilt = lerp(0, lay.tilt, e);
        distOverride = lerp(1.2, baseDist(), e);
        fov = lerp(62, 38, e);
        labelAlpha = clamp((k - 0.55) / 0.45, 0, 1);
        shiftTX = sx;
        shiftTY = sy;
      }).then(() => {
        distOverride = null;
        fov = 38;
        scripted = false;
        labelAlpha = 1;
      });
    },
    cross(j, ms, onMid) {
      const from = curOcean;
      const old = landmark;
      const targetOcean = oceans[j];
      const nl = buildLandmark(j, targetOcean ? targetOcean.hueC : WHITE);
      nl.position.set(15, 0, -520);
      sea.add(nl);
      portal.visible = true;
      portal.children.forEach((c) => {
        const mesh = c as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
        if (mesh.material && targetOcean) {
          mesh.material.color.copy(targetOcean.hueC).lerp(WHITE, 0.3);
        }
      });
      let mid = false;
      const f0 = seaFov();
      const ox = old ? old.position.x : 0;
      return anim(ms, (k) => {
        const sp = Math.sin(Math.PI * Math.min(k / 0.82, 1));
        speed = 0.4 + 75 * sp * sp;
        fov = f0 + 20 * sp * sp;
        portal.position.set(
          0,
          -7 + 12 * ease(clamp(k / 0.2, 0, 1)),
          lerp(-170, 40, Math.pow(clamp(k / 0.56, 0, 1), 1.6)),
        );
        portal.visible = k < 0.56;
        if (old) {
          const e = easeIn(clamp(k / 0.5, 0, 1));
          old.position.z = -95 + 190 * e;
          old.position.x = ox - 46 * e;
          old.visible = old.position.z < 30;
        }
        buoySink =
          4 * clamp(k / 0.14, 0, 1) * (1 - clamp((k - 0.76) / 0.2, 0, 1));
        applyEnv(from, j, ease(clamp((k - 0.36) / 0.26, 0, 1)));
        if (!mid && k >= 0.5) {
          mid = true;
          curOcean = j;
          landmark = nl;
          msKey = "";
          onMid();
        }
        nl.position.z = lerp(-520, -95, easeOut(clamp((k - 0.4) / 0.6, 0, 1)));
      }).then(() => {
        if (old && old !== landmark) {
          sea.remove(old);
          disposeObject3D(old);
        }
        portal.visible = false;
        speed = 0.4;
        fov = f0;
        buoySink = 0;
      });
    },
    setMilestones(list, sel) {
      const key = list.join(",") + "|" + sel + "|" + curOcean;
      if (key === msKey) return;
      msKey = key;
      const currentOcean = oceans[curOcean];
      if (
        buoys.length !== list.length ||
        (route && currentOcean && !route.material.color.equals(currentOcean.hueC))
      ) {
        rebuildBuoys(list.length);
      }
      const hue = currentOcean ? currentOcean.hueC : WHITE;
      list.forEach((s, i) => {
        const b = buoys[i];
        if (!b) return;
        const ud = b.userData as BuoyUserData;
        const lm = ud.lamp.material;
        const rm = ud.ring.material;
        const c =
          s === "done"
            ? hue
            : s === "pending"
              ? AMBER
              : s === "checking"
                ? WHITE
                : GREY;
        lm.color.copy(c);
        lm.emissive.copy(c);
        lm.emissiveIntensity = s === "done" ? 2.2 : s === "todo" ? 0.35 : 1.3;
        rm.color.copy(i === sel ? RED : c);
        rm.opacity = i === sel ? 0.9 : s === "done" ? 0.55 : 0.2;
        ud.sel = i === sel;
      });
    },
    get mode() {
      return mode;
    },
    ...(process.env.NODE_ENV !== "production"
      ? {
          get dbg(): EngineDebugInfo {
            return {
              time,
              mode,
              hidden: document.hidden,
              drag: !!drag,
              scripted,
              target,
              yaw,
              pitch,
              anims: anims.length,
              distOverride,
            };
          },
        }
      : {}),
    dispose() {
      disposed = true;
      if (raf) {
        cancelAnimationFrame(raf.r);
        clearTimeout(raf.t);
        raf = null;
      }
      ro.disconnect();
      cv.removeEventListener("pointerdown", onPointerDown);
      cv.removeEventListener("pointermove", onPointerMove);
      cv.removeEventListener("pointerup", onPointerUp);
      cv.removeEventListener("pointercancel", onPointerCancel);
      cv.removeEventListener("pointerleave", onPointerLeave);
      cv.removeEventListener("wheel", onWheel);
      disposeObject3D(world);
      disposeObject3D(sea);
      [tN, tD, tS, tB, glowTex].forEach((t) => t.dispose());
      renderer.dispose();
      cv.remove();
    },
  };

  renderer.compile(world, camera);

  return api;
}
