import EVENTS_HISTORY_PT from './events_history.js';
import EVENTS_NATIONS_PT from './events_nations.js';
import EVENTS_CHAINS_PT from './events_chains.js';
import EVENTS_CULTURE_A_PT from './events_culture_a.js';
import EVENTS_CULTURE_B_PT from './events_culture_b.js';
import EVENTS_FUTURE_A_PT from './events_future_a.js';
import EVENTS_FUTURE_B_PT from './events_future_b.js';
import EVENTS_COMMON_LOGS_PT from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_PT from './events_common_choices.js';
import EVENTS_CHOICES_A_PT from './events_choices_a.js';
import EVENTS_CHOICES_B_PT from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_PT,
  ...EVENTS_NATIONS_PT,
  ...EVENTS_CHAINS_PT,
  ...EVENTS_CULTURE_A_PT,
  ...EVENTS_CULTURE_B_PT,
  ...EVENTS_FUTURE_A_PT,
  ...EVENTS_FUTURE_B_PT,
  ...EVENTS_COMMON_LOGS_PT,
  ...EVENTS_COMMON_CHOICES_PT,
  ...EVENTS_CHOICES_A_PT,
  ...EVENTS_CHOICES_B_PT,
  'media.ambient': {
    state: 'Administração anual segue firme dentro dos trilhos',
    market: 'Juros soberanos oscilam calmos e estáveis hoje',
    tabloid: 'Copa do parlamento debate troca dos grãos de café',
  },
};

export default EVENT_COPY;
