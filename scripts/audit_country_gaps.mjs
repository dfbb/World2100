import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COUNTRIES_193 } from '../js/data/countries_193.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WHITELIST_PATH = path.join(ROOT_DIR, 'js', 'data', 'un_members_193.json');
const OUT_DIR = path.join(ROOT_DIR, 'docs', 'data-research');
const OUT_MANIFEST_PATH = path.join(OUT_DIR, 'gaps_manifest.json');

const TASK3_REGIONS = ['asia', 'europe', 'africa', 'americas', 'mena', 'oceania'];

function main() {
  const members = JSON.parse(fs.readFileSync(WHITELIST_PATH, 'utf8'));
  const memberByIso3 = new Map(members.map((m) => [m.iso3, m]));

  const regions = Object.fromEntries(TASK3_REGIONS.map((r) => [r, []]));
  let totalMissingDossier = 0;
  let totalEstimated = 0;

  for (const c of COUNTRIES_193) {
    const meta = memberByIso3.get(c.iso3);
    const region = c.region || meta?.region;
    if (!regions[region]) {
      throw new Error(`Invalid region "${region}" for ${c.iso3}`);
    }

    const missingDossier = [];
    if (!Array.isArray(c.dossier?.quirkTags) || c.dossier.quirkTags.length < 2) missingDossier.push('quirkTags');
    if (!Array.isArray(c.dossier?.customs) || c.dossier.customs.length < 1) missingDossier.push('customs');
    if (!Array.isArray(c.dossier?.historicalHooks2000_2026) || c.dossier.historicalHooks2000_2026.length === 0) {
      missingDossier.push('historicalHooks2000_2026');
    }
    if (!c.dossier?.politicalArchetype) missingDossier.push('politicalArchetype');

    if (missingDossier.length > 0) totalMissingDossier++;
    if (c.isEstimated) totalEstimated++;

    if (missingDossier.length > 0 || c.isEstimated) {
      regions[region].push({
        iso3: c.iso3,
        iso2: c.iso2,
        nameEn: meta?.nameEn || c.iso3,
        continent: c.continent,
        culture: c.culture,
        initRegime: c.initRegime,
        resourceTag: c.resourceTag,
        seaLevelRisk: c.seaLevelRisk,
        isEstimated: c.isEstimated,
        gdpPpp2000: c.init2000.gdpPpp,
        pop2000: c.init2000.pop,
        missingDossier,
      });
    }
  }

  const regionCounts = Object.fromEntries(TASK3_REGIONS.map((r) => [r, regions[r].length]));
  const totalInManifest = Object.values(regionCounts).reduce((a, b) => a + b, 0);

  const manifest = {
    generatedAt: new Date().toISOString(),
    totalCountries: COUNTRIES_193.length,
    totalInManifest,
    totalMissingDossier,
    totalEstimated,
    regionCounts,
    targetSchema: {
      quirkTags: 'string[] (>= 2 concise satirical/characteristic tags, zero discrimination)',
      customs: 'string[] (>= 1 cultural/food/festival quirk, zero stereotyping)',
      historicalHooks2000_2026: 'Array<{ year: number, kind: string, summary: string }> (anonymized, zero real politician names)',
      politicalArchetype: 'string (anonymized satirical institutional archetype, e.g. "Tweet-happy populist PM")',
    },
    regions,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');

  console.log(`Generated ${OUT_MANIFEST_PATH}`);
  console.log(`Total countries: ${COUNTRIES_193.length}, in manifest: ${totalInManifest}, missing dossier: ${totalMissingDossier}, estimated macro: ${totalEstimated}`);
  console.log('Region counts:', regionCounts);
}

main();
