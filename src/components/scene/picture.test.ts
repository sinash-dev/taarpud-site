import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SAMPLE_APPS } from '../../data/sample';
import { Still } from './Picture';
import { STATES, sceneFrame, solids } from './scene';

describe('still pictures', () => {
  for (let state = 0; state < STATES; state++) {
    it(`state ${state}: draws every box of the frame, outline-only ones with their hidden edges`, () => {
      const svg = renderToStaticMarkup(createElement(Still, { state }));
      const frame = sceneFrame(state);
      const boxes = frame.blocks.reduce((n, b) => n + solids(b).length, 0);
      expect(svg.match(/<g /g)).toHaveLength(boxes);
      expect(svg.match(/<polygon/g)).toHaveLength(boxes * 3);
      const outlined = state >= 2 ? SAMPLE_APPS.filter((a) => a.state === 'unchecked').length : 0;
      expect(svg.match(/<polyline/g)?.length ?? 0).toBe(outlined * 3);
    });
  }
});
