import EVENTS_HISTORY_ID from './events_history.js';
import EVENTS_NATIONS_ID from './events_nations.js';
import EVENTS_CHAINS_ID from './events_chains.js';
import EVENTS_CULTURE_A_ID from './events_culture_a.js';
import EVENTS_CULTURE_B_ID from './events_culture_b.js';
import EVENTS_FUTURE_A_ID from './events_future_a.js';
import EVENTS_FUTURE_B_ID from './events_future_b.js';
import EVENTS_COMMON_LOGS_ID from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_ID from './events_common_choices.js';
import EVENTS_CHOICES_A_ID from './events_choices_a.js';
import EVENTS_CHOICES_B_ID from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_ID,
  ...EVENTS_NATIONS_ID,
  ...EVENTS_CHAINS_ID,
  ...EVENTS_CULTURE_A_ID,
  ...EVENTS_CULTURE_B_ID,
  ...EVENTS_FUTURE_A_ID,
  ...EVENTS_FUTURE_B_ID,
  ...EVENTS_COMMON_LOGS_ID,
  ...EVENTS_COMMON_CHOICES_ID,
  ...EVENTS_CHOICES_A_ID,
  ...EVENTS_CHOICES_B_ID,
  'media.ambient': {
    state: 'Roda pemerintahan tahunan berjalan mulus sesuai rencana',
    market: 'Imbal hasil obligasi negara bergerak datar penuh ketenangan',
    tabloid: 'Dapur parlemen meributkan merek biji kopi baru',
  },
};

export default EVENT_COPY;
