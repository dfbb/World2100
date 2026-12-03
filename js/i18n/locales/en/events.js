import EVENTS_HISTORY_EN from './events_history.js';
import EVENTS_NATIONS_EN from './events_nations.js';
import EVENTS_CHAINS_EN from './events_chains.js';
import EVENTS_CULTURE_A_EN from './events_culture_a.js';
import EVENTS_CULTURE_B_EN from './events_culture_b.js';
import EVENTS_FUTURE_A_EN from './events_future_a.js';
import EVENTS_FUTURE_B_EN from './events_future_b.js';
import EVENTS_COMMON_LOGS_EN from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_EN from './events_common_choices.js';
import EVENTS_CHOICES_A_EN from './events_choices_a.js';
import EVENTS_CHOICES_B_EN from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_EN,
  ...EVENTS_NATIONS_EN,
  ...EVENTS_CHAINS_EN,
  ...EVENTS_CULTURE_A_EN,
  ...EVENTS_CULTURE_B_EN,
  ...EVENTS_FUTURE_A_EN,
  ...EVENTS_FUTURE_B_EN,
  ...EVENTS_COMMON_LOGS_EN,
  ...EVENTS_COMMON_CHOICES_EN,
  ...EVENTS_CHOICES_A_EN,
  ...EVENTS_CHOICES_B_EN,
  'media.ambient': {
    state: 'Annual administration stays smoothly on track',
    market: 'Sovereign yields drift calmly flat today',
    tabloid: 'Parliament pantry debates new coffee beans',
  },
};

export default EVENT_COPY;
