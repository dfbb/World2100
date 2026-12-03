import { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  FX_CATALOG,
  playFx,
  setFxEnabled,
  isFxEnabled,
  stopAllFx,
  getActiveFxCount,
} from '../js/ui/fx_bridge.js';

const EXPECTED_FX_KEYS = [
  'explosions/nuke',
  'explosions/big-explosion',
  'explosions/cartoon-pow',
  'explosions/firework-burst',
  'explosions/plasma-explosion',
  'fire/meteor',
];

function createMockFxDom() {
  const clearRectCalls = [];
  const putImageDataCalls = [];
  const rafCallbacks = new Map();
  const cancelledRafIds = [];
  let nextRafId = 1;

  const makeStyle = () => ({});
  const makeElement = (tagName) => {
    const el = {
      tagName: tagName.toUpperCase(),
      style: makeStyle(),
      dataset: {},
      attributes: {},
      children: [],
      parentNode: null,
      width: 0,
      height: 0,
      setAttribute(k, v) {
        this.attributes[k] = String(v);
      },
      getAttribute(k) {
        return this.attributes[k] ?? null;
      },
      appendChild(child) {
        child.parentNode = this;
        this.children.push(child);
        return child;
      },
      remove() {
        if (this.parentNode) {
          const idx = this.parentNode.children.indexOf(this);
          if (idx >= 0) this.parentNode.children.splice(idx, 1);
          this.parentNode = null;
        }
      },
      querySelector(sel) {
        if (sel === 'canvas' || sel === '.fx-bridge-canvas') {
          return this.children.find((c) => c.tagName === 'CANVAS') || null;
        }
        return null;
      },
      getContext(kind) {
        if (kind !== '2d') return null;
        return {
          clearRect(x, y, w, h) {
            clearRectCalls.push({ x, y, w, h });
          },
          createImageData(w, h) {
            return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) };
          },
          putImageData(imgData, x, y) {
            putImageDataCalls.push({ width: imgData.width, height: imgData.height, x, y });
          },
        };
      },
    };
    return el;
  };

  const fxRoot = makeElement('div');
  fxRoot.id = 'fx-root';
  const doc = {
    documentElement: makeElement('html'),
    getElementById(id) {
      return id === 'fx-root' ? fxRoot : null;
    },
    createElement(tag) {
      return makeElement(tag);
    },
  };

  const raf = (fn) => {
    const id = nextRafId++;
    rafCallbacks.set(id, fn);
    return id;
  };
  const cancelRaf = (id) => {
    cancelledRafIds.push(id);
    rafCallbacks.delete(id);
  };
  const stepFrame = (ts) => {
    const entries = [...rafCallbacks.entries()];
    rafCallbacks.clear();
    for (const [, fn] of entries) {
      fn(ts);
    }
  };

  return {
    doc,
    fxRoot,
    raf,
    cancelRaf,
    stepFrame,
    pendingRafCount: () => rafCallbacks.size,
    cancelledRafIds,
    clearRectCalls,
    putImageDataCalls,
  };
}

describe('fx_bridge.js minimal pixelfx catalog, toggles, and lifecycle cleanup', () => {
  it('exposes exact 6 FX_CATALOG keys matching spec', () => {
    const keys = Object.keys(FX_CATALOG).sort();
    assert.equal(keys.length, 6);
    assert.deepEqual(keys, [...EXPECTED_FX_KEYS].sort());
    for (const key of EXPECTED_FX_KEYS) {
      assert.ok(FX_CATALOG[key]?.meta, `Missing meta for ${key}`);
      assert.equal(typeof FX_CATALOG[key]?.create, 'function', `Missing create() for ${key}`);
    }
  });

  it('returns safe no-op handle when disabled, reduced-motion, unknown fxKey, or headless non-DOM', () => {
    setFxEnabled(true);
    assert.equal(isFxEnabled(), true);

    // Headless non-DOM safety
    const headless = playFx('explosions/nuke');
    assert.equal(typeof headless.stop, 'function');
    assert.equal(headless.active, false);
    headless.stop();
    assert.equal(getActiveFxCount(), 0);

    // Unknown fxKey safety even with DOM
    const dom = createMockFxDom();
    const unknown = playFx('unknown/not-real', null, {
      document: dom.doc,
      fxRoot: dom.fxRoot,
      raf: dom.raf,
      cancelRaf: dom.cancelRaf,
    });
    assert.equal(unknown.active, false);
    assert.equal(dom.pendingRafCount(), 0);

    // Disabled toggle safety
    setFxEnabled(false);
    assert.equal(isFxEnabled(), false);
    const disabledHandle = playFx('explosions/cartoon-pow', null, {
      document: dom.doc,
      fxRoot: dom.fxRoot,
      raf: dom.raf,
      cancelRaf: dom.cancelRaf,
    });
    assert.equal(disabledHandle.active, false);
    assert.equal(dom.pendingRafCount(), 0);

    // Reduced motion safety
    setFxEnabled(true);
    const reducedHandle = playFx('explosions/firework-burst', null, {
      document: dom.doc,
      fxRoot: dom.fxRoot,
      raf: dom.raf,
      cancelRaf: dom.cancelRaf,
      reducedMotion: true,
    });
    assert.equal(reducedHandle.active, false);
    assert.equal(dom.pendingRafCount(), 0);

    // Non-2D canvas context safety: must not mount or expose a visible empty canvas
    const non2dDom = createMockFxDom();
    const origCreate = non2dDom.doc.createElement.bind(non2dDom.doc);
    const createdCanvases = [];
    non2dDom.doc.createElement = (tag) => {
      const el = origCreate(tag);
      if (tag === 'canvas') {
        el.getContext = () => null;
        createdCanvases.push(el);
      }
      return el;
    };
    const non2dHandle = playFx('explosions/cartoon-pow', null, {
      document: non2dDom.doc,
      fxRoot: non2dDom.fxRoot,
      raf: non2dDom.raf,
      cancelRaf: non2dDom.cancelRaf,
      reducedMotion: false,
    });
    assert.equal(non2dHandle.active, false);
    assert.equal(non2dDom.pendingRafCount(), 0);
    assert.equal(non2dDom.fxRoot.querySelector('canvas'), null);
    for (const c of createdCanvases) {
      assert.notEqual(c.style.display, 'block');
      assert.notEqual(c.dataset.fxActive, '1');
    }
    stopAllFx();
  });

  it('mounts pointer-events:none canvas, auto-stops RAF & clears canvas on completion, and halts on toggle off', () => {
    setFxEnabled(true);
    const dom = createMockFxDom();

    let fakeNow = 1000;
    const handle = playFx(
      'explosions/cartoon-pow',
      { left: 100, top: 80, width: 300, height: 220 },
      {
        document: dom.doc,
        fxRoot: dom.fxRoot,
        raf: dom.raf,
        cancelRaf: dom.cancelRaf,
        now: () => fakeNow,
        reducedMotion: false,
      },
    );

    assert.equal(handle.active, true);
    assert.equal(getActiveFxCount(), 1);
    assert.equal(dom.fxRoot.style.pointerEvents, 'none');
    const canvas = dom.fxRoot.querySelector('canvas');
    assert.ok(canvas, 'Expected canvas mounted inside #fx-root');
    assert.equal(canvas.style.pointerEvents, 'none');
    assert.equal(dom.pendingRafCount(), 1);

    // Advance frames past cartoon-pow duration (1.05s) using 40ms steps
    for (let i = 0; i < 32; i += 1) {
      fakeNow += 40;
      dom.stepFrame(fakeNow);
    }

    assert.ok(dom.putImageDataCalls.length > 0, 'Expected pixelfx frames rendered to canvas');
    assert.equal(dom.pendingRafCount(), 0, 'RAF loop must terminate automatically once effect completes');
    assert.equal(getActiveFxCount(), 0, 'Active FX count must return to 0 after completion');
    assert.ok(dom.clearRectCalls.length >= 1, 'Canvas must be cleared when playback finishes');

    // Start nuke effect then toggle FX off mid-flight -> must stop & clear immediately
    const nukeHandle = playFx('explosions/nuke', null, {
      document: dom.doc,
      fxRoot: dom.fxRoot,
      raf: dom.raf,
      cancelRaf: dom.cancelRaf,
      now: () => fakeNow,
      reducedMotion: false,
    });
    assert.equal(nukeHandle.active, true);
    assert.equal(getActiveFxCount(), 1);
    assert.equal(dom.pendingRafCount(), 1);

    const clearsBeforeToggle = dom.clearRectCalls.length;
    setFxEnabled(false);

    assert.equal(getActiveFxCount(), 0, 'Turning FX off must immediately clear active runs');
    assert.equal(dom.pendingRafCount(), 0, 'Turning FX off must cancel pending RAF');
    assert.ok(dom.cancelledRafIds.length >= 1, 'Expected cancelAnimationFrame called on FX toggle off');
    assert.ok(dom.clearRectCalls.length > clearsBeforeToggle, 'Expected canvas cleared on FX toggle off');

    setFxEnabled(true);
  });
});
