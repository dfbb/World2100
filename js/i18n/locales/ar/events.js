import EVENTS_HISTORY_AR from './events_history.js';
import EVENTS_NATIONS_AR from './events_nations.js';
import EVENTS_CHAINS_AR from './events_chains.js';
import EVENTS_CULTURE_A_AR from './events_culture_a.js';
import EVENTS_CULTURE_B_AR from './events_culture_b.js';
import EVENTS_FUTURE_A_AR from './events_future_a.js';
import EVENTS_FUTURE_B_AR from './events_future_b.js';
import EVENTS_COMMON_LOGS_AR from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_AR from './events_common_choices.js';
import EVENTS_CHOICES_A_AR from './events_choices_a.js';
import EVENTS_CHOICES_B_AR from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_AR,
  ...EVENTS_NATIONS_AR,
  ...EVENTS_CHAINS_AR,
  ...EVENTS_CULTURE_A_AR,
  ...EVENTS_CULTURE_B_AR,
  ...EVENTS_FUTURE_A_AR,
  ...EVENTS_FUTURE_B_AR,
  ...EVENTS_COMMON_LOGS_AR,
  ...EVENTS_COMMON_CHOICES_AR,
  ...EVENTS_CHOICES_A_AR,
  ...EVENTS_CHOICES_B_AR,
  'media.ambient': {
    state: 'الإدارة السنوية تمضي بسلاسة على المسار المرسوم',
    market: 'عوائد السندات السيادية تتحرك بهدوء مستقر اليوم',
    tabloid: 'مقصف البرلمان يناقش حبوب القهوة الجديدة',
  },
};

export default EVENT_COPY;
