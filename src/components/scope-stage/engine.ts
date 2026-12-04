/**
 * Obligation Compression Engine: WebGL renderer. Lazy-loaded; the only module that imports three.
 * Render-on-demand: the RAF loop runs only while a transition or the parallax is easing,
 * or (capped at ~30fps) for the slow idle rotation while the canvas is on screen and the tab is visible.
 */
import {
  BufferAttribute, BufferGeometry, Color, DirectionalLight, DoubleSide, DynamicDrawUsage, Fog,
  Group, HemisphereLight, IcosahedronGeometry, InstancedMesh, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  MeshLambertMaterial, Object3D, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import { N_AFTER, N_BEFORE, STAGGER, easeOut, getLayout } from './layout';

export type EngineMode = 'before' | 'after';
export interface EngineOptions {
  mode: EngineMode;
  /** called with the live obligation/control count while it changes */
  onCount?: (n: number) => void;
  /** the GL context was lost; the host should fall back to the SVG */
  onLost?: () => void;
  /** enable the mouse parallax (host disables it on coarse pointers) */
  parallax?: boolean;
}
export interface Engine {
  setMode(m: EngineMode): void;
  resize(): void;
  /** normalised pointer position in [-1, 1] (y up); (0,0) to relax */
  setPointer(x: number, y: number): void;
  dispose(): void;
}

const DUR_FORWARD = 1.5;
const DUR_BACK = 1.25;
const FOV = 30;
const FIT_RADIUS = 2.55;
/** portrait stages: fit the cluster's bounding sphere to this fraction of the width (horizontal FOV) */
const PORTRAIT_FILL = 0.84;
const PORTRAIT_RADIUS = 2.05;
/** portrait: lift the figure by this fraction of the stage height, clear of the HUD at the bottom */
const PORTRAIT_LIFT = 0.075;
/** portrait: dolly in by this much once the six-node core has formed, so it fills the box too */
const PORTRAIT_CORE_ZOOM = 0.22;
const IDLE_SPEED = 0.04; // rad/s
const MAX_YAW = 0.06; // ~3.4deg
const MAX_PITCH = 0.04; // ~2.3deg
const CORE_FACES: [number, number, number][] = [
  [0, 2, 4], [4, 2, 1], [1, 2, 5], [5, 2, 0], [4, 3, 0], [1, 3, 4], [5, 3, 1], [0, 3, 5],
];

function readPalette(host: Element | null) {
  const cs = host ? getComputedStyle(host) : null;
  const get = (name: string, fallback: string) => cs?.getPropertyValue(name).trim() || fallback;
  return {
    bad: new Color(get('--bad', '#a63a34')),
    amber: new Color(get('--amber-fill', '#d99a2b')),
    good: new Color(get('--good', '#17695a')),
    accent: new Color(get('--accent', '#1c39bb')),
    ink: new Color(get('--ink', '#0f1115')),
    void: new Color(get('--stage-void', '#fafbfc')),
  };
}

export function createEngine(canvas: HTMLCanvasElement, opts: EngineOptions): Engine {
  const layout = getLayout();
  const { nodes, links } = layout;
  const pal = readPalette(canvas.closest('.stage') ?? canvas.parentElement);

  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  scene.fog = new Fog(pal.void, 8, 15);
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const world = new Group();
  world.rotation.x = 0.3;
  world.rotation.y = 0.5;
  scene.add(world);

  /* soft daylight for a white panel: sky/ground hemisphere fill plus one gentle key from upper left */
  scene.add(new HemisphereLight(0xffffff, 0xaeb4c0, 2.1));
  const key = new DirectionalLight(0xffffff, 1.5);
  key.position.set(-3.5, 5, 6);
  scene.add(key);

  /* nodes */
  const nodeGeo = new IcosahedronGeometry(1, 1);
  const nodeMat = new MeshLambertMaterial({ color: 0xffffff, flatShading: true });
  const mesh = new InstancedMesh(nodeGeo, nodeMat, N_BEFORE);
  mesh.instanceMatrix.setUsage(DynamicDrawUsage);
  mesh.frustumCulled = false;
  world.add(mesh);

  /* links */
  const L = links.length;
  const linePos = new Float32Array(L * 6);
  const lineCol = new Float32Array(L * 8);
  const lineGeo = new BufferGeometry();
  const posAttr = new BufferAttribute(linePos, 3).setUsage(DynamicDrawUsage);
  const colAttr = new BufferAttribute(lineCol, 4).setUsage(DynamicDrawUsage);
  lineGeo.setAttribute('position', posAttr);
  lineGeo.setAttribute('color', colAttr);
  const lineMat = new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  const lines = new LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  world.add(lines);

  /* faint crystal faces */
  const facePos = new Float32Array(CORE_FACES.length * 9);
  const faceGeo = new BufferGeometry();
  const facePosAttr = new BufferAttribute(facePos, 3).setUsage(DynamicDrawUsage);
  faceGeo.setAttribute('position', facePosAttr);
  const faceMat = new MeshBasicMaterial({
    color: pal.accent, transparent: true, opacity: 0, depthWrite: false, side: DoubleSide, fog: false,
  });
  const faces = new Mesh(faceGeo, faceMat);
  faces.frustumCulled = false;
  world.add(faces);

  /* state */
  let mode: EngineMode = opts.mode;
  const u = new Float32Array(N_BEFORE).fill(mode === 'after' ? 1 : 0);
  const u0 = new Float32Array(N_BEFORE);
  const cur = new Float32Array(N_BEFORE * 3);
  let target = mode === 'after' ? 1 : 0;
  let tween = { s: 0, dur: DUR_FORWARD, active: false };
  let angle = world.rotation.y;
  let px = 0, py = 0, cx = 0, cy = 0, camDist = 9, portrait = false, coreMix = 0;
  let visible = true, tabHidden = document.hidden, disposed = false;
  let raf = 0, last = 0, lastRender = 0, lastCount = -1;
  const parallaxOn = opts.parallax !== false;

  const dummy = new Object3D();
  const col = new Color();
  const tmp = new Color();

  function updateScene() {
    // node transforms and colours
    for (let i = 0; i < N_BEFORE; i++) {
      const n = nodes[i];
      const ui = u[i];
      let x: number, y: number, z: number, s: number;
      if (n.after) {
        x = n.before[0] + (n.after[0] - n.before[0]) * ui;
        y = n.before[1] + (n.after[1] - n.before[1]) * ui;
        z = n.before[2] + (n.after[2] - n.before[2]) * ui;
        s = n.r + (n.rAfter - n.r) * ui;
        col.copy(n.beforeKind === 'amber' ? pal.amber : pal.bad).lerp(tmp.copy(pal[n.afterKind!]), ui);
      } else {
        x = n.before[0] + n.drift[0] * ui;
        y = n.before[1] + n.drift[1] * ui;
        z = n.before[2] + n.drift[2] * ui;
        s = ui > 0.995 ? 0 : n.r * (1 - ui);
        col.copy(n.beforeKind === 'amber' ? pal.amber : pal.bad).lerp(pal.void, Math.min(1, ui * 1.15) * 0.9);
      }
      cur[i * 3] = x; cur[i * 3 + 1] = y; cur[i * 3 + 2] = z;
      dummy.position.set(x, y, z);
      dummy.scale.setScalar(s);
      dummy.rotation.set(i * 0.7, i * 1.3, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, col);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    // links
    for (let k = 0; k < L; k++) {
      const { a, b, keep, existed } = links[k];
      let ax = cur[a * 3], ay = cur[a * 3 + 1], az = cur[a * 3 + 2];
      let bx = cur[b * 3], by = cur[b * 3 + 1], bz = cur[b * 3 + 2];
      const ua = u[a], ub = u[b];
      let alpha: number;
      if (keep) {
        const g = Math.min(ua, ub);
        const grow = existed ? 1 : easeOut(Math.min(1, Math.max(0, (g - 0.3) / 0.7)));
        // the b end retracts toward a while the edge is still growing in
        bx = ax + (bx - ax) * grow; by = ay + (by - ay) * grow; bz = az + (bz - az) * grow;
        alpha = (existed ? 0.3 : 0) + (0.5 - (existed ? 0.3 : 0)) * g;
        if (!existed) alpha = 0.5 * grow;
      } else {
        const aGone = a >= N_AFTER, bGone = b >= N_AFTER;
        let kk: number;
        if (aGone || bGone) kk = Math.max(aGone ? ua : 0, bGone ? ub : 0);
        else kk = Math.min(1, Math.min(ua, ub) * 1.6);
        const r = easeOut(kk);
        if (aGone && !bGone) { ax += (bx - ax) * r; ay += (by - ay) * r; az += (bz - az) * r; }
        else if (bGone && !aGone) { bx += (ax - bx) * r; by += (ay - by) * r; bz += (az - bz) * r; }
        else {
          const mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2;
          ax += (mx - ax) * r; ay += (my - ay) * r; az += (mz - az) * r;
          bx += (mx - bx) * r; by += (my - by) * r; bz += (mz - bz) * r;
        }
        alpha = 0.3 * (1 - kk);
      }
      const o = k * 6;
      linePos[o] = ax; linePos[o + 1] = ay; linePos[o + 2] = az;
      linePos[o + 3] = bx; linePos[o + 4] = by; linePos[o + 5] = bz;
      const c = k * 8;
      for (let e = 0; e < 2; e++) {
        const i = e === 0 ? a : b;
        const nd = nodes[i];
        const ui = u[i];
        if (nd.after) col.copy(nd.beforeKind === 'amber' ? pal.amber : pal.bad).lerp(tmp.copy(pal[nd.afterKind!]), ui);
        else col.copy(nd.beforeKind === 'amber' ? pal.amber : pal.bad);
        col.lerp(pal.ink, 0.55);
        lineCol[c + e * 4] = col.r; lineCol[c + e * 4 + 1] = col.g; lineCol[c + e * 4 + 2] = col.b; lineCol[c + e * 4 + 3] = alpha;
      }
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;

    // crystal faces follow the six controls
    let mean = 0;
    for (let i = 0; i < N_AFTER; i++) mean += u[i];
    mean /= N_AFTER;
    coreMix = mean;
    CORE_FACES.forEach((f, fi) => {
      for (let v = 0; v < 3; v++) {
        const n = f[v] * 3;
        facePos[fi * 9 + v * 3] = cur[n]; facePos[fi * 9 + v * 3 + 1] = cur[n + 1]; facePos[fi * 9 + v * 3 + 2] = cur[n + 2];
      }
    });
    facePosAttr.needsUpdate = true;
    faceMat.opacity = 0.06 * Math.max(0, (mean - 0.4) / 0.6);
    faces.visible = faceMat.opacity > 0.001;

    // live counter
    let alive = 0;
    for (let i = N_AFTER; i < N_BEFORE; i++) alive += 1 - u[i];
    const n = N_AFTER + Math.round(alive);
    if (n !== lastCount) { lastCount = n; opts.onCount?.(n); }
  }

  function placeCamera() {
    const yaw = cx * MAX_YAW, pitch = -cy * MAX_PITCH;
    const d = portrait ? camDist * (1 - PORTRAIT_CORE_ZOOM * coreMix) : camDist;
    camera.position.set(Math.sin(yaw) * Math.cos(pitch) * d, Math.sin(pitch) * d, Math.cos(yaw) * Math.cos(pitch) * d);
    camera.lookAt(0, 0, 0);
    // move the camera down its own up axis: the figure rises on screen without changing the view direction
    if (portrait) camera.translateY(-PORTRAIT_LIFT * 2 * Math.tan((FOV * Math.PI) / 360) * d);
  }

  function resize() {
    if (disposed) return;
    const host = canvas.parentElement ?? canvas;
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const t = Math.tan((FOV * Math.PI) / 360);
    portrait = aspect < 1;
    camDist = portrait ? PORTRAIT_RADIUS / (PORTRAIT_FILL * t * aspect) : FIT_RADIUS / t;
    camera.updateProjectionMatrix();
    (scene.fog as Fog).near = camDist - 2.2;
    (scene.fog as Fog).far = camDist + 7.5;
    placeCamera();
    invalidate();
  }

  function frame(now: number) {
    raf = 0;
    if (disposed) return;
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;

    let animating = false;
    if (tween.active) {
      tween.s += dt;
      const x = tween.s / tween.dur;
      for (let i = 0; i < N_BEFORE; i++) {
        const e = easeOut((x - nodes[i].delay) / (1 - STAGGER));
        u[i] = u0[i] + (target - u0[i]) * e;
      }
      if (x >= 1) {
        tween.active = false;
        u.fill(target);
      }
      animating = true;
    }

    let easing = false;
    if (parallaxOn) {
      const k = 1 - Math.exp(-dt * 4.5);
      cx += (px - cx) * k;
      cy += (py - cy) * k;
      if (Math.abs(px - cx) > 0.0015 || Math.abs(py - cy) > 0.0015) easing = true;
      else { cx = px; cy = py; }
    }

    const live = visible && !tabHidden;
    // idle rotation, a touch slower once the core has formed
    if (live) angle += dt * IDLE_SPEED * (target ? 1.25 : 1);
    world.rotation.y = angle;

    if (animating || easing || now - lastRender >= 32) {
      lastRender = now;
      if (animating || lastCount < 0) updateScene();
      placeCamera();
      renderer.render(scene, camera);
    }
    if (animating || easing || live) schedule();
  }

  function schedule() {
    if (raf || disposed) return;
    last = last || performance.now();
    raf = requestAnimationFrame(frame);
  }
  function invalidate() {
    if (disposed) return;
    updateScene();
    placeCamera();
    renderer.render(scene, camera);
    lastRender = performance.now();
    if (visible && !tabHidden) { last = performance.now(); schedule(); }
  }

  /* observers */
  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas.parentElement ?? canvas);
  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible) { last = performance.now(); schedule(); }
  });
  io.observe(canvas);
  const onVis = () => {
    tabHidden = document.hidden;
    if (!tabHidden) { last = performance.now(); schedule(); }
  };
  document.addEventListener('visibilitychange', onVis);
  const onLost = (e: Event) => { e.preventDefault(); opts.onLost?.(); };
  canvas.addEventListener('webglcontextlost', onLost);

  resize();

  return {
    setMode(m) {
      if (disposed || m === mode) return;
      mode = m;
      target = m === 'after' ? 1 : 0;
      u0.set(u);
      tween = { s: 0, dur: target ? DUR_FORWARD : DUR_BACK, active: true };
      last = performance.now();
      schedule();
    },
    resize,
    setPointer(x, y) {
      if (!parallaxOn || disposed) return;
      px = Math.max(-1, Math.min(1, x));
      py = Math.max(-1, Math.min(1, y));
      last = last || performance.now();
      schedule();
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      nodeGeo.dispose(); nodeMat.dispose(); mesh.dispose();
      lineGeo.dispose(); lineMat.dispose();
      faceGeo.dispose(); faceMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
