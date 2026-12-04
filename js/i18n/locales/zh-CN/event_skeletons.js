/**
 * Aggregated runtime event skeleton copy templates (255 keys, zh-CN).
 * Modularized across 4 chunks mirroring js/data/events/skeleton_defs_*.js.
 */
import EVENT_SKELETONS_A from './event_skeletons_a.js';
import EVENT_SKELETONS_B from './event_skeletons_b.js';
import EVENT_SKELETONS_LOGS from './event_skeletons_logs.js';
import EVENT_SKELETONS_RES from './event_skeletons_res.js';

export const EVENT_SKELETONS = {
  ...EVENT_SKELETONS_A,
  ...EVENT_SKELETONS_B,
  ...EVENT_SKELETONS_LOGS,
  ...EVENT_SKELETONS_RES,
};

export default EVENT_SKELETONS;
