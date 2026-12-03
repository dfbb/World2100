import EVENTS_HISTORY_ZH from './events_history.js';
import EVENTS_NATIONS_ZH from './events_nations.js';
import EVENTS_CHAINS_ZH from './events_chains.js';
import EVENTS_CULTURE_A_ZH from './events_culture_a.js';
import EVENTS_CULTURE_B_ZH from './events_culture_b.js';
import EVENTS_FUTURE_A_ZH from './events_future_a.js';
import EVENTS_FUTURE_B_ZH from './events_future_b.js';
import EVENTS_COMMON_LOGS_ZH from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_ZH from './events_common_choices.js';
import EVENTS_CHOICES_A_ZH from './events_choices_a.js';
import EVENTS_CHOICES_B_ZH from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_ZH,
  ...EVENTS_NATIONS_ZH,
  ...EVENTS_CHAINS_ZH,
  ...EVENTS_CULTURE_A_ZH,
  ...EVENTS_CULTURE_B_ZH,
  ...EVENTS_FUTURE_A_ZH,
  ...EVENTS_FUTURE_B_ZH,
  ...EVENTS_COMMON_LOGS_ZH,
  ...EVENTS_COMMON_CHOICES_ZH,
  ...EVENTS_CHOICES_A_ZH,
  ...EVENTS_CHOICES_B_ZH,
  'media.ambient': {
    state: '年度施政按计划平稳推进',
    market: '主权债券今日平盘窄幅震荡',
    tabloid: '议会茶水间今日热议新咖啡豆',
  },
};

export default EVENT_COPY;
