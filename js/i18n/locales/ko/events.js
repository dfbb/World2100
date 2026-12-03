import EVENTS_HISTORY_KO from './events_history.js';
import EVENTS_NATIONS_KO from './events_nations.js';
import EVENTS_CHAINS_KO from './events_chains.js';
import EVENTS_CULTURE_A_KO from './events_culture_a.js';
import EVENTS_CULTURE_B_KO from './events_culture_b.js';
import EVENTS_FUTURE_A_KO from './events_future_a.js';
import EVENTS_FUTURE_B_KO from './events_future_b.js';
import EVENTS_COMMON_LOGS_KO from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_KO from './events_common_choices.js';
import EVENTS_CHOICES_A_KO from './events_choices_a.js';
import EVENTS_CHOICES_B_KO from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_KO,
  ...EVENTS_NATIONS_KO,
  ...EVENTS_CHAINS_KO,
  ...EVENTS_CULTURE_A_KO,
  ...EVENTS_CULTURE_B_KO,
  ...EVENTS_FUTURE_A_KO,
  ...EVENTS_FUTURE_B_KO,
  ...EVENTS_COMMON_LOGS_KO,
  ...EVENTS_COMMON_CHOICES_KO,
  ...EVENTS_CHOICES_A_KO,
  ...EVENTS_CHOICES_B_KO,
  'media.ambient': {
    state: '금년도 국정은 계획대로 순항 중',
    market: '국채 수익률 오늘도 평온한 보합세',
    tabloid: '국회 탕비실 원두 교체 놓고 설전',
  },
};

export default EVENT_COPY;
