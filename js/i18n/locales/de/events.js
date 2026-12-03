import EVENTS_HISTORY_DE from './events_history.js';
import EVENTS_NATIONS_DE from './events_nations.js';
import EVENTS_CHAINS_DE from './events_chains.js';
import EVENTS_CULTURE_A_DE from './events_culture_a.js';
import EVENTS_CULTURE_B_DE from './events_culture_b.js';
import EVENTS_FUTURE_A_DE from './events_future_a.js';
import EVENTS_FUTURE_B_DE from './events_future_b.js';
import EVENTS_COMMON_LOGS_DE from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_DE from './events_common_choices.js';
import EVENTS_CHOICES_A_DE from './events_choices_a.js';
import EVENTS_CHOICES_B_DE from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_DE,
  ...EVENTS_NATIONS_DE,
  ...EVENTS_CHAINS_DE,
  ...EVENTS_CULTURE_A_DE,
  ...EVENTS_CULTURE_B_DE,
  ...EVENTS_FUTURE_A_DE,
  ...EVENTS_FUTURE_B_DE,
  ...EVENTS_COMMON_LOGS_DE,
  ...EVENTS_COMMON_CHOICES_DE,
  ...EVENTS_CHOICES_A_DE,
  ...EVENTS_CHOICES_B_DE,
  'media.ambient': {
    state: 'Jahresverwaltung läuft planmäßig und reibungslos',
    market: 'Staatsanleihen pendeln heute entspannt seitwärts',
    tabloid: 'Parlamentskantine streitet über neue Kaffeebohnen',
  },
};

export default EVENT_COPY;
