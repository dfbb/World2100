import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { COUNTRIES_193 } from '../js/data/countries_193.js';
import { ENDINGS } from '../js/data/endings.js';
import { POLICY_SLOTS, FACTION_PAIRS, FACTIONS_BY_ID } from '../js/data/factions.js';
import { TECH_TRACKS, SINGULARITY_WONDERS } from '../js/data/techs.js';
import { SYNERGY_RULES } from '../js/data/causal_graph.js';
import {
  AUTHORED_EVENTS,
  GENERATED_EVENTS,
  ALL_SKELETONS,
  CULTURE_IDS,
  RESOURCE_TAGS,
  EVENT_ILLUSTRATION_KEYS,
} from '../js/data/events/index.js';
import { MOOD_KEYS } from '../js/engine/mood.js';
import { CARDS_112, LANE_IDS, SINK_WONDERS } from '../js/data/cards_112.js';
import { SIM_BLOCS } from '../js/data/sim_design.js';
import {
  LOCALE_BUNDLE_VERSION,
  SUPPORTED_LANGS,
  countryName,
  normalizeLocaleSliceModule,
} from '../js/i18n/index.js';

export const CARD_FIELDS = Object.freeze(['name', 'tagline', 'upside', 'tradeoff', 'synergy_hint']);
export const LANE_FIELDS = Object.freeze(['name', 'desc']);
export const BLOC_FIELDS = Object.freeze(['name', 'doctrine']);
export const SINK_WONDER_FIELDS = Object.freeze(['name', 'desc']);
export const CUSTOM_BLOC_NAME_COUNT = 12;
const DEFAULT_CARD_IDS = Object.freeze(CARDS_112.map((c) => c.id));
const DEFAULT_BLOC_IDS = Object.freeze(SIM_BLOCS.map((b) => b.id));
const DEFAULT_SINK_WONDER_IDS = Object.freeze(Object.values(SINK_WONDERS));

export const CULTURE_PACK_SLOTS = Object.freeze([
  'metroHub', 'civicLandmark', 'flagshipIndustry', 'exportGood', 'foodRitual',
  'festival', 'civicDrink', 'bureaucracyProp', 'mediaTrope', 'youthTrend',
  'infraBottleneck', 'energySource', 'climateStress', 'heritageGuild', 'marketHub',
  'transitMode', 'sportObsession', 'satireTitle', 'sciFiTwist', 'transitCorridor',
]);

export const RESOURCE_PACK_SLOTS = Object.freeze([
  'geoFeature', 'asset', 'chokePoint', 'localLobby', 'exportPartner',
  'crisisTrigger', 'megaproject', 'folkSaying', 'globalNiche', 'era3Dream',
]);

const ALLOWED_CULTURE_TOKENS = new Set(['country', 'year', ...CULTURE_PACK_SLOTS]);
const ALLOWED_RESOURCE_TOKENS = new Set(['country', 'year', ...RESOURCE_PACK_SLOTS]);
const EXPANSION_SAMPLE_VARS = Object.freeze({ country: 'Testland', year: 2040 });

const BANNED_CITY_WORD_BOUNDED_CI = [
  // English & international Latin single-nation capitals/cities/landmarks
  'Paris', 'London', 'Londres', 'Tokyo', 'Tokio', 'Beijing', 'Peking', 'Pequim', 'Pek[ií]n',
  'Shanghai', 'Seoul', 'Se[uú]l', 'Moscow', 'Moscou', 'Mosc[uú]', 'Moskau',
  'New York', 'Nueva York', 'Nova York', 'Washington', 'New Delhi', 'Nueva Delhi', 'Nova D[eé]lhi',
  'Delhi', 'Mumbai', 'Cairo', 'El Cairo', 'Kairo', 'Riyadh', 'Nairobi', 'Lagos',
  'Sydney', 'Melbourne', 'Rio de Janeiro', 'S[aã]o Paulo', 'Berlin', 'Berl[ií]n',
  'Munich', 'M[uü]nchen', 'Munique', 'Rome', 'Roma', 'Milan', 'Mil[aá]n', 'Mailand',
  'Madrid', 'Barcelona', 'Istanbul', 'Estambul', 'Istambul', 'Ankara',
  'Tehran', 'Teher[aá]n', 'Teer[aã]', 'Jakarta', 'Jacarta', 'Bangkok', 'Bangcoc',
  'Singapore', 'Singapur', 'Singapura', 'Manila',
  'Warsaw', 'Varsovia', 'Varsovie', 'Warschau', 'Prague', 'Praga', 'Prag',
  'Vienna', 'Viena', 'Vienne', 'Wien', 'Zurich', 'Z[uü]rich', 'Geneva', 'Ginebra', 'Gen[eè]ve', 'Genf',
  'Lisbon', 'Lisboa', 'Lisbonne', 'Lissabon', 'Dublin', 'Athens', 'Atenas', 'Athen', 'Ath[eè]nes',
  'Belgrade', 'Zagreb', 'Sofia', 'Bucharest', 'Budapest', 'Kyiv', 'Kiev', 'Minsk',
  'Stockholm', 'Oslo', 'Copenhagen', 'Helsinki', 'Amsterdam',
  'Brussels', 'Bruselas', 'Bruxelles', 'Br[uü]ssel', 'Ottawa', 'Toronto', 'Auckland',
  'Buenos Aires', 'Bogot[aá]', 'Santiago', 'Mexico City', 'Havana', 'Caracas',
  'Pretoria', 'Johannesburg', 'Cape Town', 'Addis Ababa', 'Algiers', 'Casablanca',
  'Tunis', 'Tripoli', 'Dhaka', 'Karachi', 'Islamabad', 'Kathmandu', 'Colombo',
  'Hanoi', 'Saigon', 'Yangon', 'Phnom Penh', 'Vientiane', 'Kuala Lumpur',
  'Doha', 'Dubai', 'Abu Dhabi', 'Baghdad', 'Damascus', 'Amman', 'Beirut', 'Muscat', 'Sanaa', 'Kabul',
  'Tbilisi', 'Yerevan', 'Astana', 'Almaty', 'Tashkent',
  'Accra', 'Dakar', 'Abidjan', 'Kinshasa', 'Luanda', 'Maputo', 'Harare', 'Lusaka',
  'Kampala', 'Kigali', 'Dar es Salaam', 'Suva', 'Kingston', 'Nassau', 'Pyongyang', 'Ulaanbaatar',
  'Hong Kong', 'Taipei', 'Shenzhen', 'Guangzhou', 'Osaka', 'Kyoto', 'Busan',
  'Jerusalem', 'Tel Aviv', 'Los Angeles', 'Chicago', 'San Francisco',
  'Silicon Valley', 'Hollywood', 'Wall Street', 'Broadway',
  'Akihabara', 'Shibuya', 'Gangnam', 'Bollywood', 'Nollywood',
  'Kremlin', 'Pentagon', 'Westminster', 'White House',
  // Russian Cyrillic major capitals/cities
  'Париж(?:[аеу]|ем)?', 'Лондон[аеу]?', 'Токио', 'Пекин[аеу]?', 'Шанха[йяею]', 'Сеул[аеу]?',
  'Москв[аыуеой]', 'Нью-Йорк[аеу]?', 'Вашингтон[аеу]?', 'Нью-Дели', 'Мумбаи', 'Каир[аеу]?',
  'Эр-Рияд[аеу]?', 'Найроби', 'Лагос[аеу]?', 'Сидне[йяею]', 'Берлин[аеу]?', 'Рим[аеу]?',
  'Мадрид[аеу]?', 'Стамбул[аеу]?', 'Тегеран[аеу]?', 'Джакарт[аыуеой]', 'Бангкок[аеу]?',
  'Сингапур[аеу]?', 'Манил[аыуеой]', 'Варшав[аыуеой]', 'Праг[аиуеой]', 'Цюрих[аеу]?', 'Женев[аыуеой]',
  // Arabic major capitals/cities (allowing common single-letter proclitics)
  '[وبلكف]?(?:باريس|لندن|طوكيو|بكين|شنغهاي|سيول|موسكو|نيويورك|واشنطن|نيودلهي|مومباي|القاهرة|الرياض|نيروبي|لاغوس|سيدني|برلين|روما|مدريد|إسطنبول|اسطنبول|طهران|جاكرتا|بانكوك|سنغافورة|مانيلا|وارسو|براغ|فيينا|زيورخ|جنيف)',
  // Hindi Devanagari major capitals/cities
  'पेरिस', 'लंदन', 'टोक्यो', 'बीजिंग', 'शंघाई', 'सियोल', 'मॉस्को', 'न्यूयॉर्क', 'वाशिंगटन',
  'नई दिल्ली', 'मुंबई', 'काहिरा', 'रियाद', 'नैरोबी', 'लागोस', 'सिडनी', 'बर्लिन', 'रोम',
  'मैड्रिड', 'इस्तांबुल', 'तेहरान', 'जकार्ता', 'बैंकॉक', 'सिंगापुर', 'मनीला', 'वारसॉ',
  'प्राग', 'वियना', 'ज्यूरिख', 'जिनेवा',
];

const BANNED_CITY_UNBOUNDED_SCRIPTS = [
  // Simplified & Traditional Chinese / Japanese Kanji
  '巴黎', '伦敦', '倫敦', '东京', '東京', '北京', '上海', '首尔', '首爾', '莫斯科',
  '纽约', '紐約', '华盛顿', '華盛頓', '新德里', '德里', '孟买', '孟買', '开罗', '開羅',
  '利雅得', '利雅德', '内罗毕', '奈洛比', '拉各斯', '拉哥斯', '悉尼', '雪梨', '墨尔本', '墨爾本',
  '里约', '里約', '圣保罗', '聖保羅', '柏林', '慕尼黑', '罗马', '羅馬', '米兰', '米蘭',
  '马德里', '馬德里', '巴塞罗那', '巴塞隆納', '伊斯坦布尔', '伊斯坦堡', '安卡拉', '德黑兰', '德黑蘭',
  '雅加达', '雅加達', '曼谷', '新加坡', '马尼拉', '馬尼拉', '华沙', '華沙', '布拉格',
  '维也纳', '維也納', '苏黎世', '蘇黎世', '日内瓦', '日內瓦', '里斯本', '都柏林', '雅典',
  '贝尔格莱德', '萨格勒布', '索非亚', '布加勒斯特', '布达佩斯', '基辅', '明斯克',
  '斯德哥尔摩', '奥斯陆', '哥本哈根', '赫尔辛基', '阿姆斯特丹', '布鲁塞尔', '渥太华', '多伦多',
  '奥克兰', '布宜诺斯艾利斯', '利马', '波哥大', '圣地亚哥', '墨西哥城', '哈瓦那', '加拉加斯',
  '比勒陀利亚', '约翰内斯堡', '开普敦', '亚的斯亚贝巴', '阿尔及尔', '拉巴特', '卡萨布兰卡',
  '突尼斯市', '的黎波里', '达卡', '卡拉奇', '伊斯兰堡', '加德满都', '科伦坡', '河内', '西贡',
  '仰光', '金边', '万象', '吉隆坡', '多哈', '迪拜', '阿布扎比', '巴格达', '大马士革', '安曼',
  '贝鲁特', '马斯喀特', '萨那', '喀布尔', '巴库', '第比利斯', '埃里温', '阿斯塔纳', '阿拉木图',
  '塔什干', '阿克拉', '达喀尔', '阿比让', '金沙萨', '罗安达', '马普托', '哈拉雷', '卢萨卡',
  '坎帕拉', '基加利', '达累斯萨拉姆', '苏瓦', '金斯敦', '拿骚', '平壤', '乌兰巴托',
  '香港', '台北', '臺北', '深圳', '广州', '廣州', '大阪', '京都', '釜山', '耶路撒冷', '特拉维夫',
  '洛杉矶', '洛杉磯', '芝加哥', '旧金山', '舊金山', '硅谷', '矽谷', '好莱坞', '好萊塢',
  '华尔街', '華爾街', '百老汇', '百老匯', '秋叶原', '秋葉原', '涩谷', '澀谷',
  '宝莱坞', '寶萊塢', '诺莱坞', '克里姆林', '五角大楼', '五角大廈', '威斯敏斯特', '白宫', '白宮', '故宫', '故宮',
  // Japanese Katakana
  'パリ', 'ロンドン', 'ソウル', 'モスクワ', 'ニューヨーク', 'ワシントン', 'ニューデリー', 'ムンバイ',
  'カイロ', 'リヤド', 'ナイロビ', 'ラゴス', 'シドニー', 'ベルリン', 'ローマ', 'マドリード',
  'イスタンブール', 'テヘラン', 'ジャカルタ', 'バンコク', 'シンガポール', 'マニラ',
  'ワルシャワ', 'プラハ', 'ウィーン', 'チューリッヒ', 'ジュネーブ', 'リオデジャネイロ',
  // Korean Hangul
  '파리', '런던', '도쿄', '베이징', '상하이', '서울', '모스크바', '뉴욕', '워싱턴',
  '뉴델리', '뭄바이', '카이로', '리야드', '나이로비', '라고스', '시드니', '베를린', '로마',
  '마드리드', '이스탄불', '테헤란', '자카르타', '방콕', '싱가포르', '마닐라',
  '바르샤바', '프라하', '취리히', '제네바', '리우데자네이루',
];

export const BANNED_CITY_RE = new RegExp(
  `(?<![\\p{L}\\p{M}\\p{N}_])(?:${BANNED_CITY_WORD_BOUNDED_CI.join('|')})(?![\\p{L}\\p{M}\\p{N}_])|(?:${BANNED_CITY_UNBOUNDED_SCRIPTS.join('|')})`,
  'iu',
);

// Capitalized-only tokens to avoid false positives on common lowercase words
// (pt/es "rio"=river, id "lima"=five, id "baku"=raw/standard, fr "rabat"=flap, "riad"=courtyard house)
const BANNED_CITY_CASE_SENSITIVE_RE = /(?<![\p{L}\p{M}\p{N}_])(?:Rio|Lima|Baku|Rabat|Riad)(?![\p{L}\p{M}\p{N}_])/u;

export function findBannedCity(str) {
  const raw = String(str ?? '');
  const m1 = raw.match(BANNED_CITY_RE);
  if (m1) return m1[0];
  const m2 = raw.match(BANNED_CITY_CASE_SENSITIVE_RE);
  return m2 ? m2[0] : null;
}

export function normalizePrefix40(str) {
  return String(str ?? '').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 40);
}

function interpolateTemplate(template, vars) {
  if (typeof template !== 'string') return '';
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) => {
    if (!Object.hasOwn(vars, name) || vars[name] === undefined || vars[name] === null) {
      return match;
    }
    return String(vars[name]);
  });
}

function collectStrings(node, prefix = '', out = []) {
  if (typeof node === 'string') {
    out.push([prefix, node]);
  } else if (node && typeof node === 'object') {
    for (const [k, v] of Object.entries(node)) {
      collectStrings(v, prefix ? `${prefix}.${k}` : k, out);
    }
  }
  return out;
}

function hasExpansionData(bundle) {
  return Boolean(
    bundle && (
      bundle.culturePacks !== undefined
      || bundle.resourcePacks !== undefined
      || bundle.eventSkeletons !== undefined
    ),
  );
}

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_LOCALES_DIR = path.join(ROOT_DIR, 'js', 'i18n', 'locales');
const DEFAULT_MOOD_PATH = path.join(ROOT_DIR, 'js', 'engine', 'mood.js');
const DEFAULT_REVIEW_ENGINE_PATH = path.join(ROOT_DIR, 'js', 'engine', 'chronicle_review.js');
const HARDCODED_CJK_RE = /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/;
const SUPPORTED_CODE_SET = new Set(SUPPORTED_LANGS.map((l) => l.code));
const CJK_LANGS = new Set(['zh-CN', 'zh-TW', 'ja', 'ko']);
const NON_LATIN_LANGS = new Set(['zh-CN', 'zh-TW', 'ja', 'ko', 'hi', 'ar', 'ru']);

const DEFAULT_ALLOWLIST = new Set([
  'AI', 'GDP', 'GNP', 'PC', 'UN', 'EU', 'NATO', 'BRICS', 'AGI', 'ISO',
  'STEM', 'UBI', 'QE', 'EMALS', 'SMR', 'LEO', 'UHV',
  'IMF', 'WTO', 'WHO', 'UNESCO', 'OECD', 'OPEC', 'G7', 'G20', 'APEC', 'ASEAN',
  'CO2', 'CEO', 'IPO', 'IT', 'VR', 'AR', 'XR', 'DNA', 'RNA', 'USB',
  'SaaS', 'App', 'Wi-Fi', 'WiFi', '5G', '6G', 'Lv', 'S$', 'USD', 'EUR',
  'RMB', 'CNY', 'PPP', 'ESG', 'EV', 'ICBM', 'GPS', 'SIM', 'API', 'CPU',
  'GPU', 'LLM', 'KPI', 'ROI', 'PR', 'HR', 'NGO', 'R&D', 'IQ', 'EQ',
  'TV', 'VIP', 'UFO', 'OK', 'No', 'VS', 'EXTRA', 'World2100', 'Dr',
]);

const ENGLISH_STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'for', 'with', 'that', 'this', 'these', 'those',
  'from', 'your', 'our', 'their', 'into', 'onto', 'will', 'would', 'could', 'should',
  'can', 'may', 'are', 'is', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'not',
  'while', 'when', 'where', 'who', 'which', 'what', 'every', 'plus', 'than', 'under',
  'over', 'about', 'after', 'before', 'never', 'always', 'they', 'them', 'you', 'we',
  'it', 'its', 'to', 'of', 'in', 'on', 'at', 'by', 'as', 'per', 'yr', 'yrs',
]);

function isAllowlistedCardToken(tok, extraAllowlist) {
  if (!tok) return true;
  if (DEFAULT_ALLOWLIST.has(tok) || extraAllowlist.has(tok)) return true;
  const upper = tok.toUpperCase();
  if (DEFAULT_ALLOWLIST.has(upper) || extraAllowlist.has(upper)) return true;
  return false;
}

export function findEnglishSentenceLeak(baseEnStr, targetStr, targetLang, extraAllowlist = new Set()) {
  if (!targetLang || targetLang === 'en') return null;
  if (typeof targetStr !== 'string' || targetStr.trim().length === 0) return null;

  const trimmedTarget = targetStr.trim();
  const trimmedBase = typeof baseEnStr === 'string' ? baseEnStr.trim() : '';

  if (trimmedBase && trimmedTarget === trimmedBase) {
    const residual = stripAllowlistedTokens(trimmedTarget, extraAllowlist);
    if (residual && residual.length >= 3) {
      return 'identical to en';
    }
  }

  if (trimmedBase) {
    const normTarget = trimmedTarget.replace(/\s+/g, ' ').toLowerCase();
    const clauses = trimmedBase.split(/[.!?—;\n]+/);
    for (const rawClause of clauses) {
      const clause = rawClause.replace(/\{[^}]*\}/g, ' ').replace(/\s+/g, ' ').trim();
      if (clause.length < 40) continue;
      const nonAllowWords = (clause.match(/[A-Za-z][A-Za-z0-9&'-]*/g) || [])
        .filter((w) => !isAllowlistedCardToken(w, extraAllowlist));
      if (nonAllowWords.length >= 6 && normTarget.includes(clause.toLowerCase())) {
        return `copied en clause "${clause.slice(0, 60)}"`;
      }
    }
  }

  if (NON_LATIN_LANGS.has(targetLang)) {
    const stripped = trimmedTarget.replace(/\{[^}]*\}/g, ' ');
    const runs = stripped.match(/[A-Za-z][A-Za-z0-9&',/\-\s]{16,}[A-Za-z]/g) || [];
    for (const run of runs) {
      const words = (run.match(/[A-Za-z][A-Za-z0-9&'-]*/g) || [])
        .filter((w) => w.length >= 1 && !isAllowlistedCardToken(w, extraAllowlist));
      if (words.length < 6) continue;
      let stopHits = 0;
      for (const w of words) {
        if (ENGLISH_STOPWORDS.has(w.toLowerCase())) stopHits += 1;
      }
      if (stopHits >= 2) {
        return `untranslated English run "${run.replace(/\s+/g, ' ').trim().slice(0, 60)}"`;
      }
    }
  }

  return null;
}

// Strictly case-sensitive internal camelCase identifier & locale residual guards (Spec §6.5)
const BANNED_INTERNAL_IDENTIFIERS_RE = /\b(?:secretLedger|nukeStatus|budgetFocus|diploStance|regimeTrack|secretProject|powerScore|prosperityScore)\b/g;
const LOWER_CAMELCASE_RE = /\b[a-z]+[A-Z][A-Za-z0-9]*\b/g;
const CAMELCASE_TECH_ALLOWLIST = new Set([
  'mRNA', 'DeFi', 'Web3', 'SaaS', 'iOS', 'WiFi', 'AfCFTA', 'kWh', 'MWh', 'TWh',
]);
const ZH_RESIDUAL_RULES = [
  { re: /EXTRA/, label: 'EXTRA' },
  { re: /Era I\b/, label: 'Era I' },
  { re: /\(Power\)/, label: '(Power)' },
  { re: /\(Prosperity\)/, label: '(Prosperity)' },
  { re: /\bClub\b/, label: 'Club' },
];
const LOCALE_UI_RESIDUAL_RULES = {
  pt: [
    { re: /\bPowerScore\b/, label: 'PowerScore' },
    { re: /\bProsperityScore\b/, label: 'ProsperityScore' },
  ],
  fr: [
    { re: /\bGDP\b/, label: 'GDP' },
    { re: /\bPPP\b/, label: 'PPP' },
    { re: /\bvs 2000\b/i, label: 'vs 2000' },
  ],
  ar: [
    { re: /(?<![A-Za-z0-9])R&D(?![A-Za-z0-9])/, label: 'R&D' },
  ],
};

function checkCopyLeakGuards(ctx, langCode, val, section, keyPath) {
  if (typeof val !== 'string' || val.trim().length === 0) return;
  const stripped = val.replace(/\{[^}]*\}/g, ' ');

  const explicitHits = new Set(stripped.match(BANNED_INTERNAL_IDENTIFIERS_RE) || []);
  for (const tok of explicitHits) {
    ctx.errors.push(`Leaked internal identifier "${tok}" at ${langCode}.${keyPath}`);
  }

  const camelHits = new Set(stripped.match(LOWER_CAMELCASE_RE) || []);
  for (const tok of camelHits) {
    if (CAMELCASE_TECH_ALLOWLIST.has(tok) || explicitHits.has(tok)) continue;
    ctx.errors.push(`Leaked lowercase camelCase identifier "${tok}" at ${langCode}.${keyPath}`);
  }

  if ((langCode === 'zh-CN' || langCode === 'zh-TW') && (section === 'ui' || section === 'endings')) {
    for (const rule of ZH_RESIDUAL_RULES) {
      if (rule.re.test(stripped)) {
        ctx.errors.push(`Residual English token "${rule.label}" at ${langCode}.${keyPath}`);
      }
    }
  }

  if (section === 'ui') {
    const uiRules = LOCALE_UI_RESIDUAL_RULES[langCode];
    if (uiRules) {
      for (const rule of uiRules) {
        if (rule.re.test(stripped)) {
          ctx.errors.push(`Residual unlocalized token "${rule.label}" at ${langCode}.${keyPath}`);
        }
      }
    }
    if ((langCode === 'ja' || langCode === 'ko') && keyPath === 'ui.newspaper.extra_badge' && /EXTRA/.test(stripped)) {
      ctx.errors.push(`Residual English token "EXTRA" at ${langCode}.${keyPath}`);
    }
  }
}

export function extractPlaceholders(str) {
  const matches = String(str ?? '').match(/\{([a-zA-Z0-9_]+)\}/g);
  return matches ? [...new Set(matches)].sort() : [];
}

function extractBraceTokens(str) {
  const raw = String(str ?? '');
  const tokens = raw.match(/\{[^}\n]*\}/g) || [];
  const openCount = (raw.match(/\{/g) || []).length;
  const closeCount = (raw.match(/\}/g) || []).length;
  const set = new Set(tokens);
  if (openCount !== closeCount) {
    set.add('<unbalanced_brace>');
  }
  return [...set].sort();
}

function sameArray(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

function collectMoodKeys(moodSrcPath) {
  if (!fs.existsSync(moodSrcPath)) return [];
  const src = fs.readFileSync(moodSrcPath, 'utf8');
  return [...new Set([...src.matchAll(/['"](mood\.[a-zA-Z0-9_.]+)['"]/g)].map((m) => m[1]))];
}

function buildRequiredUiKeys(moodKeys) {
  const requiredKeys = new Set(moodKeys);
  for (const mKey of MOOD_KEYS) {
    requiredKeys.add(`mood.label.${mKey}`);
    requiredKeys.add(`mood.public.${mKey}`);
  }
  for (const slot of Object.values(POLICY_SLOTS)) {
    requiredKeys.add(slot.labelKey);
    for (const opt of Object.values(slot.options)) {
      requiredKeys.add(opt.labelKey);
    }
  }
  for (const pair of FACTION_PAIRS) requiredKeys.add(pair.labelKey);
  for (const faction of Object.values(FACTIONS_BY_ID)) requiredKeys.add(faction.labelKey);
  for (const track of Object.values(TECH_TRACKS)) requiredKeys.add(track.labelKey);
  for (const wonder of Object.values(SINGULARITY_WONDERS)) requiredKeys.add(wonder.labelKey);
  for (const syn of SYNERGY_RULES) requiredKeys.add(`synergy.${syn.id}`);
  for (const key of EVENT_ILLUSTRATION_KEYS) requiredKeys.add(`subtype.${key}`);
  return requiredKeys;
}

function stripAllowlistedTokens(str, extraAllowlist) {
  let cleaned = String(str ?? '').replace(/\{[^}]+\}/g, ' ');
  for (const tok of DEFAULT_ALLOWLIST) {
    if (/[&$-]/.test(tok)) {
      const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      cleaned = cleaned.replace(new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, 'g'), ' ');
    }
  }
  for (const tok of extraAllowlist) {
    if (/[&$-]/.test(tok)) {
      const escaped = tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      cleaned = cleaned.replace(new RegExp(`(?<![A-Za-z0-9])${escaped}(?![A-Za-z0-9])`, 'g'), ' ');
    }
  }
  const tokens = cleaned.split(/(\s+|[.,!?;:'"()[\]/\\–—\-+%$€£¥×·@#&*+=<>|~`]+)/);
  cleaned = tokens
    .map((tok) => {
      if (!tok) return '';
      if (DEFAULT_ALLOWLIST.has(tok) || extraAllowlist.has(tok)) return ' ';
      return tok;
    })
    .join('');
  return cleaned
    .replace(/[\d\s.,!?;:'"()[\]/\\–—\-+%$€£¥×·@#&*+=<>|~`]+/g, ' ')
    .trim();
}

function maybeWarnUntranslated(baseStr, targetStr, label, baseLang, targetLang, extraAllowlist, untranslatedWarnings) {
  if (!baseLang || !targetLang || baseLang === targetLang) return;
  if (targetLang === 'zh-TW' && baseLang === 'zh-CN') return;
  if (targetStr !== baseStr) return;

  const residual = stripAllowlistedTokens(targetStr, extraAllowlist);
  if (!residual || residual.length < 3) return;

  const words = residual.split(/\s+/).filter(Boolean);
  if (NON_LATIN_LANGS.has(targetLang) || NON_LATIN_LANGS.has(baseLang) || words.length >= 2 || residual.length >= 10) {
    untranslatedWarnings.push(`Possible untranslated string at ${targetLang}.${label} (identical to ${baseLang})`);
  }
}

function checkStringEntry(ctx, baseStr, targetStr, label, kind = 'generic') {
  const {
    baseLang,
    lang,
    missingKeys,
    emptyKeys,
    placeholderMismatches,
    lengthWarnings,
    untranslatedWarnings,
    errors,
    mediaMaxChars,
    uiMaxChars,
    uiBloatRatio,
    extraAllowlist,
  } = ctx;

  if (targetStr === undefined) {
    missingKeys.push(label);
    errors.push(`Missing ${lang} translation key: ${label}`);
    return;
  }
  if (typeof targetStr !== 'string' || targetStr.trim().length === 0) {
    emptyKeys.push(label);
    errors.push(`Empty or missing string at ${lang}.${label}`);
    return;
  }
  if (typeof baseStr !== 'string' || baseStr.trim().length === 0) {
    return;
  }

  const expected = extractPlaceholders(baseStr);
  const actual = extractBraceTokens(targetStr);
  if (!sameArray(expected, actual)) {
    placeholderMismatches.push({ key: label, expected, actual });
    errors.push(
      `Placeholder mismatch at ${label}: ${baseLang}=[${expected.join(', ')}] vs ${lang}=[${actual.join(', ')}]`,
    );
  }

  if (kind === 'media' && targetStr.length > mediaMaxChars) {
    lengthWarnings.push(
      `Media comment length warning at ${lang}.${label}: ${targetStr.length} chars > ${mediaMaxChars}`,
    );
  } else if (kind === 'ui') {
    const allowedLen = Math.max(36, Math.ceil(baseStr.length * uiBloatRatio));
    if (targetStr.length > uiMaxChars || targetStr.length > allowedLen) {
      lengthWarnings.push(
        `UI length bloat warning at ${lang}.${label}: ${targetStr.length} chars (base=${baseStr.length}, limit=${Math.min(uiMaxChars, allowedLen)})`,
      );
    }
  }

  maybeWarnUntranslated(baseStr, targetStr, label, baseLang, lang, extraAllowlist, untranslatedWarnings);
}

function validateUiSection(ctx, baseUi, targetUi, requiredKeys) {
  if (!baseUi || typeof baseUi !== 'object') {
    ctx.missingKeys.push('ui');
    ctx.errors.push(`Missing UI_COPY for ${ctx.baseLang}`);
    return 0;
  }
  if (!targetUi || typeof targetUi !== 'object') {
    ctx.missingKeys.push('ui');
    ctx.errors.push(`Missing UI_COPY for ${ctx.lang}`);
    return 0;
  }

  const baseKeys = Object.keys(baseUi).sort();
  const targetKeys = Object.keys(targetUi).sort();
  const baseSet = new Set(baseKeys);

  for (const k of baseKeys) {
    const bVal = baseUi[k];
    if (typeof bVal !== 'string' || bVal.trim().length === 0) {
      ctx.emptyKeys.push(`base.ui.${k}`);
      ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.ui.${k}`);
    } else if (!ctx.skipBasePackAudit && ctx.baseLang !== ctx.lang) {
      checkCopyLeakGuards(ctx, ctx.baseLang, bVal, 'ui', `ui.${k}`);
    }
    const tVal = Object.hasOwn(targetUi, k) ? targetUi[k] : undefined;
    checkStringEntry(ctx, bVal, tVal, `ui.${k}`, 'ui');
    checkCopyLeakGuards(ctx, ctx.lang, tVal, 'ui', `ui.${k}`);
  }

  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} UI key not in ${ctx.baseLang}: ${k}`);
    }
  }

  for (const req of requiredKeys || []) {
    if (!Object.hasOwn(baseUi, req)) {
      ctx.errors.push(`Missing required UI key in ${ctx.baseLang}: ${req}`);
    }
    if (!Object.hasOwn(targetUi, req)) {
      ctx.missingKeys.push(`ui.${req}`);
      ctx.errors.push(`Missing required UI key in ${ctx.lang}: ${req}`);
    }
  }

  return baseKeys.length;
}

function validateEventsSection(ctx, baseEvents, targetEvents, eventDefs, enforceFullSchema) {
  if (!baseEvents || typeof baseEvents !== 'object') {
    ctx.missingKeys.push('events');
    ctx.errors.push(`Missing EVENT_COPY for ${ctx.baseLang}`);
    return;
  }
  if (!targetEvents || typeof targetEvents !== 'object') {
    ctx.missingKeys.push('events');
    ctx.errors.push(`Missing EVENT_COPY for ${ctx.lang}`);
    return;
  }

  const baseKeys = Object.keys(baseEvents).sort();
  const targetKeys = Object.keys(targetEvents).sort();
  const baseSet = new Set(baseKeys);
  const targetSet = new Set(targetKeys);

  for (const k of baseKeys) {
    if (!targetSet.has(k)) {
      ctx.missingKeys.push(`events.${k}`);
      ctx.errors.push(`Missing ${ctx.lang} EVENT_COPY key: ${k}`);
    }
  }
  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} EVENT_COPY key not in ${ctx.baseLang}: ${k}`);
    }
  }

  if (baseEvents['media.ambient'] || enforceFullSchema) {
    const bAmb = baseEvents['media.ambient'];
    const tAmb = targetEvents['media.ambient'];
    if (bAmb && tAmb) {
      for (const ch of ['state', 'market', 'tabloid']) {
        if (typeof bAmb[ch] !== 'string' || bAmb[ch].trim().length === 0) {
          ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.events.media.ambient.${ch}`);
        }
        checkStringEntry(ctx, bAmb[ch], tAmb[ch], `events.media.ambient.${ch}`, 'media');
      }
    } else {
      if (!tAmb) ctx.missingKeys.push('events.media.ambient');
      ctx.errors.push('Missing media.ambient in EVENT_COPY');
    }
  }

  const defById = new Map((eventDefs || []).map((ev) => [ev.id, ev]));
  const eventIds = eventDefs
    ? eventDefs.map((ev) => ev.id)
    : baseKeys.filter((k) => k !== 'media.ambient');

  for (const evId of eventIds) {
    const b = baseEvents[evId];
    const t = targetEvents[evId];
    if (!b) {
      ctx.errors.push(`Missing ${ctx.baseLang} EVENT_COPY entry for event: ${evId}`);
      continue;
    }
    if (!t) {
      if (!ctx.missingKeys.includes(`events.${evId}`)) {
        ctx.missingKeys.push(`events.${evId}`);
        ctx.errors.push(`Missing ${ctx.lang} EVENT_COPY entry for event: ${evId}`);
      }
      continue;
    }

    if (typeof b.title !== 'string' || b.title.trim().length === 0) {
      ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.events.${evId}.title`);
    }
    checkStringEntry(ctx, b.title, t.title, `events.${evId}.title`);

    if (typeof b.text !== 'string' || b.text.trim().length === 0) {
      ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.events.${evId}.text`);
    }
    checkStringEntry(ctx, b.text, t.text, `events.${evId}.text`);

    for (const ch of ['state', 'market', 'tabloid']) {
      if (typeof b.media?.[ch] !== 'string' || b.media[ch].trim().length === 0) {
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.events.${evId}.media.${ch}`);
      }
      checkStringEntry(ctx, b.media?.[ch], t.media?.[ch], `events.${evId}.media.${ch}`, 'media');
    }

    const evDef = defById.get(evId);
    const optBuckets = evDef
      ? [
          ...(evDef.options || []),
          ...(evDef.actorOptions || []),
          ...(evDef.targetOptions || []),
          ...(evDef.externalOptions || []),
        ]
      : Object.keys(b.options || {}).map((key) => ({ key }));

    for (const opt of optBuckets) {
      const bOpt = b.options?.[opt.key];
      const tOpt = t.options?.[opt.key];
      if (!bOpt) {
        ctx.errors.push(`Missing ${ctx.baseLang} option ${evId}.options.${opt.key}`);
        continue;
      }
      if (!tOpt) {
        ctx.missingKeys.push(`events.${evId}.options.${opt.key}`);
        ctx.errors.push(`Missing ${ctx.lang} option ${evId}.options.${opt.key}`);
        continue;
      }

      if (typeof bOpt.label !== 'string' || bOpt.label.trim().length === 0) {
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${evId}.${opt.key}.label`);
      }
      checkStringEntry(ctx, bOpt.label, tOpt.label, `events.${evId}.${opt.key}.label`, 'ui');

      if (typeof bOpt.outcome !== 'string' || bOpt.outcome.trim().length === 0) {
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${evId}.${opt.key}.outcome`);
      }
      checkStringEntry(ctx, bOpt.outcome, tOpt.outcome, `events.${evId}.${opt.key}.outcome`);

      if (opt.fallbackOption) {
        const fbKey = typeof opt.fallbackOption === 'string'
          ? opt.fallbackOption
          : (opt.fallbackOption.outcomeKey || 'fallbackOutcome');
        const bFb = typeof opt.fallbackOption === 'string' ? b.options?.[fbKey]?.outcome : (bOpt[fbKey] || b[fbKey]);
        const tFb = typeof opt.fallbackOption === 'string' ? t.options?.[fbKey]?.outcome : (tOpt[fbKey] || t[fbKey]);
        if (typeof bFb !== 'string' || bFb.trim().length === 0) {
          ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${evId}.${opt.key}.${fbKey}`);
        }
        checkStringEntry(ctx, bFb, tFb, `events.${evId}.${opt.key}.${fbKey}`);
      }

      if (typeof opt.dynamicEffects === 'function') {
        const declared = new Set(opt.dynamicEffects.toString().match(/outcome_[a-z0-9_]+/g) || []);
        for (const outKey of declared) {
          const bOut = bOpt[outKey] || b[outKey];
          const tOut = tOpt[outKey] || t[outKey];
          if (typeof bOut !== 'string' || bOut.trim().length === 0) {
            ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${evId}.${opt.key}.${outKey}`);
          }
          checkStringEntry(ctx, bOut, tOut, `events.${evId}.${opt.key}.${outKey}`);
        }
      }
    }
  }
}

function validateEndingsSection(ctx, baseEndings, targetEndings, endingDefs) {
  if (!baseEndings || typeof baseEndings !== 'object') {
    ctx.missingKeys.push('endings');
    ctx.errors.push(`Missing ENDING_COPY for ${ctx.baseLang}`);
    return;
  }
  if (!targetEndings || typeof targetEndings !== 'object') {
    ctx.missingKeys.push('endings');
    ctx.errors.push(`Missing ENDING_COPY for ${ctx.lang}`);
    return;
  }

  const baseKeys = Object.keys(baseEndings).sort();
  const targetKeys = Object.keys(targetEndings).sort();
  const baseSet = new Set(baseKeys);
  const targetSet = new Set(targetKeys);

  for (const k of baseKeys) {
    if (!targetSet.has(k)) {
      ctx.missingKeys.push(`endings.${k}`);
      ctx.errors.push(`Missing ${ctx.lang} ENDING_COPY key: ${k}`);
    }
  }
  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} ENDING_COPY key not in ${ctx.baseLang}: ${k}`);
    }
  }

  const endingIds = endingDefs ? endingDefs.map((d) => d.id) : baseKeys;
  for (const endId of endingIds) {
    const b = baseEndings[endId];
    const t = targetEndings[endId];
    if (!b) {
      ctx.errors.push(`Missing ${ctx.baseLang} ending translation: ${endId}`);
      continue;
    }
    if (!t) {
      if (!ctx.missingKeys.includes(`endings.${endId}`)) {
        ctx.missingKeys.push(`endings.${endId}`);
        ctx.errors.push(`Missing ${ctx.lang} ending translation: ${endId}`);
      }
      continue;
    }
    for (const field of ['title', 'summary', 'kw1', 'kw2', 'kw3', 'kw4']) {
      if (typeof b[field] !== 'string' || b[field].trim().length === 0) {
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.endings.${endId}.${field}`);
      } else if (!ctx.skipBasePackAudit && ctx.baseLang !== ctx.lang) {
        checkCopyLeakGuards(ctx, ctx.baseLang, b[field], 'endings', `endings.${endId}.${field}`);
      }
      checkStringEntry(ctx, b[field], t[field], `endings.${endId}.${field}`);
      checkCopyLeakGuards(ctx, ctx.lang, t[field], 'endings', `endings.${endId}.${field}`);
    }
  }
}

function validateReviewSection(ctx, baseReview, targetReview) {
  if (!baseReview || typeof baseReview !== 'object') {
    ctx.missingKeys.push('review');
    ctx.errors.push(`Missing REVIEW_COPY for ${ctx.baseLang}`);
    return 0;
  }
  if (!targetReview || typeof targetReview !== 'object') {
    ctx.missingKeys.push('review');
    ctx.errors.push(`Missing REVIEW_COPY for ${ctx.lang}`);
    return 0;
  }

  const baseKeys = Object.keys(baseReview).sort();
  const targetKeys = Object.keys(targetReview).sort();
  const baseSet = new Set(baseKeys);

  for (const k of baseKeys) {
    const bVal = baseReview[k];
    if (typeof bVal !== 'string' || bVal.trim().length === 0) {
      ctx.emptyKeys.push(`base.review.${k}`);
      ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.review.${k}`);
    } else if (!ctx.skipBasePackAudit && ctx.baseLang !== ctx.lang) {
      checkCopyLeakGuards(ctx, ctx.baseLang, bVal, 'review', `review.${k}`);
    }
    const tVal = Object.hasOwn(targetReview, k) ? targetReview[k] : undefined;
    checkStringEntry(ctx, bVal, tVal, `review.${k}`, 'generic');
    checkCopyLeakGuards(ctx, ctx.lang, tVal, 'review', `review.${k}`);
  }

  for (const k of targetKeys) {
    if (!baseSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} REVIEW_COPY key not in ${ctx.baseLang}: ${k}`);
    }
  }

  return baseKeys.length;
}

function checkNoBracesInPack(ctx, val, langCode, label) {
  const tokens = extractBraceTokens(val);
  if (tokens.length > 0) {
    ctx.placeholderMismatches.push({ key: label, expected: [], actual: tokens });
    ctx.errors.push(`Pack slot ${langCode}.${label} must not contain placeholders: [${tokens.join(', ')}]`);
  }
}

function checkPackCityLeak(ctx, val, langCode, label) {
  const hit = findBannedCity(val);
  if (hit) {
    ctx.errors.push(`Banned single-nation city/landmark "${hit}" leaked at ${langCode}.${label}: ${val}`);
  }
}

function validatePackSection(ctx, kind, basePacks, targetPacks, requiredIds, requiredSlots) {
  if (!basePacks || typeof basePacks !== 'object') {
    ctx.missingKeys.push(kind);
    ctx.errors.push(`Missing ${kind} for ${ctx.baseLang}`);
    return 0;
  }
  if (!targetPacks || typeof targetPacks !== 'object') {
    ctx.missingKeys.push(kind);
    ctx.errors.push(`Missing ${kind} for ${ctx.lang}`);
    return 0;
  }

  const reqIdSet = new Set(requiredIds);
  const reqSlotSet = new Set(requiredSlots);

  if (!ctx.skipBasePackAudit) {
    for (const k of Object.keys(basePacks)) {
      if (!reqIdSet.has(k)) {
        ctx.errors.push(`Extra ${ctx.baseLang} ${kind} key not in schema: ${k}`);
      }
    }
  }
  for (const k of Object.keys(targetPacks)) {
    if (!reqIdSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} ${kind} key not in schema: ${k}`);
    }
  }

  for (const packId of requiredIds) {
    const bPack = Object.hasOwn(basePacks, packId) ? basePacks[packId] : undefined;
    const tPack = Object.hasOwn(targetPacks, packId) ? targetPacks[packId] : undefined;
    if (!bPack || typeof bPack !== 'object') {
      if (!ctx.skipBasePackAudit) {
        ctx.errors.push(`Missing ${ctx.baseLang} ${kind} entry: ${packId}`);
      }
    }
    if (!tPack || typeof tPack !== 'object') {
      ctx.missingKeys.push(`${kind}.${packId}`);
      ctx.errors.push(`Missing ${ctx.lang} ${kind} entry: ${packId}`);
      continue;
    }

    if (bPack && !ctx.skipBasePackAudit) {
      for (const s of Object.keys(bPack)) {
        if (!reqSlotSet.has(s)) {
          ctx.errors.push(`Extra ${ctx.baseLang} slot ${kind}.${packId}.${s}`);
        }
      }
    }
    for (const s of Object.keys(tPack)) {
      if (!reqSlotSet.has(s)) {
        ctx.errors.push(`Extra ${ctx.lang} slot ${kind}.${packId}.${s}`);
      }
    }

    for (const slot of requiredSlots) {
      const label = `${kind}.${packId}.${slot}`;
      const bVal = bPack && Object.hasOwn(bPack, slot) ? bPack[slot] : undefined;
      const tVal = Object.hasOwn(tPack, slot) ? tPack[slot] : undefined;

      if (!ctx.skipBasePackAudit && bPack) {
        if (bVal === undefined) {
          ctx.errors.push(`Missing ${ctx.baseLang} slot: ${label}`);
        } else if (typeof bVal !== 'string' || bVal.trim().length === 0) {
          ctx.emptyKeys.push(`base.${label}`);
          ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${label}`);
        } else {
          checkNoBracesInPack(ctx, bVal, ctx.baseLang, label);
          checkPackCityLeak(ctx, bVal, ctx.baseLang, label);
        }
      }

      if (tVal === undefined) {
        ctx.missingKeys.push(label);
        ctx.errors.push(`Missing ${ctx.lang} slot: ${label}`);
        continue;
      }
      if (typeof tVal !== 'string' || tVal.trim().length === 0) {
        ctx.emptyKeys.push(label);
        ctx.errors.push(`Empty or missing string at ${ctx.lang}.${label}`);
        continue;
      }

      checkNoBracesInPack(ctx, tVal, ctx.lang, label);
      checkPackCityLeak(ctx, tVal, ctx.lang, label);
      if (typeof bVal === 'string' && bVal.trim().length > 0) {
        maybeWarnUntranslated(bVal, tVal, label, ctx.baseLang, ctx.lang, ctx.extraAllowlist, ctx.untranslatedWarnings);
      }
    }
  }

  return requiredIds.length;
}

function validateCardStringPair(ctx, baseStr, targetStr, label) {
  const { baseLang, lang, missingKeys, emptyKeys, placeholderMismatches, errors, extraAllowlist } = ctx;
  if (!ctx.skipBasePackAudit) {
    if (baseStr === undefined) {
      errors.push(`Missing ${baseLang} cards key: ${label}`);
    } else if (typeof baseStr !== 'string' || baseStr.trim().length === 0) {
      emptyKeys.push(`base.${label}`);
      errors.push(`Empty or missing string at ${baseLang}.${label}`);
    } else {
      checkCopyLeakGuards(ctx, baseLang, baseStr, 'cards', label);
    }
  }

  if (targetStr === undefined) {
    missingKeys.push(label);
    errors.push(`Missing ${lang} cards key: ${label}`);
    return;
  }
  if (typeof targetStr !== 'string' || targetStr.trim().length === 0) {
    emptyKeys.push(label);
    errors.push(`Empty or missing string at ${lang}.${label}`);
    return;
  }

  checkCopyLeakGuards(ctx, lang, targetStr, 'cards', label);

  if (typeof baseStr !== 'string' || baseStr.trim().length === 0) return;

  const enStr = baseLang === 'en' ? baseStr : (lang === 'en' ? targetStr : baseStr);
  const nonEnStr = baseLang === 'en' ? targetStr : (lang === 'en' ? baseStr : targetStr);
  const nonEnLang = baseLang === 'en' ? lang : (lang === 'en' ? baseLang : lang);

  const expected = extractPlaceholders(enStr);
  const actual = extractBraceTokens(nonEnStr);
  const enBraces = extractBraceTokens(enStr);
  if (!sameArray(expected, enBraces)) {
    placeholderMismatches.push({ key: label, expected, actual: enBraces });
    errors.push(`Malformed placeholder in en.${label}: [${enBraces.join(', ')}]`);
  } else if (!sameArray(expected, actual)) {
    placeholderMismatches.push({ key: label, expected, actual });
    errors.push(`Placeholder mismatch at ${label}: en=[${expected.join(', ')}] vs ${nonEnLang}=[${actual.join(', ')}]`);
  }

  if (nonEnLang !== 'en') {
    const leak = findEnglishSentenceLeak(enStr, nonEnStr, nonEnLang, extraAllowlist);
    if (leak) {
      errors.push(`Untranslated English leak at ${nonEnLang}.${label} (${leak})`);
    }
  }
}

function validateCardMapBucket(ctx, bucketName, baseBucket, targetBucket, requiredIds, requiredFields) {
  if (!baseBucket || typeof baseBucket !== 'object' || Array.isArray(baseBucket)) {
    if (!ctx.skipBasePackAudit) {
      ctx.errors.push(`Missing ${ctx.baseLang} cards.${bucketName}`);
    }
  }
  if (!targetBucket || typeof targetBucket !== 'object' || Array.isArray(targetBucket)) {
    ctx.missingKeys.push(`cards.${bucketName}`);
    ctx.errors.push(`Missing ${ctx.lang} cards.${bucketName}`);
    return 0;
  }

  const reqIdSet = new Set(requiredIds);
  const reqFieldSet = new Set(requiredFields);

  if (baseBucket && typeof baseBucket === 'object' && !Array.isArray(baseBucket) && !ctx.skipBasePackAudit) {
    for (const k of Object.keys(baseBucket)) {
      if (!reqIdSet.has(k)) {
        ctx.errors.push(`Extra ${ctx.baseLang} cards.${bucketName} entry not in schema: ${k}`);
      }
    }
  }
  for (const k of Object.keys(targetBucket)) {
    if (!reqIdSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} cards.${bucketName} entry not in schema: ${k}`);
    }
  }

  for (const id of requiredIds) {
    const bEntry = baseBucket && Object.hasOwn(baseBucket, id) ? baseBucket[id] : undefined;
    const tEntry = Object.hasOwn(targetBucket, id) ? targetBucket[id] : undefined;
    if (!bEntry || typeof bEntry !== 'object' || Array.isArray(bEntry)) {
      if (!ctx.skipBasePackAudit) {
        ctx.errors.push(`Missing ${ctx.baseLang} cards.${bucketName}.${id}`);
      }
    }
    if (!tEntry || typeof tEntry !== 'object' || Array.isArray(tEntry)) {
      ctx.missingKeys.push(`cards.${bucketName}.${id}`);
      ctx.errors.push(`Missing ${ctx.lang} cards.${bucketName}.${id}`);
      continue;
    }

    if (bEntry && typeof bEntry === 'object' && !ctx.skipBasePackAudit) {
      for (const f of Object.keys(bEntry)) {
        if (!reqFieldSet.has(f)) {
          ctx.errors.push(`Extra ${ctx.baseLang} field cards.${bucketName}.${id}.${f}`);
        }
      }
    }
    for (const f of Object.keys(tEntry)) {
      if (!reqFieldSet.has(f)) {
        ctx.errors.push(`Extra ${ctx.lang} field cards.${bucketName}.${id}.${f}`);
      }
    }

    for (const field of requiredFields) {
      const bVal = bEntry && Object.hasOwn(bEntry, field) ? bEntry[field] : undefined;
      const tVal = Object.hasOwn(tEntry, field) ? tEntry[field] : undefined;
      validateCardStringPair(ctx, bVal, tVal, `cards.${bucketName}.${id}.${field}`);
    }
  }

  return requiredIds.length;
}

function validateCardsSection(ctx, baseCards, targetCards, opts = {}) {
  const zero = { cardCount: 0, laneCount: 0, blocCount: 0, sinkWonderCount: 0, customBlocNameCount: 0 };
  if (!baseCards || typeof baseCards !== 'object') {
    ctx.missingKeys.push('cards');
    ctx.errors.push(`Missing cards bundle for ${ctx.baseLang}`);
    return zero;
  }
  if (!targetCards || typeof targetCards !== 'object') {
    ctx.missingKeys.push('cards');
    ctx.errors.push(`Missing cards bundle for ${ctx.lang}`);
    return zero;
  }

  const cardIds = opts.cardIds ?? DEFAULT_CARD_IDS;
  const laneIds = opts.laneIds ?? LANE_IDS;
  const blocIds = opts.blocIds ?? DEFAULT_BLOC_IDS;
  const sinkWonderIds = opts.sinkWonderIds ?? DEFAULT_SINK_WONDER_IDS;
  const customCount = opts.customBlocNameCount ?? CUSTOM_BLOC_NAME_COUNT;

  const cardCount = validateCardMapBucket(ctx, 'cards', baseCards.cards, targetCards.cards, cardIds, CARD_FIELDS);
  const laneCount = validateCardMapBucket(ctx, 'lanes', baseCards.lanes, targetCards.lanes, laneIds, LANE_FIELDS);
  const blocCount = validateCardMapBucket(ctx, 'blocs', baseCards.blocs, targetCards.blocs, blocIds, BLOC_FIELDS);
  const sinkWonderCount = validateCardMapBucket(
    ctx,
    'sinkWonders',
    baseCards.sinkWonders,
    targetCards.sinkWonders,
    sinkWonderIds,
    SINK_WONDER_FIELDS,
  );

  const bCustom = baseCards.customBlocNames;
  const tCustom = targetCards.customBlocNames;
  if (!ctx.skipBasePackAudit) {
    if (!Array.isArray(bCustom)) {
      ctx.errors.push(`Missing or non-array ${ctx.baseLang} cards.customBlocNames`);
    } else if (bCustom.length !== customCount) {
      ctx.errors.push(`Expected ${customCount} entries in ${ctx.baseLang}.cards.customBlocNames, got ${bCustom.length}`);
    }
  }
  let customBlocNameCount = 0;
  if (!Array.isArray(tCustom)) {
    ctx.missingKeys.push('cards.customBlocNames');
    ctx.errors.push(`Missing or non-array ${ctx.lang} cards.customBlocNames`);
  } else {
    if (tCustom.length !== customCount) {
      ctx.errors.push(`Expected ${customCount} entries in ${ctx.lang}.cards.customBlocNames, got ${tCustom.length}`);
    }
    const enCustomSet = new Set(
      (ctx.baseLang === 'en' ? bCustom : (ctx.lang === 'en' ? tCustom : []))
        ?.filter((s) => typeof s === 'string')
        .map((s) => s.trim()) || [],
    );
    for (let i = 0; i < customCount; i += 1) {
      const bVal = Array.isArray(bCustom) ? bCustom[i] : undefined;
      const tVal = tCustom[i];
      const label = `cards.customBlocNames[${i}]`;
      validateCardStringPair(ctx, bVal, tVal, label);
      const nonEnVal = ctx.baseLang === 'en' ? tVal : (ctx.lang === 'en' ? bVal : tVal);
      const nonEnLang = ctx.baseLang === 'en' ? ctx.lang : (ctx.lang === 'en' ? ctx.baseLang : ctx.lang);
      if (
        nonEnLang !== 'en'
        && typeof nonEnVal === 'string'
        && nonEnVal.trim().length > 0
        && nonEnVal.trim() !== (ctx.baseLang === 'en' ? String(bVal ?? '').trim() : String(tVal ?? '').trim())
        && enCustomSet.has(nonEnVal.trim())
      ) {
        ctx.errors.push(`Untranslated English leak at ${nonEnLang}.${label} (matches an en customBlocNames entry)`);
      }
    }
    customBlocNameCount = customCount;
  }

  return { cardCount, laneCount, blocCount, sinkWonderCount, customBlocNameCount };
}

function checkAllowedSkeletonTokens(ctx, str, label, langCode, allowedTokens) {
  if (!allowedTokens || typeof str !== 'string') return;
  const tokens = extractBraceTokens(str);
  const bad = [];
  for (const tok of tokens) {
    if (tok === '<unbalanced_brace>') {
      bad.push(tok);
      continue;
    }
    const m = tok.match(/^\{([a-zA-Z0-9_]+)\}$/);
    if (!m || !allowedTokens.has(m[1])) {
      bad.push(tok);
    }
  }
  if (bad.length > 0) {
    ctx.placeholderMismatches.push({ key: label, expected: [...allowedTokens].sort(), actual: bad });
    ctx.errors.push(`Unknown or invalid placeholder(s) [${bad.join(', ')}] at ${langCode}.${label}`);
  }
}

function validateSkeletonsSection(ctx, baseSkeletons, targetSkeletons, skeletonDefs) {
  if (!baseSkeletons || typeof baseSkeletons !== 'object') {
    ctx.missingKeys.push('eventSkeletons');
    ctx.errors.push(`Missing EVENT_SKELETONS for ${ctx.baseLang}`);
    return 0;
  }
  if (!targetSkeletons || typeof targetSkeletons !== 'object') {
    ctx.missingKeys.push('eventSkeletons');
    ctx.errors.push(`Missing EVENT_SKELETONS for ${ctx.lang}`);
    return 0;
  }

  const defList = Array.isArray(skeletonDefs) ? skeletonDefs : [];
  const defByKey = new Map(defList.map((s) => [s.templateKey, s]));
  const expectedKeys = defList.length > 0
    ? defList.map((s) => s.templateKey)
    : Object.keys(baseSkeletons).sort();
  const expectedSet = new Set(expectedKeys);

  if (!ctx.skipBasePackAudit) {
    for (const k of Object.keys(baseSkeletons)) {
      if (!expectedSet.has(k)) {
        ctx.errors.push(`Extra ${ctx.baseLang} EVENT_SKELETONS key not in ALL_SKELETONS: ${k}`);
      }
    }
  }
  for (const k of Object.keys(targetSkeletons)) {
    if (!expectedSet.has(k)) {
      ctx.errors.push(`Extra ${ctx.lang} EVENT_SKELETONS key not in ALL_SKELETONS: ${k}`);
    }
  }

  const checkSkelField = (bStr, tStr, label, allowedTokens, kind = 'generic') => {
    if (!ctx.skipBasePackAudit) {
      if (typeof bStr !== 'string' || bStr.trim().length === 0) {
        ctx.emptyKeys.push(`base.${label}`);
        ctx.errors.push(`Empty or missing string at ${ctx.baseLang}.${label}`);
      } else {
        checkAllowedSkeletonTokens(ctx, bStr, label, ctx.baseLang, allowedTokens);
      }
    }
    checkStringEntry(ctx, bStr, tStr, label, kind);
    if (typeof tStr === 'string' && tStr.trim().length > 0) {
      checkAllowedSkeletonTokens(ctx, tStr, label, ctx.lang, allowedTokens);
    }
  };

  for (const skelKey of expectedKeys) {
    const b = Object.hasOwn(baseSkeletons, skelKey) ? baseSkeletons[skelKey] : undefined;
    const t = Object.hasOwn(targetSkeletons, skelKey) ? targetSkeletons[skelKey] : undefined;
    if (!b || typeof b !== 'object') {
      if (!ctx.skipBasePackAudit) {
        ctx.errors.push(`Missing ${ctx.baseLang} EVENT_SKELETONS entry: ${skelKey}`);
      }
      continue;
    }
    if (!t || typeof t !== 'object') {
      ctx.missingKeys.push(`eventSkeletons.${skelKey}`);
      ctx.errors.push(`Missing ${ctx.lang} EVENT_SKELETONS entry: ${skelKey}`);
      continue;
    }

    const def = defByKey.get(skelKey);
    const allowedTokens = def
      ? (def.packType === 'resource' ? ALLOWED_RESOURCE_TOKENS : ALLOWED_CULTURE_TOKENS)
      : null;

    checkSkelField(b.title, t.title, `eventSkeletons.${skelKey}.title`, allowedTokens);
    checkSkelField(b.text, t.text, `eventSkeletons.${skelKey}.text`, allowedTokens);
    for (const ch of ['state', 'market', 'tabloid']) {
      checkSkelField(b.media?.[ch], t.media?.[ch], `eventSkeletons.${skelKey}.media.${ch}`, allowedTokens, 'media');
    }

    const optDefs = def
      ? (def.type === 'choice' ? (def.options || []) : [])
      : Object.keys(b.options || {}).map((key) => ({ key }));

    if (optDefs.length > 0) {
      const optKeySet = new Set(optDefs.map((o) => o.key));
      if (!ctx.skipBasePackAudit && b.options && typeof b.options === 'object') {
        for (const extraOpt of Object.keys(b.options)) {
          if (!optKeySet.has(extraOpt)) {
            ctx.errors.push(`Extra ${ctx.baseLang} option eventSkeletons.${skelKey}.options.${extraOpt}`);
          }
        }
      }
      if (t.options && typeof t.options === 'object') {
        for (const extraOpt of Object.keys(t.options)) {
          if (!optKeySet.has(extraOpt)) {
            ctx.errors.push(`Extra ${ctx.lang} option eventSkeletons.${skelKey}.options.${extraOpt}`);
          }
        }
      }
      for (const opt of optDefs) {
        const bOpt = b.options?.[opt.key];
        const tOpt = t.options?.[opt.key];
        if (!bOpt || typeof bOpt !== 'object') {
          if (!ctx.skipBasePackAudit) {
            ctx.errors.push(`Missing ${ctx.baseLang} skeleton option ${skelKey}.options.${opt.key}`);
          }
          continue;
        }
        if (!tOpt || typeof tOpt !== 'object') {
          ctx.missingKeys.push(`eventSkeletons.${skelKey}.options.${opt.key}`);
          ctx.errors.push(`Missing ${ctx.lang} skeleton option ${skelKey}.options.${opt.key}`);
          continue;
        }
        checkSkelField(bOpt.label, tOpt.label, `eventSkeletons.${skelKey}.options.${opt.key}.label`, allowedTokens, 'ui');
        checkSkelField(bOpt.outcome, tOpt.outcome, `eventSkeletons.${skelKey}.options.${opt.key}.outcome`, allowedTokens);

        if (opt.fallbackOption) {
          const fbKey = typeof opt.fallbackOption === 'string'
            ? opt.fallbackOption
            : (opt.fallbackOption.outcomeKey || 'fallbackOutcome');
          const bFb = typeof opt.fallbackOption === 'string' ? b.options?.[fbKey]?.outcome : bOpt[fbKey];
          const tFb = typeof opt.fallbackOption === 'string' ? t.options?.[fbKey]?.outcome : tOpt[fbKey];
          checkSkelField(
            bFb,
            tFb,
            `eventSkeletons.${skelKey}.options.${opt.key}.${fbKey}`,
            allowedTokens,
          );
        }

        const hasInertia = Array.isArray(opt.inertia) && opt.inertia.length > 0;
        if (hasInertia || bOpt.originTitle !== undefined || tOpt.originTitle !== undefined) {
          checkSkelField(
            bOpt.originTitle,
            tOpt.originTitle,
            `eventSkeletons.${skelKey}.options.${opt.key}.originTitle`,
            allowedTokens,
          );
        }
      }
    }
  }

  return expectedKeys.length;
}

function validateExpandedEventsForLang(lang, bundle, authoredEvents, generatedEvents, errors) {
  if (!bundle || typeof bundle !== 'object') return 0;
  const fullPoolPrefixes = new Map();
  const perSkeletonPrefixes = new Map();
  let expandedCount = 0;

  for (const ev of authoredEvents || []) {
    const entry = bundle.events?.[ev.id];
    if (!entry || typeof entry !== 'object') continue;
    expandedCount += 1;
    for (const [field, val] of collectStrings(entry)) {
      const rendered = interpolateTemplate(val, EXPANSION_SAMPLE_VARS);
      const leftover = extractBraceTokens(rendered);
      if (leftover.length > 0) {
        errors.push(`Unresolved token(s) [${leftover.join(', ')}] in ${lang} expanded event ${ev.id}.${field}`);
      }
    }
    if (typeof entry.text === 'string' && entry.text.trim().length > 0) {
      const p40 = normalizePrefix40(interpolateTemplate(entry.text, EXPANSION_SAMPLE_VARS));
      if (p40.length > 0) {
        if (fullPoolPrefixes.has(p40)) {
          errors.push(`Duplicate 40-char text prefix in ${lang}: ${ev.id} collides with ${fullPoolPrefixes.get(p40)} ("${p40}")`);
        } else {
          fullPoolPrefixes.set(p40, ev.id);
        }
      }
    }
  }

  for (const ev of generatedEvents || []) {
    const skel = bundle.eventSkeletons?.[ev.templateKey];
    const pack = ev.packType === 'resource'
      ? bundle.resourcePacks?.[ev.packId]
      : bundle.culturePacks?.[ev.packId];
    if (!skel || typeof skel !== 'object' || !pack || typeof pack !== 'object') continue;
    expandedCount += 1;
    const vars = { ...pack, ...EXPANSION_SAMPLE_VARS };
    for (const [field, val] of collectStrings(skel)) {
      const rendered = interpolateTemplate(val, vars);
      const leftover = extractBraceTokens(rendered);
      if (leftover.length > 0) {
        errors.push(`Unresolved token(s) [${leftover.join(', ')}] in ${lang} expanded event ${ev.id}.${field}`);
      }
    }
    if (typeof skel.text === 'string' && skel.text.trim().length > 0) {
      const p40 = normalizePrefix40(interpolateTemplate(skel.text, vars));
      if (p40.length > 0) {
        const skelPrefixKey = `${ev.templateKey}\0${p40}`;
        let reportedPerSkel = false;
        if (perSkeletonPrefixes.has(skelPrefixKey)) {
          errors.push(
            `Duplicate 40-char per-skeleton text prefix in ${lang} (${ev.templateKey}): ${ev.id} collides with ${perSkeletonPrefixes.get(skelPrefixKey)} ("${p40}")`,
          );
          reportedPerSkel = true;
        } else {
          perSkeletonPrefixes.set(skelPrefixKey, ev.id);
        }
        if (fullPoolPrefixes.has(p40)) {
          if (!reportedPerSkel) {
            errors.push(
              `Duplicate 40-char text prefix in ${lang}: ${ev.id} collides with ${fullPoolPrefixes.get(p40)} ("${p40}")`,
            );
          }
        } else {
          fullPoolPrefixes.set(p40, ev.id);
        }
      }
    }
  }

  return expandedCount;
}

/**
 * Validate a single target locale bundle against a baseline bundle synchronously.
 * @param {string} lang
 * @param {object} baseline - `{ ui, events, endings }` or locales map `{ [lang]: bundle }`
 * @param {object} [opts]
 * @returns {{ ok: boolean, lang: string, missingKeys: string[], emptyKeys: string[], placeholderMismatches: Array<{ key: string, expected: string[], actual: string[] }>, lengthWarnings: string[], untranslatedWarnings: string[] }}
 */
export function validateLocale(lang, baseline, opts = {}) {
  const isMapShape = baseline && !baseline.ui && !baseline.events && !baseline.endings
    && (baseline.en || baseline['zh-CN']);
  const baseLang = opts.baseLang || (isMapShape ? (baseline.en ? 'en' : 'zh-CN') : 'en');
  const baseBundle = isMapShape ? baseline[baseLang] : baseline;
  const targetBundle = opts.target ?? opts.locale ?? opts.locales?.[lang] ?? (isMapShape ? baseline[lang] : null);

  const missingKeys = [];
  const emptyKeys = [];
  const placeholderMismatches = [];
  const lengthWarnings = [];
  const untranslatedWarnings = [];
  const errors = [];

  if (!baseBundle || typeof baseBundle !== 'object') {
    errors.push(`Missing baseline locale ${baseLang}`);
    return { ok: false, lang, missingKeys, emptyKeys, placeholderMismatches, lengthWarnings, untranslatedWarnings };
  }

  if (!targetBundle || typeof targetBundle !== 'object') {
    missingKeys.push('ui', 'events', 'endings');
    return { ok: false, lang, missingKeys, emptyKeys, placeholderMismatches, lengthWarnings, untranslatedWarnings };
  }

  const isCjk = CJK_LANGS.has(lang);
  const mediaMaxChars = opts.mediaMaxChars ?? (isCjk ? 50 : 120);
  const uiMaxChars = opts.uiMaxChars ?? 240;
  const uiBloatRatio = opts.uiBloatRatio ?? (baseLang === 'zh-CN' && !isCjk ? 6.0 : 1.8);
  const extraAllowlist = new Set(opts.allowlist || []);

  const ctx = {
    baseLang,
    lang,
    missingKeys,
    emptyKeys,
    placeholderMismatches,
    lengthWarnings,
    untranslatedWarnings,
    errors,
    mediaMaxChars,
    uiMaxChars,
    uiBloatRatio,
    extraAllowlist,
    skipBasePackAudit: Boolean(opts.skipBasePackAudit),
  };

  const enforceFullSchema = Boolean(opts.enforceFullSchema);
  const requiredUiKeys = enforceFullSchema ? buildRequiredUiKeys(opts.moodKeys || []) : [];

  const uiKeyCount = validateUiSection(ctx, baseBundle.ui, targetBundle.ui, requiredUiKeys);
  validateEventsSection(
    ctx,
    baseBundle.events,
    targetBundle.events,
    opts.events ?? null,
    enforceFullSchema,
  );
  validateEndingsSection(
    ctx,
    baseBundle.endings,
    targetBundle.endings,
    opts.endings ?? null,
  );
  const shouldValidateReview = Boolean(
    opts.requireReview || baseBundle.review !== undefined || targetBundle.review !== undefined,
  );
  const reviewKeyCount = shouldValidateReview
    ? validateReviewSection(ctx, baseBundle.review, targetBundle.review)
    : 0;

  const shouldValidateExpansion = Boolean(
    opts.requireExpansion || hasExpansionData(baseBundle) || hasExpansionData(targetBundle),
  );
  let skeletonCount = 0;
  let culturePackCount = 0;
  let resourcePackCount = 0;
  if (shouldValidateExpansion) {
    const cultureIds = opts.cultureIds ?? CULTURE_IDS;
    const resourceTags = opts.resourceTags ?? RESOURCE_TAGS;
    const skeletons = opts.skeletons ?? ALL_SKELETONS;
    culturePackCount = validatePackSection(
      ctx,
      'culturePacks',
      baseBundle.culturePacks,
      targetBundle.culturePacks,
      cultureIds,
      CULTURE_PACK_SLOTS,
    );
    resourcePackCount = validatePackSection(
      ctx,
      'resourcePacks',
      baseBundle.resourcePacks,
      targetBundle.resourcePacks,
      resourceTags,
      RESOURCE_PACK_SLOTS,
    );
    skeletonCount = validateSkeletonsSection(
      ctx,
      baseBundle.eventSkeletons,
      targetBundle.eventSkeletons,
      skeletons,
    );
    if (!opts.skipExpansionRender) {
      validateExpandedEventsForLang(
        lang,
        targetBundle,
        opts.events ?? AUTHORED_EVENTS,
        opts.generatedEvents ?? GENERATED_EVENTS,
        errors,
      );
    }
  }

  const shouldValidateCards = Boolean(
    opts.requireCards || baseBundle.cards !== undefined || targetBundle.cards !== undefined,
  );
  const cardStats = shouldValidateCards
    ? validateCardsSection(ctx, baseBundle.cards, targetBundle.cards, opts)
    : { cardCount: 0, laneCount: 0, blocCount: 0, sinkWonderCount: 0, customBlocNameCount: 0 };

  // Attach non-enumerable internals for validateI18n without polluting public result keys
  const result = {
    ok: missingKeys.length === 0 && emptyKeys.length === 0 && placeholderMismatches.length === 0 && errors.length === 0,
    lang,
    missingKeys,
    emptyKeys,
    placeholderMismatches,
    lengthWarnings,
    untranslatedWarnings,
  };
  Object.defineProperties(result, {
    _errors: { value: errors, enumerable: false },
    _uiKeyCount: { value: uiKeyCount, enumerable: false },
    _reviewKeyCount: { value: reviewKeyCount, enumerable: false },
    _skeletonCount: { value: skeletonCount, enumerable: false },
    _culturePackCount: { value: culturePackCount, enumerable: false },
    _resourcePackCount: { value: resourcePackCount, enumerable: false },
    _cardStats: { value: cardStats, enumerable: false },
  });
  return result;
}

let importSeq = 0;

async function loadLocaleFromDisk(langCode, localesDir) {
  const dir = path.join(localesDir, langCode);
  const files = [
    ['ui', 'ui', 'UI_COPY'],
    ['events', 'events', 'EVENT_COPY'],
    ['endings', 'endings', 'ENDING_COPY'],
    ['review', 'review', 'REVIEW_COPY'],
    ['culturePacks', 'culture_packs', 'CULTURE_PACKS'],
    ['resourcePacks', 'resource_packs', 'RESOURCE_PACKS'],
    ['eventSkeletons', 'event_skeletons', 'EVENT_SKELETONS'],
    ['cards', 'cards', 'CARD_COPY'],
  ];
  const missingFiles = [];
  for (const [, fileName] of files) {
    const filePath = path.join(dir, `${fileName}.js`);
    if (!fs.existsSync(filePath)) {
      missingFiles.push(filePath);
    }
  }
  if (missingFiles.length > 0) {
    return { missingFile: missingFiles[0], missingFiles };
  }
  const bundle = {};
  const cacheBust = `${Date.now()}-${++importSeq}`;
  for (const [bundleKey, fileName, exportName] of files) {
    const filePath = path.join(dir, `${fileName}.js`);
    const mod = await import(`${pathToFileURL(filePath).href}?v=${cacheBust}`);
    bundle[bundleKey] = normalizeLocaleSliceModule(mod, exportName, bundleKey);
  }
  return bundle;
}

export function validateIndexHtmlParity(html) {
  const errors = [];
  const versionMatches = [...String(html).matchAll(/\?v=([^"'\s&]+)/g)];
  if (versionMatches.length !== 4) {
    errors.push(`index.html version count mismatch: expected 4 ?v= cache-bust query strings, found ${versionMatches.length}`);
  }
  for (const m of versionMatches) {
    if (m[1] !== LOCALE_BUNDLE_VERSION) {
      errors.push(`index.html version mismatch: found ?v=${m[1]}, expected ?v=${LOCALE_BUNDLE_VERSION}`);
    }
  }

  const expectedCodes = new Set(SUPPORTED_LANGS.map((l) => l.code));
  const supportedMatch = String(html).match(/const\s+supported\s*=\s*new\s+Set\(\[([^\]]*)\]\)/);
  if (!supportedMatch) {
    errors.push('index.html missing inline supported language Set');
  } else {
    const inlineCodes = [...supportedMatch[1].matchAll(/['"]([^'"]+)['"]/g)].map((m) => m[1]);
    const actualCodes = new Set([...inlineCodes, 'zh-CN', 'zh-TW']);
    for (const code of expectedCodes) {
      if (!actualCodes.has(code)) errors.push(`index.html supported Set missing language "${code}"`);
    }
    for (const code of actualCodes) {
      if (!expectedCodes.has(code)) errors.push(`index.html supported Set has extra language "${code}"`);
    }
  }

  const expectedRtl = new Set(SUPPORTED_LANGS.filter((l) => l.dir === 'rtl').map((l) => l.code));
  const rtlMatch = String(html).match(/root\.dir\s*=\s*resolved\s*===\s*['"]([^'"]+)['"]\s*\?\s*['"]rtl['"]\s*:\s*['"]ltr['"]/);
  if (!rtlMatch) {
    errors.push('index.html missing inline RTL check');
  } else {
    const actualRtl = new Set([rtlMatch[1]]);
    for (const code of expectedRtl) {
      if (!actualRtl.has(code)) errors.push(`index.html RTL check missing "${code}"`);
    }
    for (const code of actualRtl) {
      if (!expectedRtl.has(code)) errors.push(`index.html RTL check has extra "${code}"`);
    }
  }
  return errors;
}

function validateCountryNames(countries, langsToCheck, errors) {
  for (const lang of langsToCheck) {
    for (const c of countries || []) {
      const name = countryName(c.iso2, lang);
      if (typeof name !== 'string' || name.trim().length === 0 || name === c.iso2 || name === c.iso3) {
        errors.push(`Invalid or empty countryName for ${c.iso3} (${c.iso2}) in ${lang}: ${name}`);
      }
    }
  }
}

function parseLangsInput(rawLangs) {
  if (!rawLangs) return null;
  const list = Array.isArray(rawLangs)
    ? rawLangs
    : String(rawLangs).split(',');
  const cleaned = list.map((s) => String(s).trim()).filter(Boolean);
  return cleaned.length > 0 ? [...new Set(cleaned)] : null;
}

/**
 * Validate i18n key coverage, placeholder parity, non-empty strings, and 193-country names.
 * @param {object} [opts]
 * @returns {Promise<{ ok: boolean, stage: string, errors: string[], warnings: string[], stats: object }>}
 */
export async function validateI18n(opts = {}) {
  const stage = String(opts.stage || 'm3').toLowerCase();
  const localesDir = opts.localesDir ?? DEFAULT_LOCALES_DIR;
  const moodSrcPath = opts.moodSrcPath ?? DEFAULT_MOOD_PATH;
  const reviewSrcPath = opts.reviewSrcPath ?? DEFAULT_REVIEW_ENGINE_PATH;
  const events = opts.events ?? AUTHORED_EVENTS;
  const generatedEvents = opts.generatedEvents ?? GENERATED_EVENTS;
  const skeletons = opts.skeletons ?? ALL_SKELETONS;
  const cultureIds = opts.cultureIds ?? CULTURE_IDS;
  const resourceTags = opts.resourceTags ?? RESOURCE_TAGS;
  const endings = opts.endings ?? ENDINGS;
  const countries = opts.countries ?? COUNTRIES_193;
  const hasInMemoryLocales = Boolean(opts.locales && typeof opts.locales === 'object' && !Array.isArray(opts.locales));
  const explicitLangs = parseLangsInput(
    opts.langs ?? (!hasInMemoryLocales ? opts.locales : null),
  );

  const errors = [];
  const warnings = [];
  if (stage !== 'm1' && stage !== 'm3') {
    errors.push(`Unsupported stage "${stage}" (expected "m1" or "m3")`);
  }

  let targetLangs;
  if (explicitLangs) {
    for (const code of explicitLangs) {
      if (!SUPPORTED_CODE_SET.has(code)) {
        errors.push(`Unsupported language code in --langs/--locales: "${code}"`);
      }
    }
    targetLangs = explicitLangs;
  } else {
    targetLangs = stage === 'm3'
      ? SUPPORTED_LANGS.map((l) => l.code)
      : ['zh-CN', 'en'];
  }

  const langsToLoad = [...new Set(['zh-CN', 'en', ...targetLangs])];
  const loadedLocales = {};
  if (hasInMemoryLocales) {
    Object.assign(loadedLocales, opts.locales);
  } else {
    for (const code of langsToLoad) {
      if (!SUPPORTED_CODE_SET.has(code)) continue;
      const loaded = await loadLocaleFromDisk(code, localesDir);
      if (loaded.missingFile) {
        if (targetLangs.includes(code) || code === 'zh-CN' || code === 'en') {
          const list = loaded.missingFiles || [loaded.missingFile];
          for (const mf of list) {
            errors.push(`Missing locale file for ${code}: ${mf}`);
          }
        }
      } else {
        loadedLocales[code] = loaded;
      }
    }
  }

  const moodKeys = collectMoodKeys(moodSrcPath);
  const zh = loadedLocales['zh-CN'];
  const en = loadedLocales.en;

  const requireReview = Boolean(opts.requireReview ?? (!hasInMemoryLocales || zh?.review !== undefined || en?.review !== undefined));
  const requireExpansion = Boolean(
    opts.requireExpansion ?? (
      !hasInMemoryLocales
      || hasExpansionData(zh)
      || hasExpansionData(en)
      || targetLangs.some((c) => hasExpansionData(loadedLocales[c]))
    ),
  );
  const requireCards = Boolean(
    opts.requireCards ?? (
      !hasInMemoryLocales
      || zh?.cards !== undefined
      || en?.cards !== undefined
      || targetLangs.some((c) => loadedLocales[c]?.cards !== undefined)
    ),
  );
  let uiKeyCount = 0;
  let reviewKeyCount = 0;
  let skeletonCount = 0;
  let culturePackCount = 0;
  let resourcePackCount = 0;
  let cardStats = { cardCount: 0, laneCount: 0, blocCount: 0, sinkWonderCount: 0, customBlocNameCount: 0 };
  if (zh && en) {
    const baseRes = validateLocale('en', zh, {
      target: en,
      baseLang: 'zh-CN',
      events,
      generatedEvents,
      skeletons,
      cultureIds,
      resourceTags,
      endings,
      moodKeys,
      enforceFullSchema: true,
      requireReview,
      requireExpansion,
      requireCards,
      cardIds: opts.cardIds,
      laneIds: opts.laneIds,
      blocIds: opts.blocIds,
      sinkWonderIds: opts.sinkWonderIds,
      customBlocNameCount: opts.customBlocNameCount,
      skipExpansionRender: true,
    });
    uiKeyCount = baseRes._uiKeyCount;
    reviewKeyCount = baseRes._reviewKeyCount;
    skeletonCount = baseRes._skeletonCount;
    culturePackCount = baseRes._culturePackCount;
    resourcePackCount = baseRes._resourcePackCount;
    cardStats = baseRes._cardStats;
    errors.push(...baseRes._errors);
    warnings.push(...baseRes.lengthWarnings, ...baseRes.untranslatedWarnings);
  } else {
    if (!zh) errors.push('Missing baseline locale zh-CN');
    if (!en) errors.push('Missing baseline locale en');
  }

  if (en && (stage === 'm3' || explicitLangs)) {
    for (const code of targetLangs) {
      if (code === 'zh-CN' || code === 'en') continue;
      const loc = loadedLocales[code];
      if (!loc) continue;
      const res = validateLocale(code, en, {
        target: loc,
        baseLang: 'en',
        events,
        generatedEvents,
        skeletons,
        cultureIds,
        resourceTags,
        endings,
        moodKeys,
        enforceFullSchema: true,
        requireReview,
        requireExpansion,
        requireCards,
        cardIds: opts.cardIds,
        laneIds: opts.laneIds,
        blocIds: opts.blocIds,
        sinkWonderIds: opts.sinkWonderIds,
        customBlocNameCount: opts.customBlocNameCount,
        skipBasePackAudit: true,
        skipExpansionRender: true,
      });
      errors.push(...res._errors);
      warnings.push(...res.lengthWarnings, ...res.untranslatedWarnings);
    }
  }

  if (requireExpansion) {
    for (const code of targetLangs) {
      const loc = loadedLocales[code];
      if (!loc) continue;
      validateExpandedEventsForLang(code, loc, events, generatedEvents, errors);
    }
  }

  if (reviewSrcPath && fs.existsSync(reviewSrcPath)) {
    const revSrc = fs.readFileSync(reviewSrcPath, 'utf8');
    const cjkMatch = revSrc.match(HARDCODED_CJK_RE);
    if (cjkMatch) {
      errors.push(`Hardcoded Chinese character "${cjkMatch[0]}" found in ${reviewSrcPath}`);
    }
  }

  const countryLangs = (stage === 'm3' || explicitLangs)
    ? SUPPORTED_LANGS.map((l) => l.code)
    : targetLangs;
  validateCountryNames(countries, countryLangs, errors);

  if (stage === 'm1' || stage === 'm3') {
    const htmlPath = path.join(ROOT_DIR, 'index.html');
    if (!fs.existsSync(htmlPath)) {
      errors.push(`Missing index.html at ${htmlPath}`);
    } else {
      errors.push(...validateIndexHtmlParity(fs.readFileSync(htmlPath, 'utf8')));
    }
  }

  return {
    ok: errors.length === 0,
    stage: explicitLangs ? `langs:${targetLangs.join(',')}` : stage,
    errors,
    warnings,
    stats: {
      langsChecked: targetLangs,
      countryLangsChecked: countryLangs.length,
      uiKeyCount,
      reviewKeyCount,
      eventCount: Array.isArray(events) ? events.length : 0,
      generatedEventCount: requireExpansion && Array.isArray(generatedEvents) ? generatedEvents.length : 0,
      expandedEventCount: (Array.isArray(events) ? events.length : 0)
        + (requireExpansion && Array.isArray(generatedEvents) ? generatedEvents.length : 0),
      skeletonCount,
      culturePackCount,
      resourcePackCount,
      cardCount: cardStats.cardCount,
      laneCount: cardStats.laneCount,
      blocCount: cardStats.blocCount,
      sinkWonderCount: cardStats.sinkWonderCount,
      customBlocNameCount: cardStats.customBlocNameCount,
      endingCount: Array.isArray(endings) ? endings.length : 0,
      countryCount: Array.isArray(countries) ? countries.length : 0,
      warningCount: warnings.length,
    },
  };
}

function parseCliArgs(argv) {
  let stage = 'm3';
  let langs = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--stage') {
      if (i + 1 >= argv.length) return { error: 'Missing value for --stage' };
      stage = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--stage=')) {
      stage = arg.slice('--stage='.length);
    } else if (arg === '--langs' || arg === '--locales') {
      if (i + 1 >= argv.length) return { error: `Missing value for ${arg}` };
      langs = argv[i + 1];
      i += 1;
    } else if (arg.startsWith('--langs=')) {
      langs = arg.slice('--langs='.length);
    } else if (arg.startsWith('--locales=')) {
      langs = arg.slice('--locales='.length);
    } else {
      return { error: `Unknown argument: ${arg}` };
    }
  }
  return { stage, langs };
}

export async function main(argv = process.argv.slice(2)) {
  const parsed = parseCliArgs(argv);
  if (parsed.error) {
    console.error(`[validate_i18n] ${parsed.error}`);
    return 1;
  }
  const res = await validateI18n({ stage: parsed.stage, langs: parsed.langs });
  if (res.ok) {
    console.log(
      `[validate_i18n:${res.stage}] PASS — langs=[${res.stats.langsChecked.join(', ')}], ${res.stats.uiKeyCount} UI keys, ${res.stats.reviewKeyCount} review keys, ${res.stats.cardCount} cards / ${res.stats.laneCount} lanes / ${res.stats.blocCount} blocs / ${res.stats.sinkWonderCount} sinkWonders / ${res.stats.customBlocNameCount} customBlocNames, ${res.stats.eventCount} authored + ${res.stats.generatedEventCount} generated = ${res.stats.expandedEventCount} expanded events (${res.stats.skeletonCount} skeletons, ${res.stats.culturePackCount} culture / ${res.stats.resourcePackCount} resource packs), ${res.stats.endingCount} endings, ${res.stats.countryLangsChecked}x${res.stats.countryCount} country names, ${res.warnings.length} warning(s).`,
    );
    return 0;
  }
  console.error(`[validate_i18n:${res.stage}] FAIL — ${res.errors.length} error(s):`);
  for (const err of res.errors.slice(0, 40)) {
    console.error(`  - ${err}`);
  }
  if (res.errors.length > 40) {
    console.error(`  ... and ${res.errors.length - 40} more errors.`);
  }
  return 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const code = await main();
  process.exit(code);
}
