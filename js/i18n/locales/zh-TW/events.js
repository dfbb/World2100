import EVENTS_HISTORY_TW from './events_history.js';
import EVENTS_NATIONS_TW from './events_nations.js';
import EVENTS_CHAINS_TW from './events_chains.js';
import EVENTS_CULTURE_A_TW from './events_culture_a.js';
import EVENTS_CULTURE_B_TW from './events_culture_b.js';
import EVENTS_FUTURE_A_TW from './events_future_a.js';
import EVENTS_FUTURE_B_TW from './events_future_b.js';
import EVENTS_COMMON_LOGS_TW from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_TW from './events_common_choices.js';
import EVENTS_CHOICES_A_TW from './events_choices_a.js';
import EVENTS_CHOICES_B_TW from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_TW,
  ...EVENTS_NATIONS_TW,
  ...EVENTS_CHAINS_TW,
  ...EVENTS_CULTURE_A_TW,
  ...EVENTS_CULTURE_B_TW,
  ...EVENTS_FUTURE_A_TW,
  ...EVENTS_FUTURE_B_TW,
  ...EVENTS_COMMON_LOGS_TW,
  ...EVENTS_COMMON_CHOICES_TW,
  ...EVENTS_CHOICES_A_TW,
  ...EVENTS_CHOICES_B_TW,
  'media.ambient': {
    state: '年度施政按計畫平穩推進',
    market: '主權債券今日平盤窄幅震盪',
    tabloid: '國會茶水間今日熱議新咖啡豆',
  },
};

export default EVENT_COPY;
