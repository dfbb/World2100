import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { COUNTRIES_193 } from '../js/data/countries_193.js';

const LEADER_NAME_PATTERNS_EN = [
  /\b(?:George\s+(?:W\.?\s+)?)?Bush\b/i,
  /\b(?:Barack\s+)?Obama\b/i,
  /\b(?:Donald\s+)?Trump\b/i,
  /\b(?:Joe\s+)?Biden\b/i,
  /\b(?:Bill|Hillary)\s+Clinton\b/i,
  /\bKamala\s+Harris\b/i,
  /\b(?:Vladimir\s+)?Putin\b/i,
  /\b(?:Dmitry\s+)?Medvedev\b/i,
  /\b(?:Boris\s+)?Yeltsin\b/i,
  /\b(?:Alexei\s+)?Navalny\b/i,
  /\bXi\s+Jinping\b/i,
  /\bHu\s+Jintao\b/i,
  /\bJiang\s+Zemin\b/i,
  /\bWen\s+Jiabao\b/i,
  /\bLi\s+Keqiang\b/i,
  /\b(?:Tony\s+)?Blair\b/i,
  /\bGordon\s+Brown\b/i,
  /\bDavid\s+Cameron\b/i,
  /\bTheresa\s+May\b/i,
  /\bBoris\s+Johnson\b/i,
  /\bLiz\s+Truss\b/i,
  /\b(?:Rishi\s+)?Sunak\b/i,
  /\b(?:Keir\s+)?Starmer\b/i,
  /\b(?:Jacques\s+)?Chirac\b/i,
  /\b(?:Nicolas\s+)?Sarkozy\b/i,
  /\b(?:François|Francois)\s+Hollande\b/i,
  /\b(?:Emmanuel\s+)?Macron\b/i,
  /\b(?:Marine\s+)?Le\s+Pen\b/i,
  /\b(?:Gerhard\s+)?Schr(?:ö|oe)der\b/i,
  /\b(?:Angela\s+)?Merkel\b/i,
  /\b(?:Olaf\s+)?Scholz\b/i,
  /\b(?:Silvio\s+)?Berlusconi\b/i,
  /\b(?:Giorgia\s+)?Meloni\b/i,
  /\b(?:Mario\s+)?Draghi\b/i,
  /\b(?:Junichiro\s+)?Koizumi\b/i,
  /\b(?:Shinzo\s+)?Abe\b/i,
  /\b(?:Yoshihide\s+)?Suga\b/i,
  /\b(?:Fumio\s+)?Kishida\b/i,
  /\b(?:Shigeru\s+)?Ishiba\b/i,
  /\bKim\s+(?:Jong-il|Jong-un|Dae-jung)\b/i,
  /\bRoh\s+Moo-hyun\b/i,
  /\bLee\s+Myung-bak\b/i,
  /\bPark\s+Geun-hye\b/i,
  /\bMoon\s+Jae-in\b/i,
  /\bYoon\s+Suk(?:\s+|-)Yeol\b/i,
  /\b(?:Narendra\s+)?Modi\b/i,
  /\bManmohan\s+Singh\b/i,
  /\b(?:Atal\s+Bihari\s+)?Vajpayee\b/i,
  /\b(?:Luiz\s+In[aá]cio\s+)?Lula(?:\s+da\s+Silva)?\b/i,
  /\b(?:Jair\s+)?Bolsonaro\b/i,
  /\b(?:Recep\s+Tayyip\s+)?Erdo(?:ğ|g)an\b/i,
  /\b(?:Benjamin\s+)?Netanyahu\b/i,
  /\bAriel\s+Sharon\b/i,
  /\b(?:Mahmoud\s+)?Ahmadinejad\b/i,
  /\b(?:Hassan\s+)?Rouhani\b/i,
  /\b(?:Ebrahim\s+)?Raisi\b/i,
  /\b(?:Ali\s+)?Khamenei\b/i,
  /\b(?:Saddam\s+Hussein|Muammar\s+(?:Gaddafi|Qaddafi)|Bashar\s+al-Assad|Hosni\s+Mubarak|Abdel\s+Fattah\s+el-Sisi)\b/i,
  /\b(?:Mohammed\s+bin\s+Salman)\b/i,
  /\b(?:Justin\s+)?Trudeau\b/i,
  /\b(?:Jacinda\s+)?Ardern\b/i,
  /\b(?:Scott\s+)?Morrison\b/i,
  /\b(?:Anthony\s+)?Albanese\b/i,
  /\b(?:Hugo\s+)?Ch[aá]vez\b/i,
  /\b(?:Nicol[aá]s\s+)?Maduro\b/i,
  /\b(?:Javier\s+)?Milei\b/i,
  /\b(?:Viktor\s+)?Orb[aá]n\b/i,
  /\b(?:Alexander\s+)?Lukashenko\b/i,
  /\b(?:Volodymyr\s+)?Zelenskyy?\b/i,
  /\b(?:Robert\s+)?Mugabe\b/i,
  /\b(?:Nelson\s+)?Mandela\b/i,
  /\b(?:Cyril\s+)?Ramaphosa\b/i,
  /\b(?:Paul\s+)?Kagame\b/i,
  /\b(?:Rodrigo\s+)?Duterte\b/i,
  /\b(?:Ferdinand\s+)?Marcos\b/i,
  /\bLee\s+Hsien\s+Loong\b/i,
  /\b(?:Mahathir\s+Mohamad|Anwar\s+Ibrahim|Thaksin\s+Shinawatra|Joko\s+Widodo|Jokowi|Prabowo\s+Subianto)\b/i,
];

const LEADER_NAME_PATTERNS_ZH = [
  /小?布什/,
  /奥巴马/,
  /特朗普|川普/,
  /拜登/,
  /克林顿/,
  /卡马拉·?哈里斯/,
  /普京/,
  /梅德韦杰夫/,
  /叶利钦/,
  /纳瓦利内/,
  /习近平|胡锦涛|江泽民|温家宝|李克强/,
  /布莱尔|卡梅伦|特蕾莎·?梅|鲍里斯·?约翰逊|苏纳克|斯塔默/,
  /希拉克|萨科齐|奥朗德|马克龙|勒庞/,
  /施罗德|默克尔|朔尔茨|默茨/,
  /贝卢斯科尼|梅洛尼|德拉吉/,
  /小泉纯一郎|安倍晋三|菅义伟|岸田文雄|石破茂/,
  /金正日|金正恩|金大中|卢武铉|李明博|朴槿惠|文在寅|尹锡悦/,
  /莫迪|曼莫汉·?辛格|瓦杰帕伊/,
  /卢拉|博索纳罗|罗塞夫/,
  /埃尔多安|内塔尼亚胡|艾哈迈迪内贾德|内贾德|鲁哈尼|莱希|哈梅内伊/,
  /萨达姆|卡扎菲|穆巴拉克|塞西|阿萨德|本·?萨勒曼/,
  /特鲁多|阿德恩|莫里森|阿尔巴尼斯|查韦斯|马杜罗|米莱|莫拉莱斯/,
  /欧尔班|卢卡申科|泽连斯基|波罗申科|亚努科维奇/,
  /穆加贝|曼德拉|姆贝基|祖马|拉马福萨|卡加梅/,
  /杜特尔特|马科斯|李显龙|马哈蒂尔|安瓦尔|他信|佐科|普拉博沃/,
];

const SLUR_AND_TABOO_PATTERNS = [
  /\b(?:nigger|nigga|chink|gook|spic|wetback|kike|raghead|towelhead|redskin|zipperhead|faggot|dyke|tranny|retard|bitch|whore|slut|cunt|genocide)\b/i,
  /黑鬼|支那|鬼子|棒子|阿三|白皮猪|绿教|绿绿|缠头|娘炮|婊子|荡妇|贱人|母狗|傻逼|弱智|智障|种族灭绝/,
];

const BLACKLIST_PATTERNS = [
  ...LEADER_NAME_PATTERNS_EN,
  ...LEADER_NAME_PATTERNS_ZH,
  ...SLUR_AND_TABOO_PATTERNS,
];

function collectDossierTexts(country) {
  const d = country.dossier || {};
  const texts = [];
  if (Array.isArray(d.quirkTags)) {
    d.quirkTags.forEach((t, i) => texts.push({ field: `quirkTags[${i}]`, text: String(t) }));
  }
  if (Array.isArray(d.customs)) {
    d.customs.forEach((t, i) => texts.push({ field: `customs[${i}]`, text: String(t) }));
  }
  if (Array.isArray(d.historicalHooks2000_2026)) {
    d.historicalHooks2000_2026.forEach((h, i) => {
      texts.push({ field: `historicalHooks2000_2026[${i}].kind`, text: String(h?.kind ?? '') });
      texts.push({ field: `historicalHooks2000_2026[${i}].summary`, text: String(h?.summary ?? '') });
    });
  }
  texts.push({ field: 'politicalArchetype', text: String(d.politicalArchetype ?? '') });
  return texts;
}

describe('dossiers_compliance', () => {
  it('covers all 193 UN member states with complete non-empty dossier fields', () => {
    assert.equal(COUNTRIES_193.length, 193);

    const incomplete = [];
    for (const c of COUNTRIES_193) {
      const d = c.dossier;
      if (!d || typeof d !== 'object') {
        incomplete.push(`${c.iso3}: missing dossier object`);
        continue;
      }
      if (!Array.isArray(d.quirkTags) || d.quirkTags.length < 2 || d.quirkTags.some((t) => typeof t !== 'string' || !t.trim())) {
        incomplete.push(`${c.iso3}: quirkTags invalid`);
      }
      if (!Array.isArray(d.customs) || d.customs.length < 1 || d.customs.some((t) => typeof t !== 'string' || !t.trim())) {
        incomplete.push(`${c.iso3}: customs invalid`);
      }
      if (
        !Array.isArray(d.historicalHooks2000_2026) ||
        d.historicalHooks2000_2026.length < 1 ||
        d.historicalHooks2000_2026.some(
          (h) =>
            !h ||
            !Number.isInteger(h.year) ||
            h.year < 2000 ||
            h.year > 2026 ||
            typeof h.kind !== 'string' ||
            !h.kind.trim() ||
            typeof h.summary !== 'string' ||
            !h.summary.trim()
        )
      ) {
        incomplete.push(`${c.iso3}: historicalHooks2000_2026 invalid`);
      }
      if (typeof d.politicalArchetype !== 'string' || d.politicalArchetype.trim().length === 0) {
        incomplete.push(`${c.iso3}: politicalArchetype empty`);
      }
    }

    assert.deepEqual(incomplete, [], `Incomplete dossiers (${incomplete.length}): ${incomplete.slice(0, 10).join('; ')}`);
  });

  it('contains zero real politician names or slurs/taboo terms across all 193 dossiers', () => {
    const violations = [];
    for (const c of COUNTRIES_193) {
      for (const { field, text } of collectDossierTexts(c)) {
        for (const pattern of BLACKLIST_PATTERNS) {
          const match = text.match(pattern);
          if (match) {
            violations.push(`${c.iso3}.${field} matched ${pattern}: "${match[0]}" in "${text}"`);
          }
        }
      }
    }

    assert.deepEqual(violations, [], `Blacklist violations (${violations.length}):\n${violations.join('\n')}`);
  });
});
