/**
 * Canvas 2D painter for the voxel Taarpud mark: used when the browser has no WebGL 2 (three needs it). It draws the
 * same scene graph with the same camera, colours and opacities as the WebGL renderer, so the assembly, hover, leader
 * lines and fly-in all keep working.
 *
 * Painter's algorithm: the camera always looks from +x / +z / above, so only the top, +x and +z faces can be seen, and
 * cubes listed row by row (z, then x, ascending) are already ordered back to front.
 */
import { Vector3, type Camera, type Group, type LineBasicMaterial, type MeshBasicMaterial, type Object3D } from 'three';
import { FOOT, type Cube } from './layout';

export interface PaintItem {
  cube: Cube;
  group: Group;
  body: Group;
  mats: { top: MeshBasicMaterial; z: MeshBasicMaterial; x: MeshBasicMaterial };
  edgeMat: LineBasicMaterial;
  layerMat: LineBasicMaterial | null;
  dotMat: MeshBasicMaterial | null;
}

/** The part of WebGLRenderer that the hub engine uses. */
export interface HubRenderer {
  setPixelRatio(ratio: number): void;
  setSize(width: number, height: number, updateStyle?: boolean): void;
  render(scene: Object3D, camera: Camera): void;
  dispose(): void;
  forceContextLoss(): void;
}

const HW = FOOT / 2;
const DOT_STEPS = 24;

type P2 = readonly [number, number];

export function createCanvas2dRenderer(
  canvas: HTMLCanvasElement,
  items: readonly PaintItem[],
  opts: { layerStep: number; dotRadius: number },
): HubRenderer {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('logo-hub: no 2D canvas context');
  let ratio = 1;
  const v = new Vector3();

  const trace = (pts: readonly P2[]) => {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };

  return {
    setPixelRatio(r) { ratio = r; },
    setSize(w, h) {
      canvas.width = Math.floor(w * ratio);
      canvas.height = Math.floor(h * ratio);
    },
    render(scene, camera) {
      scene.updateMatrixWorld();
      const { width, height } = canvas;
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#fff';

      for (const it of items) {
        if (!it.group.visible) continue;
        const hh = it.cube.height / 2;
        /** cube-local point -> canvas pixels */
        const at = (x: number, y: number, z: number): P2 => {
          v.set(x, y, z).applyMatrix4(it.body.matrixWorld).project(camera);
          return [(v.x * 0.5 + 0.5) * width, (-v.y * 0.5 + 0.5) * height];
        };
        const t00 = at(-HW, hh, -HW), t10 = at(HW, hh, -HW), t11 = at(HW, hh, HW), t01 = at(-HW, hh, HW);
        const b10 = at(HW, -hh, -HW), b11 = at(HW, -hh, HW), b01 = at(-HW, -hh, HW);
        const faces: [MeshBasicMaterial, P2[]][] = [
          [it.mats.x, [t10, t11, b11, b10]],
          [it.mats.z, [t01, t11, b11, b01]],
          [it.mats.top, [t00, t10, t11, t01]],
        ];
        for (const [mat, pts] of faces) {
          ctx.globalAlpha = mat.opacity;
          ctx.fillStyle = `#${mat.color.getHexString()}`;
          trace(pts);
          ctx.fill();
        }

        if (it.layerMat) {
          ctx.globalAlpha = it.layerMat.opacity;
          ctx.beginPath();
          for (let y = opts.layerStep; y < it.cube.height - 0.001; y += opts.layerStep) {
            ctx.moveTo(...at(HW, y - hh, -HW));
            ctx.lineTo(...at(HW, y - hh, HW));
            ctx.lineTo(...at(-HW, y - hh, HW));
          }
          ctx.stroke();
        }

        // one path, so edges shared by two faces are not blended twice
        ctx.globalAlpha = it.edgeMat.opacity;
        ctx.beginPath();
        for (const line of [[t11, t10, t00, t01, t11, b11], [t10, b10, b11, b01, t01]]) {
          line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        }
        ctx.stroke();

        if (it.dotMat) {
          ctx.globalAlpha = it.dotMat.opacity;
          ctx.fillStyle = '#fff';
          trace(Array.from({ length: DOT_STEPS }, (_, i) => {
            const a = (i / DOT_STEPS) * Math.PI * 2;
            return at(Math.cos(a) * opts.dotRadius, hh + 0.01, Math.sin(a) * opts.dotRadius);
          }));
          ctx.fill();
        }
      }
    },
    dispose() {},
    forceContextLoss() {},
  };
}
