import EVENTS_HISTORY_RU from './events_history.js';
import EVENTS_NATIONS_RU from './events_nations.js';
import EVENTS_CHAINS_RU from './events_chains.js';
import EVENTS_CULTURE_A_RU from './events_culture_a.js';
import EVENTS_CULTURE_B_RU from './events_culture_b.js';
import EVENTS_FUTURE_A_RU from './events_future_a.js';
import EVENTS_FUTURE_B_RU from './events_future_b.js';
import EVENTS_COMMON_LOGS_RU from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_RU from './events_common_choices.js';
import EVENTS_CHOICES_A_RU from './events_choices_a.js';
import EVENTS_CHOICES_B_RU from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_RU,
  ...EVENTS_NATIONS_RU,
  ...EVENTS_CHAINS_RU,
  ...EVENTS_CULTURE_A_RU,
  ...EVENTS_CULTURE_B_RU,
  ...EVENTS_FUTURE_A_RU,
  ...EVENTS_FUTURE_B_RU,
  ...EVENTS_COMMON_LOGS_RU,
  ...EVENTS_COMMON_CHOICES_RU,
  ...EVENTS_CHOICES_A_RU,
  ...EVENTS_CHOICES_B_RU,
  'media.ambient': {
    state: 'Годовое управление идёт в плановом штатном режиме',
    market: 'Доходность суверенных бондов спокойно дрейфует в боковике',
    tabloid: 'В парламентском буфете спорят о новом сорте кофе',
  },
};

export default EVENT_COPY;
