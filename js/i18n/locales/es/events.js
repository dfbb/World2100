import EVENTS_HISTORY_ES from './events_history.js';
import EVENTS_NATIONS_ES from './events_nations.js';
import EVENTS_CHAINS_ES from './events_chains.js';
import EVENTS_CULTURE_A_ES from './events_culture_a.js';
import EVENTS_CULTURE_B_ES from './events_culture_b.js';
import EVENTS_FUTURE_A_ES from './events_future_a.js';
import EVENTS_FUTURE_B_ES from './events_future_b.js';
import EVENTS_COMMON_LOGS_ES from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_ES from './events_common_choices.js';
import EVENTS_CHOICES_A_ES from './events_choices_a.js';
import EVENTS_CHOICES_B_ES from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_ES,
  ...EVENTS_NATIONS_ES,
  ...EVENTS_CHAINS_ES,
  ...EVENTS_CULTURE_A_ES,
  ...EVENTS_CULTURE_B_ES,
  ...EVENTS_FUTURE_A_ES,
  ...EVENTS_FUTURE_B_ES,
  ...EVENTS_COMMON_LOGS_ES,
  ...EVENTS_COMMON_CHOICES_ES,
  ...EVENTS_CHOICES_A_ES,
  ...EVENTS_CHOICES_B_ES,
  'media.ambient': {
    state: 'La gestión anual avanza sin contratiempos',
    market: 'Los bonos soberanos flotan planos hoy',
    tabloid: 'La cantina del parlamento debate nuevo café',
  },
};

export default EVENT_COPY;
