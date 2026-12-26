/**
 * Overlay open-state & mutual-exclusion coordinator backed by a pause-lock adapter.
 */

const VALID_OVERLAY_IDS = new Set([
  'draft-modal',
  'bloc-founder',
  'strategic-drawer',
  'world-map',
  'policy-popover',
  'advisor-popover',
]);

const MUTUAL_EXCLUSION = Object.freeze({
  'policy-popover': 'advisor-popover',
  'advisor-popover': 'policy-popover',
  'bloc-founder': 'draft-modal',
});

export function createOverlayHud({ acquire, release, clear } = {}) {
  const openIds = new Set();

  function open(id, opts) {
    if (!VALID_OVERLAY_IDS.has(id)) return false;
    const acquired = typeof acquire === 'function' ? Boolean(acquire(id, opts)) : false;
    if (!acquired) return false;
    openIds.add(id);
    const peer = MUTUAL_EXCLUSION[id];
    if (peer && openIds.has(peer)) {
      openIds.delete(peer);
      if (typeof release === 'function') {
        release(peer, { ...(opts || {}), silent: true });
      }
    }
    return acquired;
  }

  function close(id, opts) {
    if (!VALID_OVERLAY_IDS.has(id)) return false;
    openIds.delete(id);
    return typeof release === 'function' ? Boolean(release(id, opts)) : false;
  }

  function reset() {
    openIds.clear();
    if (typeof clear === 'function') clear();
  }

  function isOpen(id) {
    return openIds.has(id);
  }

  return { open, close, reset, isOpen };
}
