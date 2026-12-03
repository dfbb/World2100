import EVENTS_HISTORY_JA from './events_history.js';
import EVENTS_NATIONS_JA from './events_nations.js';
import EVENTS_CHAINS_JA from './events_chains.js';
import EVENTS_CULTURE_A_JA from './events_culture_a.js';
import EVENTS_CULTURE_B_JA from './events_culture_b.js';
import EVENTS_FUTURE_A_JA from './events_future_a.js';
import EVENTS_FUTURE_B_JA from './events_future_b.js';
import EVENTS_COMMON_LOGS_JA from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_JA from './events_common_choices.js';
import EVENTS_CHOICES_A_JA from './events_choices_a.js';
import EVENTS_CHOICES_B_JA from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_JA,
  ...EVENTS_NATIONS_JA,
  ...EVENTS_CHAINS_JA,
  ...EVENTS_CULTURE_A_JA,
  ...EVENTS_CULTURE_B_JA,
  ...EVENTS_FUTURE_A_JA,
  ...EVENTS_FUTURE_B_JA,
  ...EVENTS_COMMON_LOGS_JA,
  ...EVENTS_COMMON_CHOICES_JA,
  ...EVENTS_CHOICES_A_JA,
  ...EVENTS_CHOICES_B_JA,
  'media.ambient': {
    state: '年度施政は計画通り順調に推移中',
    market: '国債利回りは本日も無風で横ばい',
    tabloid: '議会給湯室、新珈琲豆を巡り紛糾',
  },
};

export default EVENT_COPY;
