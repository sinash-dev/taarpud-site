/**
 * The one WebGL renderer of the home page: it draws a frame of components/scene/scene.ts and nothing else. What stands
 * where, how the camera looks and what moves are decided there and by the host, so the pictures without WebGL agree.
 * Lazy-loaded: with scope-stage/engine one of only two modules that import three. Import it statically only as a type.
 */
import {
  BoxGeometry, EdgesGeometry, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial, OrthographicCamera, Scene,
  WebGLRenderer,
} from 'three';
import { type Frame, SHADE_FRONT, SHADE_SIDE, type Transform, shade, solids } from './scene';

export interface Engine {
  draw(frame: Frame, transform: Transform, width: number, height: number): void;
  dispose(): void;
}

const DISTANCE = 60;

export function createEngine(canvas: HTMLCanvasElement, opts: { onLost?: () => void } = {}): Engine {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 1, 200);
  const box = new BoxGeometry(1, 1, 1);
  const edges = new EdgesGeometry(box);
  const face = () => new MeshBasicMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });

  /* two boxes per block: the second is used when a block stands apart in halves */
  const parts: { mesh: Mesh; lines: LineSegments; side: MeshBasicMaterial; top: MeshBasicMaterial; front: MeshBasicMaterial; edge: LineBasicMaterial }[] = [];
  const part = (i: number) => {
    let p = parts[i];
    if (p) return p;
    const side = face(), top = face(), front = face();
    const edge = new LineBasicMaterial({ color: 0xffffff, transparent: true });
    // BoxGeometry groups: +x, -x, +y, -y, +z, -z
    const mesh = new Mesh(box, [side, side, top, top, front, front]);
    const lines = new LineSegments(edges, edge);
    scene.add(mesh, lines);
    p = parts[i] = { mesh, lines, side, top, front, edge };
    return p;
  };

  let size = '';
  const onLost = (e: Event) => { e.preventDefault(); opts.onLost?.(); };
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    draw(frame, t, width, height) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (size !== `${width}|${height}|${ratio}`) {
        size = `${width}|${height}|${ratio}`;
        renderer.setPixelRatio(ratio);
        renderer.setSize(width, height, false);
      }
      const { yaw, pitch } = frame.view;
      camera.position.set(Math.sin(yaw) * Math.cos(pitch) * DISTANCE, Math.sin(pitch) * DISTANCE, Math.cos(yaw) * Math.cos(pitch) * DISTANCE);
      camera.lookAt(0, 0, 0);
      camera.left = -t.ox / t.scale;
      camera.right = (width - t.ox) / t.scale;
      camera.top = t.oy / t.scale;
      camera.bottom = -(height - t.oy) / t.scale;
      camera.updateProjectionMatrix();

      frame.blocks.forEach((b, i) => {
        const boxes = solids(b);
        for (let k = 0; k < 2; k++) {
          const p = part(i * 2 + k);
          const s = boxes[k];
          const shown = !!s && b.h > 0 && (b.fill > 0.01 || b.edge > 0.01);
          p.mesh.visible = shown && b.fill > 0.01;
          p.lines.visible = shown;
          if (!shown) continue;
          for (const o of [p.mesh, p.lines]) {
            o.position.set((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2);
            o.scale.set(s.x1 - s.x0, s.y1 - s.y0, s.z1 - s.z0);
          }
          p.top.color.setHex(b.color);
          p.front.color.setHex(shade(b.color, SHADE_FRONT, b.shadow));
          p.side.color.setHex(shade(b.color, SHADE_SIDE, b.shadow));
          p.top.opacity = p.front.opacity = p.side.opacity = b.fill;
          p.edge.opacity = b.edge;
        }
      });
      renderer.render(scene, camera);
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      box.dispose();
      edges.dispose();
      for (const p of parts) { p.side.dispose(); p.top.dispose(); p.front.dispose(); p.edge.dispose(); }
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
