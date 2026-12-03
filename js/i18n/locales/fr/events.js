import EVENTS_HISTORY_FR from './events_history.js';
import EVENTS_NATIONS_FR from './events_nations.js';
import EVENTS_CHAINS_FR from './events_chains.js';
import EVENTS_CULTURE_A_FR from './events_culture_a.js';
import EVENTS_CULTURE_B_FR from './events_culture_b.js';
import EVENTS_FUTURE_A_FR from './events_future_a.js';
import EVENTS_FUTURE_B_FR from './events_future_b.js';
import EVENTS_COMMON_LOGS_FR from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_FR from './events_common_choices.js';
import EVENTS_CHOICES_A_FR from './events_choices_a.js';
import EVENTS_CHOICES_B_FR from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_FR,
  ...EVENTS_NATIONS_FR,
  ...EVENTS_CHAINS_FR,
  ...EVENTS_CULTURE_A_FR,
  ...EVENTS_CULTURE_B_FR,
  ...EVENTS_FUTURE_A_FR,
  ...EVENTS_FUTURE_B_FR,
  ...EVENTS_COMMON_LOGS_FR,
  ...EVENTS_COMMON_CHOICES_FR,
  ...EVENTS_CHOICES_A_FR,
  ...EVENTS_CHOICES_B_FR,
  'media.ambient': {
    state: 'L’administration annuelle suit son cours sans accroc',
    market: 'Les taux souverains dérivent calmement à plat ce jour',
    tabloid: 'La cafétéria parlementaire débat des grains de café',
  },
};

export default EVENT_COPY;
