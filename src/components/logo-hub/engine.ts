/**
 * Logo hub: the voxel Taarpud mark, drawn with WebGL 2 or (./canvas2d) a plain 2D canvas. Lazy-loaded.
 * These and the scope-stage engine are the only modules that import three. Nothing here may be imported statically
 * from the main bundle except as a type.
 *
 * Orthographic camera beyond the open corner (row 10, col 10) looking back toward (row 0, col 0).
 * The host (LogoHub.tsx) owns the labels and leader lines: each rendered frame this engine reports the four anchor
 * dots projected to CSS pixels, and the host writes transforms through refs. No React state in the loop.
 */
import {
  BoxGeometry, BufferGeometry, CircleGeometry, Color, EdgesGeometry, Float32BufferAttribute, Group, LineBasicMaterial,
  LineSegments, Mesh, MeshBasicMaterial, OrthographicCamera, Raycaster, Scene, Vector2, Vector3, WebGLRenderer,
} from 'three';
import {
  ANCHOR_CELLS, CUBES, FOOT, H_FRAME, H_T, anchorIndex, assemblyDelay, type Cube,
} from './layout';
import { createCanvas2dRenderer, type HubRenderer } from './canvas2d';

export interface HubPoint { x: number; y: number }
export interface HubFrame {
  /** anchor dots (same order as ANCHOR_CELLS) in CSS px relative to the canvas box */
  points: HubPoint[];
  /** screen bounds of the cluster, CSS px relative to the canvas box */
  bounds: { left: number; right: number; top: number; bottom: number };
  width: number;
  height: number;
  /** the assembly animation has finished */
  assembled: boolean;
}
export type RendererKind = 'webgl' | 'canvas2d';
export interface EngineOptions {
  /** 'webgl' needs WebGL 2; 'canvas2d' draws the same scene without it */
  renderer: RendererKind;
  onFrame: (f: HubFrame) => void;
  /** the GL context was lost; the host should start again with 'canvas2d' */
  onLost?: () => void;
  /** render once, no assembly, bob or parallax */
  reducedMotion?: boolean;
  /** enable pointer parallax (host disables it on coarse pointers) */
  parallax?: boolean;
}
export interface Engine {
  resize(): void;
  /** normalised pointer in [-1, 1], y up; (0, 0) to relax */
  setPointer(x: number, y: number): void;
  /** index of the anchor cube under a client-space point, or -1 */
  pick(clientX: number, clientY: number): number;
  /** highlight anchor i (lift, full edges, others dim); -1 clears */
  setHot(i: number): void;
  /**
   * Fly the camera into anchor cube i over 750 ms: the target is centred fast (first 35 %), the zoom grows
   * exponentially until the top face covers the viewport, and the other cubes fade out between 45 % and 80 %. Resolves when the flight is over. A second call returns the same promise.
   */
  flyTo(i: number): Promise<void>;
  dispose(): void;
}

const ASSEMBLE_MS = 1100;
const CUBE_SPAN = 0.5; // each cube's own drop takes this share of the assembly
const DROP = 3;
const LIFT = 0.35;
const DIM = 0.55;
const BOB_AMP = 0.03;
const BOB_PERIOD = 8; // s
const YAW = (18 * Math.PI) / 180;
const PITCH = (50 * Math.PI) / 180;
const MAX_YAW = (3 * Math.PI) / 180;
const MAX_PITCH = (1.5 * Math.PI) / 180;
const LAYER_STEP = 0.12;
const DOT_R = 0.075;
const FLY_MS = 750;
const FLY_PAN = 0.35; // the camera target reaches the cube within this share of the flight (easeOutCubic)
const FLY_FADE_FROM = 0.45; // the other cubes start to fade here ...
const FLY_FADE_TO = 0.8; // ... and are gone here, so neighbours visibly fly past the edges first
const FLY_ZOOM_K = 3; // exponential ease-in of the zoom factor: slow start, fast dive
const FLY_ZOOM_END = 0.85; // the zoom has reached its full factor at this share of the flight
const FLY_COVER = 0.85; // the target's top face spans this share of the larger viewport side at the end
const PITCH_TOP = Math.PI / 2 - 0.02; // top-down, short of the pole so lookAt keeps a stable up vector
const PIVOT = new Vector3(0, 0.6, 0);

const COL_TOP = '#1a2f94';
const COL_Z = '#0f1f66';
const COL_X = '#0a1547';
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

interface Item {
  cube: Cube;
  anchor: number;
  group: Group;
  body: Group;
  mats: { top: MeshBasicMaterial; z: MeshBasicMaterial; x: MeshBasicMaterial };
  edgeMat: LineBasicMaterial;
  layerMat: LineBasicMaterial | null;
  dotMat: MeshBasicMaterial | null;
  mesh: Mesh;
  delay: number;
  lift: number;
  dim: number;
  boost: number;
  p: number;
}

/** horizontal lines on the two side faces that face the camera (+x and +z), one merged geometry per cube height */
function layerGeometry(h: number): BufferGeometry {
  const hw = FOOT / 2;
  const e = 0.003;
  const pos: number[] = [];
  for (let y = LAYER_STEP; y < h - 0.001; y += LAYER_STEP) {
    pos.push(hw + e, y - h / 2, -hw, hw + e, y - h / 2, hw); // +x face
    pos.push(-hw, y - h / 2, hw + e, hw, y - h / 2, hw + e); // +z face
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  return g;
}

export function createEngine(canvas: HTMLCanvasElement, opts: EngineOptions): Engine {
  const reduced = !!opts.reducedMotion;
  const parallaxOn = opts.parallax !== false && !reduced;

  let gl: WebGLRenderer | null = null;
  if (opts.renderer === 'webgl') {
    gl = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'default' });
    gl.setClearColor(0x000000, 0);
  }

  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 120);
  const root = new Group();
  scene.add(root);

  /* shared geometry per cube height */
  const boxGeo = new Map<number, BoxGeometry>();
  const edgeGeo = new Map<number, EdgesGeometry>();
  const layerGeo = new Map<number, BufferGeometry>();
  for (const h of [H_FRAME, H_T]) {
    const b = new BoxGeometry(FOOT, h, FOOT);
    boxGeo.set(h, b);
    edgeGeo.set(h, new EdgesGeometry(b));
    layerGeo.set(h, layerGeometry(h));
  }
  const dotGeo = new CircleGeometry(DOT_R, 24);
  dotGeo.rotateX(-Math.PI / 2);

  const mkFace = (c: string) =>
    new MeshBasicMaterial({ color: new Color(c), transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const mkLine = () => new LineBasicMaterial({ color: 0xffffff, transparent: true });

  const items: Item[] = CUBES.map((cube) => {
    const anchor = anchorIndex(cube);
    const group = new Group();
    group.position.set(cube.x, 0, cube.z);
    const body = new Group();
    body.position.y = cube.height / 2;
    group.add(body);

    const mats = { top: mkFace(COL_TOP), z: mkFace(COL_Z), x: mkFace(COL_X) };
    // BoxGeometry groups: +x, -x, +y, -y, +z, -z
    const mesh = new Mesh(boxGeo.get(cube.height)!, [mats.x, mats.x, mats.top, mats.top, mats.z, mats.z]);
    body.add(mesh);
    const edgeMat = mkLine();
    body.add(new LineSegments(edgeGeo.get(cube.height)!, edgeMat));

    let layerMat: LineBasicMaterial | null = null;
    let dotMat: MeshBasicMaterial | null = null;
    if (anchor >= 0) {
      layerMat = mkLine();
      body.add(new LineSegments(layerGeo.get(cube.height)!, layerMat));
      dotMat = new MeshBasicMaterial({ color: 0xffffff, transparent: true });
      const dot = new Mesh(dotGeo, dotMat);
      dot.position.y = cube.height / 2 + 0.01;
      body.add(dot);
    }
    root.add(group);
    return {
      cube, anchor, group, body, mats, edgeMat, layerMat, dotMat, mesh,
      delay: assemblyDelay(cube), lift: 0, dim: 1, boost: 0, p: reduced ? 1 : 0,
    };
  });
  const renderer: HubRenderer = gl ?? createCanvas2dRenderer(canvas, items, { layerStep: LAYER_STEP, dotRadius: DOT_R });
  const anchors: Item[] = [];
  for (const it of items) if (it.anchor >= 0) anchors[it.anchor] = it;
  if (anchors.length !== ANCHOR_CELLS.length || anchors.some((a) => !a)) throw new Error('logo-hub: missing anchor cube');

  /* state */
  let width = 1, height = 1;
  let scale = 1; // CSS px per world unit
  let shiftX = 0, shiftY = 0;
  let bounds = { left: 0, right: 0, top: 0, bottom: 0 };
  let hot = -1;
  let px = 0, py = 0, cx = 0, cy = 0;
  let t0 = performance.now();
  let tAssemble = reduced ? ASSEMBLE_MS : 0;
  let assembled = reduced;
  let visible = true, tabHidden = document.hidden, disposed = false;
  let raf = 0, last = 0, lastRender = 0;
  /* fly-in: e is the eased progress, fo the fade of the non-target cubes, both 0 outside a flight */
  let fly: { it: Item; t0: number; promise: Promise<void>; done: () => void } | null = null;
  let flyE = 0, flyPan = 0, flyZ = 0, flyFo = 0, flyMaxZ = 1;
  const flyTarget = new Vector3();
  const tgt = new Vector3();
  const startedAt = performance.now();

  const v = new Vector3();
  const ray = new Raycaster();
  const ndc = new Vector2();

  function placeCamera() {
    const e = flyE;
    const yaw = mix(YAW + cx * MAX_YAW, 0, e);
    const pitch = mix(PITCH + cy * MAX_PITCH, PITCH_TOP, e);
    const D = 60;
    const zoom = 1 + (flyMaxZ - 1) * flyZ;
    const pan = flyPan;
    tgt.copy(PIVOT);
    if (e > 0) tgt.lerp(flyTarget, pan);
    camera.position.set(
      tgt.x + Math.sin(yaw) * Math.cos(pitch) * D,
      tgt.y + Math.sin(pitch) * D,
      tgt.z + Math.cos(yaw) * Math.cos(pitch) * D,
    );
    camera.lookAt(tgt);
    camera.translateX(shiftX * (1 - pan));
    camera.translateY(shiftY * (1 - pan));
    if (camera.zoom !== zoom) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
    camera.updateMatrixWorld(true);
  }

  /** world point -> CSS px relative to the canvas */
  function toScreen(w: Vector3): HubPoint {
    v.copy(w).project(camera);
    return { x: (v.x * 0.5 + 0.5) * width, y: (-v.y * 0.5 + 0.5) * height };
  }

  function resize() {
    if (disposed || fly) return; // the flight owns the camera
    const host = canvas.parentElement ?? canvas;
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    // view-space bounding box of the finished cluster from the rest pose
    cx = 0; cy = 0; shiftX = 0; shiftY = 0;
    for (const it of items) { it.group.position.y = 0; }
    root.position.y = 0;
    root.updateMatrixWorld(true);
    camera.left = -1; camera.right = 1; camera.top = 1; camera.bottom = -1;
    camera.updateProjectionMatrix();
    placeCamera();
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    const hw = FOOT / 2;
    for (const it of items) {
      for (const sx of [-hw, hw]) for (const sz of [-hw, hw]) for (const yy of [0, it.cube.height]) {
        v.set(it.cube.x + sx, yy, it.cube.z + sz).applyMatrix4(camera.matrixWorldInverse);
        if (v.x < minX) minX = v.x; if (v.x > maxX) maxX = v.x;
        if (v.y < minY) minY = v.y; if (v.y > maxY) maxY = v.y;
      }
    }
    const bw = maxX - minX, bh = maxY - minY;
    const mobile = width < 720;
    scale = mobile
      ? Math.min((0.88 * width) / bw, (0.9 * height) / bh)
      : Math.min((0.5 * height) / bh, ((width >= 1100 ? 0.56 : 0.46) * width) / bw);
    shiftX = (minX + maxX) / 2;
    shiftY = (minY + maxY) / 2;
    const hx = width / 2 / scale, hy = height / 2 / scale;
    camera.left = -hx; camera.right = hx; camera.top = hy; camera.bottom = -hy;
    camera.updateProjectionMatrix();
    placeCamera();
    bounds = {
      left: width / 2 - (bw / 2) * scale, right: width / 2 + (bw / 2) * scale,
      top: height / 2 - (bh / 2) * scale, bottom: height / 2 + (bh / 2) * scale,
    };
    invalidate();
  }

  /** advance the per-cube state; returns true while anything is still moving */
  function step(dt: number, now: number): boolean {
    let moving = false;
    if (fly) {
      const t = clamp01((now - fly.t0) / FLY_MS);
      flyE = easeInOutCubic(t);
      flyPan = easeOutCubic(clamp01(t / FLY_PAN));
      flyZ = (Math.exp(FLY_ZOOM_K * clamp01(t / FLY_ZOOM_END)) - 1) / (Math.exp(FLY_ZOOM_K) - 1);
      const f = clamp01((t - FLY_FADE_FROM) / (FLY_FADE_TO - FLY_FADE_FROM));
      flyFo = f * f * (3 - 2 * f);
      const it = fly.it;
      flyTarget.set(it.cube.x, it.group.position.y + it.cube.height + root.position.y, it.cube.z);
      moving = true;
      if (t >= 1) fly.done();
    }
    if (!assembled) {
      tAssemble = reduced ? ASSEMBLE_MS : now - t0;
      if (tAssemble >= ASSEMBLE_MS) assembled = true;
      moving = true;
    }
    const tn = clamp01(tAssemble / ASSEMBLE_MS);
    const k = reduced ? 1 : 1 - Math.exp(-dt * 12);
    for (const it of items) {
      it.p = easeOutCubic(clamp01((tn - it.delay) / CUBE_SPAN));
      const isHot = it.anchor >= 0 && it.anchor === hot;
      const tLift = isHot ? LIFT : 0;
      const tDim = hot >= 0 && !isHot ? DIM : 1;
      const tBoost = isHot ? 1 : 0;
      it.lift += (tLift - it.lift) * k;
      it.dim += (tDim - it.dim) * k;
      it.boost += (tBoost - it.boost) * k;
      if (Math.abs(tLift - it.lift) < 0.002 && Math.abs(tDim - it.dim) < 0.002 && Math.abs(tBoost - it.boost) < 0.002) {
        it.lift = tLift; it.dim = tDim; it.boost = tBoost;
      } else moving = true;
    }
    if (parallaxOn && !fly) {
      const kk = 1 - Math.pow(1 - 0.06, dt * 60);
      cx += (px - cx) * kk;
      cy += (py - cy) * kk;
      if (Math.abs(px - cx) > 0.001 || Math.abs(py - cy) > 0.001) moving = true;
      else { cx = px; cy = py; }
    }
    return moving;
  }

  function apply(now: number) {
    root.position.y = reduced ? 0 : BOB_AMP * Math.sin((2 * Math.PI * (now - startedAt)) / 1000 / BOB_PERIOD);
    for (const it of items) {
      const target = !!fly && it === fly.it;
      const o = it.p * it.dim * (fly && !target ? 1 - flyFo : 1);
      it.group.visible = it.p > 0.001;
      it.group.position.y = (1 - it.p) * DROP + it.lift;
      it.mats.top.opacity = 0.9 * o;
      it.mats.z.opacity = o;
      it.mats.x.opacity = o;
      const anchor = it.anchor >= 0;
      const edge = target ? 1 : anchor ? 0.95 + 0.05 * it.boost : 0.45; // the entered cube's edges stay crisp white
      it.edgeMat.opacity = edge * o;
      if (it.layerMat) it.layerMat.opacity = (0.18 + 0.12 * it.boost) * o;
      if (it.dotMat) it.dotMat.opacity = o * (target ? 1 - flyFo : 1);
    }
  }

  function emit() {
    root.updateMatrixWorld(true);
    const points = anchors.map((it) => toScreen(it.group.localToWorld(new Vector3(0, it.cube.height + 0.01, 0))));
    opts.onFrame({ points, bounds, width, height, assembled });
  }

  function render(now: number, dt: number): boolean {
    const moving = step(dt, now);
    apply(now);
    placeCamera();
    renderer.render(scene, camera);
    emit();
    lastRender = now;
    return moving;
  }

  let pendingMotion = true;

  function frame(now: number) {
    raf = 0;
    if (disposed || !visible || tabHidden) return; // resumes from the observers
    const dt = Math.min(0.1, (now - last) / 1000 || 0.016);
    last = now;
    // the idle bob needs a steady loop, capped at ~30 fps; everything else renders on demand
    if (pendingMotion || now - lastRender >= 32) pendingMotion = render(now, dt);
    if (pendingMotion || !reduced) schedule();
  }

  function schedule() {
    if (raf || disposed || !visible || tabHidden) return;
    last = last || performance.now();
    raf = requestAnimationFrame(frame);
  }
  function invalidate() {
    if (disposed) return;
    pendingMotion = render(performance.now(), 0.016);
    last = performance.now();
    if (pendingMotion || !reduced) schedule();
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

  t0 = performance.now();
  resize();

  return {
    resize,
    setPointer(x, y) {
      if (!parallaxOn || disposed || fly) return;
      px = Math.max(-1, Math.min(1, x));
      py = Math.max(-1, Math.min(1, y));
      pendingMotion = true;
      schedule();
    },
    pick(clientX, clientY) {
      if (disposed) return -1;
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return -1;
      ndc.set(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1));
      ray.setFromCamera(ndc, camera);
      const meshes = items.filter((it) => it.group.visible && it.p > 0.6).map((it) => it.mesh);
      const hit = ray.intersectObjects(meshes, false)[0];
      if (!hit) return -1;
      const it = items.find((i) => i.mesh === hit.object);
      return it ? it.anchor : -1;
    },
    setHot(i) {
      if (disposed || i === hot) return;
      hot = i;
      pendingMotion = true;
      if (reduced) invalidate();
      else { last = performance.now(); schedule(); }
    },
    flyTo(i) {
      if (fly) return fly.promise;
      const it = anchors[i];
      if (disposed || !it) return Promise.resolve();
      hot = i; // lifts the cube as it is entered
      const scaleNow = scale;
      flyMaxZ = Math.max(1, (FLY_COVER * Math.max(width, height)) / (FOOT * scaleNow));
      let resolve!: () => void;
      const promise = new Promise<void>((r) => { resolve = r; });
      let timer = 0;
      const done = () => { clearTimeout(timer); resolve(); };
      fly = { it, t0: performance.now(), promise, done };
      // a hidden tab never runs frames: do not hang the navigation
      timer = window.setTimeout(done, FLY_MS + 120);
      pendingMotion = true;
      last = performance.now();
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      const f = (now: number) => {
        raf = 0;
        if (disposed) return;
        render(now, Math.min(0.1, (now - last) / 1000 || 0.016));
        last = now;
        if (!disposed) raf = requestAnimationFrame(f);
      };
      raf = requestAnimationFrame(f);
      return promise;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      fly?.done();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      canvas.removeEventListener('webglcontextlost', onLost);
      for (const g of [...boxGeo.values(), ...edgeGeo.values(), ...layerGeo.values()]) g.dispose();
      dotGeo.dispose();
      for (const it of items) {
        it.mats.top.dispose(); it.mats.z.dispose(); it.mats.x.dispose();
        it.edgeMat.dispose(); it.layerMat?.dispose(); it.dotMat?.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
