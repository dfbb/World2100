import EVENTS_HISTORY_HI from './events_history.js';
import EVENTS_NATIONS_HI from './events_nations.js';
import EVENTS_CHAINS_HI from './events_chains.js';
import EVENTS_CULTURE_A_HI from './events_culture_a.js';
import EVENTS_CULTURE_B_HI from './events_culture_b.js';
import EVENTS_FUTURE_A_HI from './events_future_a.js';
import EVENTS_FUTURE_B_HI from './events_future_b.js';
import EVENTS_COMMON_LOGS_HI from './events_common_logs.js';
import EVENTS_COMMON_CHOICES_HI from './events_common_choices.js';
import EVENTS_CHOICES_A_HI from './events_choices_a.js';
import EVENTS_CHOICES_B_HI from './events_choices_b.js';

export const EVENT_COPY = {
  ...EVENTS_HISTORY_HI,
  ...EVENTS_NATIONS_HI,
  ...EVENTS_CHAINS_HI,
  ...EVENTS_CULTURE_A_HI,
  ...EVENTS_CULTURE_B_HI,
  ...EVENTS_FUTURE_A_HI,
  ...EVENTS_FUTURE_B_HI,
  ...EVENTS_COMMON_LOGS_HI,
  ...EVENTS_COMMON_CHOICES_HI,
  ...EVENTS_CHOICES_A_HI,
  ...EVENTS_CHOICES_B_HI,
  'media.ambient': {
    state: 'वार्षिक प्रशासन सुचारू रूप से पटरी पर है',
    market: 'सॉवरेन बॉन्ड यील्ड आज शांत और स्थिर हैं',
    tabloid: 'संसद कैंटीन में नई कॉफी बीन्स पर गरमागरम बहस',
  },
};

export default EVENT_COPY;
