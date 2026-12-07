/**
 * Strategic Actions Overlay Drawer (sim-v3.9):
 *   - `bloc`: break_free, join_bloc, switch_bloc, bloc_summit (integrate vs recruit), found_bloc, mediate
 *   - `military`: military_strike (vassalize, dual navy/army mode toggle, reach badges, warnings),
 *                 coup_vassal (puppet, Swiss $6 S$ vs Treasury $14$ payment toggle, warnings)
 *   - `fiscal`: issue_bond, sovereign_sink (6-axis choice + wonder vs fund toggle), Swiss emergency actions
 * Pure HTML builders + delegated DOM controller, safe to import in Node with zero DOM side effects.
 */

import { COUNTRIES_BY_ISO3 } from '../data/countries_193.js';
import { FACTION_PAIRS } from '../data/factions.js';
import { SINK_WONDERS } from '../data/cards_112.js';
import { SIM_BALANCE } from '../data/sim_design.js';
import { deriveCardMods } from '../engine/card_draft.js';
import {
  SINK_AXES,
  getWorldGeo,
  hasCoastalAccess,
  getNavyReachable,
  getArmyReachable,
  isSameBlocOrVassal,
  wouldCreateCycle,
  computeFreeVassalSlots,
  canExecuteStrategicAction,
} from '../engine/geopolitics.js';
import {
  t,
  tBloc,
  tSinkWonder,
  countryName,
  getLang,
  getDir,
  biDiNum,
} from '../i18n/index.js';
import { renderSpriteHtml } from './atlas.js';
import { buildSwissBriefModel } from './policy_brief.js';
import { playV39EventSfx } from './sfx_bridge.js';

export const STRATEGIC_TABS = Object.freeze(['bloc', 'military', 'fiscal']);

const GP = SIM_BALANCE.geopolitics;
const VS = SIM_BALANCE.vassal;
const FI = SIM_BALANCE.fiscal;
const UP = SIM_BALANCE.upkeep;

const TAB_LABEL_KEYS = Object.freeze({
  bloc: 'action.group.diplo',
  military: 'action.group.military',
  fiscal: 'action.group.fiscal',
});

const TAB_ICONS = Object.freeze({
  bloc: '🤝',
  military: '⚔️',
  fiscal: '🏛️',
});

const DRAWER_STATES = new WeakMap();

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function countCollection(col) {
  if (!col) return 0;
  if (col instanceof Set) return col.size;
  if (Array.isArray(col)) return col.length;
  if (typeof col === 'object') return Object.keys(col).filter((k) => col[k]).length;
  return 0;
}

function formatNum(val) {
  const n = Number(val ?? 0);
  if (!Number.isFinite(n)) return '0';
  const r = Number(n.toFixed(1));
  return Number.isInteger(r) ? String(r) : r.toFixed(1);
}

function localizeCountryIso(iso3, lang) {
  if (!iso3) return '';
  const c = COUNTRIES_BY_ISO3[iso3];
  return c ? countryName(c.iso2, lang) : String(iso3);
}

function localizeLogVars(logVars, world, lang) {
  if (!logVars || typeof logVars !== 'object') return {};
  const out = { ...logVars };
  const gs = world?.geoState;
  for (const key of ['actor', 'target', 'oldOverlord', 'loser']) {
    if (typeof out[key] === 'string' && out[key].length > 0) {
      out[key] = localizeCountryIso(out[key], lang);
    }
  }
  for (const key of ['blocId', 'oldBlocId']) {
    if (typeof out[key] === 'string' && out[key].length > 0) {
      const bObj = gs?.blocs?.[out[key]];
      out[key] = tBloc(bObj || out[key]).name;
    }
  }
  if (out.mode === 'navy' || out.mode === 'army') {
    out.mode = t(`action.strike_mode.${out.mode}`);
  }
  if (out.payWith === 'swiss' || out.payWith === 'treasury') {
    out.payWith = t(`action.coup_pay.${out.payWith}`);
  }
  if (typeof out.axis === 'string' && SINK_AXES.includes(out.axis)) {
    out.axis = t(`axis.${out.axis}`);
  }
  if (typeof out.wonderId === 'string' && out.wonderId.length > 0) {
    out.wonderId = tSinkWonder(out.wonderId).name;
  }
  return out;
}

function formatCostBadgesHtml(cost) {
  if (!cost || typeof cost !== 'object') return '';
  const parts = [];
  if (Number(cost.treasury) > 0) {
    parts.push(`<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'treasury', 12)} <bdi dir="ltr">$${formatNum(cost.treasury)}</bdi></span>`);
  }
  if (Number(cost.pc) > 0) {
    parts.push(`<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'pc', 12)} <bdi dir="ltr">${formatNum(cost.pc)} PC</bdi></span>`);
  }
  if (Number(cost.swiss) > 0) {
    parts.push(`<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'swissFund', 12)} <bdi dir="ltr">${formatNum(cost.swiss)} S$</bdi></span>`);
  }
  if (Number(cost.debt) > 0) {
    parts.push(`<span class="pill-badge pill-badge--warn">${renderSpriteHtml('icons_metrics', 'debt', 12)} <bdi dir="ltr">+${formatNum(cost.debt)}%</bdi></span>`);
  }
  if (parts.length === 0) return '';
  return `<div class="strat-card__costs"><span class="strat-cost-label">${escapeHtml(t('action.cost_label'))}:</span>${parts.join('')}</div>`;
}

function renderWarningsHtml(warnings) {
  if (!Array.isArray(warnings) || warnings.length === 0) return '';
  return (
    '<div class="strat-warn-list">'
    + warnings.map((code) => (
        `<div class="strat-warn-item strat-warn-item--${escapeHtml(code)}" data-strat-warn="${escapeHtml(code)}">`
        + `⚠️ ${escapeHtml(t(`action.warn.${code}`))}`
        + '</div>'
      )).join('')
    + '</div>'
  );
}

/**
 * Pure check for whether the Strategic Actions toolbar button should light up its subtle indicator dot.
 * Fires when a high-value sovereign action is immediately executable:
 *   - `break_free` (can declare independence)
 *   - `mediate` (active conflict open for mediation)
 *   - `sovereign_sink` (treasury cleared Era 2/3 surplus drain threshold)
 *   - `bloc_summit` in `'integrate'` mode (bloc cohesion < 74 or members >= 36)
 *   - `found_bloc` (qualified to found a new bloc)
 * @param {object} st
 * @param {object} world
 * @param {object|null} [cardMods]
 * @returns {boolean}
 */
export function hasHighValueStrategicAction(st, world, cardMods = null) {
  const gs = world?.geoState;
  if (!st || st.dead || !gs) return false;
  const mods = cardMods || deriveCardMods(st.ownedCards || []);
  if (canExecuteStrategicAction('break_free', st, gs, {}, mods).ok) return true;
  if (canExecuteStrategicAction('mediate', st, gs, {}, mods).ok) return true;
  if (canExecuteStrategicAction('sovereign_sink', st, gs, { axis: 'economic' }, mods).ok) return true;
  const summit = canExecuteStrategicAction('bloc_summit', st, gs, {}, mods);
  if (summit.ok && summit.summitMode === 'integrate') return true;
  if (canExecuteStrategicAction('found_bloc', st, gs, {}, mods).ok) return true;
  return false;
}

function resolveNavyReachKey(geo, pIdx, liveNavy) {
  const isCoastal = Boolean(geo.countries[pIdx]?.isCoastal);
  if (!isCoastal) return 'map.reach.port';
  return liveNavy >= GP.NAVY_BLUEWATER_THRESHOLD ? 'map.reach.navy' : 'map.reach.navy_regional';
}

function computeOneHopArmySet(geoState, pIdx) {
  return getArmyReachable(geoState, pIdx, 0, 0, true);
}

/**
 * Build the filtered, sorted list of legal targets for `military_strike` or `coup_vassal`.
 * Excludes inactive nations, self, own vassals, vassal cycles, and intra-bloc targets via `geopolitics.js`.
 * @param {'military_strike'|'coup_vassal'} actionId
 * @param {object} st
 * @param {object} geoState
 * @param {{ search?: string, mode?: 'navy'|'army'|null, payWith?: 'swiss'|'treasury', cardMods?: object|null, lang?: string }} [opts]
 * @returns {Array<object>}
 */
export function buildLegalTargetList(actionId, st, geoState, opts = {}) {
  if (!st || !geoState || (actionId !== 'military_strike' && actionId !== 'coup_vassal')) return [];
  const geo = getWorldGeo();
  const pIdx = geo.idxByIso3[st.iso3];
  if (pIdx === undefined || pIdx < 0 || !geoState.nations?.[pIdx]) return [];
  const pn = geoState.nations[pIdx];
  if (pn.status !== 'active') return [];

  const lang = opts.lang || getLang();
  const q = String(opts.search || '').trim().toLowerCase();
  const cardMods = opts.cardMods || deriveCardMods(st.ownedCards || []);
  const mods = cardMods?.mods || {};
  const liveNavy = Number(st.navy ?? pn.navy ?? 0);
  const liveArmy = Number(st.army ?? pn.army ?? 0);
  const landHopsBonus = Math.max(0, Math.trunc(Number(mods.land_hops_bonus || 0)));

  let navySet = null;
  let armySet = null;
  let armyOneHop = null;
  let navyReachKey = 'map.reach.navy_regional';
  if (actionId === 'military_strike') {
    navySet = hasCoastalAccess(geoState, pIdx) ? getNavyReachable(geoState, pIdx, liveNavy) : new Set();
    armySet = getArmyReachable(geoState, pIdx, landHopsBonus, liveArmy, true);
    armyOneHop = computeOneHopArmySet(geoState, pIdx);
    navyReachKey = resolveNavyReachKey(geo, pIdx, liveNavy);
  }

  const out = [];
  for (let i = 0; i < geoState.nations.length; i += 1) {
    if (i === pIdx) continue;
    const tn = geoState.nations[i];
    if (!tn || tn.status !== 'active') continue;
    if (tn.overlordIdx === pIdx) continue;
    if (wouldCreateCycle(geoState, pIdx, i)) continue;
    if (actionId === 'military_strike' && isSameBlocOrVassal(geoState, pIdx, i)) continue;
    if (actionId === 'coup_vassal' && GP.FORBID_INTRA_BLOC_COUPS && isSameBlocOrVassal(geoState, pIdx, i)) continue;

    const modeOptions = [];
    const reachKeys = [];
    if (actionId === 'military_strike') {
      const byNavy = navySet.has(i);
      const byArmy = armySet.has(i);
      if (!byNavy && !byArmy) continue;
      if (byNavy) {
        modeOptions.push('navy');
        reachKeys.push(navyReachKey);
      }
      if (byArmy) {
        modeOptions.push('army');
        reachKeys.push(armyOneHop.has(i) ? 'map.reach.army' : 'map.reach.army_hop2');
      }
    } else {
      reachKeys.push('map.reach.global');
    }

    const meta = geo.countries[i];
    const iso3 = tn.iso3 || meta?.iso3 || '';
    const iso2 = (COUNTRIES_BY_ISO3[iso3]?.iso2 || meta?.iso2 || 'un').toLowerCase();
    const name = localizeCountryIso(iso3, lang);

    if (q) {
      const hay = `${name} ${iso3} ${iso2}`.toLowerCase();
      if (!hay.includes(q)) continue;
    }

    const chosenMode = actionId === 'military_strike'
      ? (opts.mode && modeOptions.includes(opts.mode)
        ? opts.mode
        : (modeOptions.includes('navy') && (!modeOptions.includes('army') || liveNavy >= liveArmy) ? 'navy' : 'army'))
      : null;

    const payload = actionId === 'military_strike'
      ? { targetIso3: iso3, mode: chosenMode }
      : { targetIso3: iso3, payWith: opts.payWith === 'treasury' ? 'treasury' : 'swiss' };
    const check = canExecuteStrategicAction(actionId, st, geoState, payload, cardMods);
    const probPct = Number.isFinite(check.previewProb) ? Math.round(check.previewProb * 100) : null;

    const blocObj = tn.blocId ? geoState.blocs?.[tn.blocId] : null;
    const overlordIso3 = tn.overlordIdx >= 0 ? geoState.nations[tn.overlordIdx]?.iso3 : null;

    out.push({
      idx: i,
      iso3,
      iso2,
      name,
      powerRank: Number(tn.powerRank || meta?.initPowerRank || 193),
      hasNukes: Boolean(tn.hasNukes),
      blocName: tn.blocId ? tBloc(blocObj || tn.blocId).name : '',
      overlordName: overlordIso3 ? localizeCountryIso(overlordIso3, lang) : '',
      modeOptions,
      chosenMode,
      reachKeys,
      probPct,
      warnings: check.warnings || [],
      check,
    });
  }

  out.sort((a, b) => (
    (b.probPct ?? -1) - (a.probPct ?? -1)
    || Number(a.hasNukes) - Number(b.hasNukes)
    || a.powerRank - b.powerRank
    || a.iso3.localeCompare(b.iso3)
  ));
  return out;
}

function renderActiveBlocsSelectHtml(selectAttr, geoState, selectedId, excludeId = null) {
  const order = Array.isArray(geoState?.blocOrder) ? geoState.blocOrder : Object.keys(geoState?.blocs || {});
  const opts = [];
  for (const bid of order) {
    if (bid === excludeId) continue;
    const b = geoState?.blocs?.[bid];
    if (!b || !b.active) continue;
    const label = `${tBloc(b).name} (#${b.rank || '?'})`;
    const sel = bid === selectedId ? ' selected' : '';
    opts.push(`<option value="${escapeHtml(bid)}"${sel}>${escapeHtml(label)}</option>`);
  }
  if (opts.length === 0) return '';
  return (
    `<label class="strat-field">`
    + `<span class="strat-field__label">${escapeHtml(t('action.target.select_bloc'))}</span>`
    + `<select class="strat-select" ${selectAttr}>${opts.join('')}</select>`
    + '</label>'
  );
}

function renderActionCardShell({
  actionId,
  badgeHtml = '',
  controlsHtml = '',
  check,
  extraMetaHtml = '',
  execAttrs = '',
}) {
  const ready = Boolean(check?.ok);
  const reasonText = !ready && check?.reasonKey ? t(check.reasonKey) : '';
  const btnCls = `dq-btn ${ready ? 'dq-btn--primary' : 'dq-btn--ghost is-disabled'} strat-exec-btn`;
  const ariaDis = ready ? '' : ` aria-disabled="true" data-block-reason="${escapeHtml(check?.reasonKey || '')}"`;
  const probBadge = Number.isFinite(check?.previewProb) && check.previewProb < 1
    ? `<span class="pill-badge strat-prob-pill">${biDiNum(t('action.target.prob', { pct: Math.round(check.previewProb * 100) }))}</span>`
    : '';
  const statusPill = ready
    ? `<span class="pill-badge strat-ready-pill">${escapeHtml(t('action.cooldown_ready'))}</span>`
    : '';

  return (
    `<section class="strat-card${ready ? ' is-ready' : ' is-blocked'}" data-strat-card="${escapeHtml(actionId)}">`
    + '<header class="strat-card__head">'
    + `<div class="strat-card__title-group"><h3 class="strat-card__title">${escapeHtml(t(`action.${actionId}.title`))}</h3>${badgeHtml}${probBadge}${statusPill}</div>`
    + formatCostBadgesHtml(check?.cost)
    + '</header>'
    + `<p class="strat-card__desc">${escapeHtml(t(`action.${actionId}.desc`))}</p>`
    + extraMetaHtml
    + controlsHtml
    + renderWarningsHtml(check?.warnings)
    + (reasonText ? `<div class="strat-card__reason">${escapeHtml(reasonText)}</div>` : '')
    + '<div class="strat-card__foot">'
    + `<button type="button" class="${btnCls}" data-strat-exec="${escapeHtml(actionId)}"${execAttrs}${ariaDis}>${escapeHtml(t(`action.${actionId}.cta`))}</button>`
    + '</div>'
    + '</section>'
  );
}

function renderBlocTabHtml(st, geoState, cardMods, uiOpts, lang) {
  const geo = getWorldGeo();
  const pIdx = geo.idxByIso3[st.iso3];
  const pn = pIdx >= 0 ? geoState?.nations?.[pIdx] : null;
  const curBlocId = pn?.blocId || null;
  const curBloc = curBlocId ? geoState?.blocs?.[curBlocId] : null;
  const order = Array.isArray(geoState?.blocOrder) ? geoState.blocOrder : [];
  const activeBlocs = order.filter((bid) => geoState?.blocs?.[bid]?.active);

  // Summary banner of player's bloc status
  let statusBanner = '';
  if (pn?.overlordIdx >= 0) {
    const ovIso = geoState.nations[pn.overlordIdx]?.iso3 || '';
    statusBanner = `<span class="pill-badge pill-badge--warn">${escapeHtml(t('hud.vassal_of', { overlord: localizeCountryIso(ovIso, lang) }))}</span>`;
  } else if (curBloc) {
    const isLeader = curBloc.leaderIdx === pIdx;
    const memberCount = geoState.nations.filter((n) => n?.status === 'active' && n.blocId === curBloc.id).length;
    statusBanner = (
      `<span class="pill-badge">${escapeHtml(t('hud.bloc'))}: <strong>${escapeHtml(tBloc(curBloc).name)}</strong> <bdi dir="ltr">#${curBloc.rank || '?'}</bdi></span>`
      + (isLeader ? `<span class="pill-badge strat-leader-pill">👑 ${escapeHtml(t('hud.bloc_leader'))}</span>` : '')
      + `<span class="pill-badge">${escapeHtml(t('map.bloc.members'))}: <bdi dir="ltr">${memberCount}</bdi></span>`
      + `<span class="pill-badge${curBloc.cohesion < 74 ? ' pill-badge--warn' : ''}">${escapeHtml(t('map.bloc.cohesion'))}: <bdi dir="ltr">${Math.round(Number(curBloc.cohesion ?? 0))}</bdi></span>`
    );
  } else {
    statusBanner = `<span class="pill-badge">${escapeHtml(t('hud.bloc'))}: ${escapeHtml(t('hud.non_aligned'))}</span>`;
  }

  const breakCheck = canExecuteStrategicAction('break_free', st, geoState, {}, cardMods);

  const joinTargetBloc = (uiOpts.joinBlocId && geoState?.blocs?.[uiOpts.joinBlocId]?.active)
    ? uiOpts.joinBlocId
    : (activeBlocs[0] || '');
  const joinCheck = canExecuteStrategicAction('join_bloc', st, geoState, joinTargetBloc ? { blocId: joinTargetBloc } : {}, cardMods);

  const switchCandidates = activeBlocs.filter((bid) => bid !== curBlocId);
  const switchTargetBloc = (uiOpts.switchBlocId && switchCandidates.includes(uiOpts.switchBlocId))
    ? uiOpts.switchBlocId
    : (switchCandidates[0] || '');
  const switchCheck = canExecuteStrategicAction('switch_bloc', st, geoState, switchTargetBloc ? { blocId: switchTargetBloc } : {}, cardMods);

  // Summit: integrate vs recruit
  const swingTargets = geoState
    ? geoState.nations
        .filter((n) => n?.status === 'active' && n.idx !== pIdx && !n.isPlayer && n.blocId === null && n.overlordIdx < 0)
        .sort((a, b) => Number(a.powerRank || 193) - Number(b.powerRank || 193))
        .slice(0, 40)
    : [];
  const summitProbe = canExecuteStrategicAction('bloc_summit', st, geoState, {}, cardMods);
  const summitMode = summitProbe.summitMode;
  const recruitIso = summitMode === 'recruit' && uiOpts.summitTargetIso3 && swingTargets.some((n) => n.iso3 === uiOpts.summitTargetIso3)
    ? uiOpts.summitTargetIso3
    : '';
  const summitCheck = recruitIso
    ? canExecuteStrategicAction('bloc_summit', st, geoState, { targetIso3: recruitIso }, cardMods)
    : summitProbe;
  const summitBadge = summitMode
    ? `<span class="pill-badge${summitMode === 'integrate' ? ' pill-badge--warn' : ''}">${escapeHtml(t(`action.summit.${summitMode}`))}</span>`
    : '';
  const summitControl = summitMode === 'recruit' && swingTargets.length > 0
    ? (
        '<label class="strat-field">'
        + `<span class="strat-field__label">${escapeHtml(t('action.target.label'))}</span>`
        + '<select class="strat-select" data-strat-select="summit-target">'
        + `<option value="">— ${escapeHtml(t('action.summit.recruit'))} —</option>`
        + swingTargets.map((n) => {
            const sel = n.iso3 === recruitIso ? ' selected' : '';
            return `<option value="${escapeHtml(n.iso3)}"${sel}>${escapeHtml(localizeCountryIso(n.iso3, lang))} (${escapeHtml(n.iso3)} · #${n.powerRank || '?'})</option>`;
          }).join('')
        + '</select>'
        + '</label>'
      )
    : '';

  const foundCheck = canExecuteStrategicAction('found_bloc', st, geoState, {}, cardMods);
  const mediateCheck = canExecuteStrategicAction('mediate', st, geoState, {}, cardMods);

  return (
    `<div class="strat-status-strip">${statusBanner}</div>`
    + '<div class="strat-cards-list" data-strat-tab-panel="bloc">'
    + renderActionCardShell({ actionId: 'break_free', check: breakCheck })
    + renderActionCardShell({
        actionId: 'bloc_summit',
        badgeHtml: summitBadge,
        controlsHtml: summitControl,
        check: summitCheck,
        execAttrs: recruitIso ? ` data-target-iso3="${escapeHtml(recruitIso)}"` : '',
      })
    + renderActionCardShell({
        actionId: 'join_bloc',
        controlsHtml: renderActiveBlocsSelectHtml('data-strat-select="join-bloc"', geoState, joinTargetBloc),
        check: joinCheck,
        execAttrs: joinTargetBloc ? ` data-bloc-id="${escapeHtml(joinTargetBloc)}"` : '',
      })
    + renderActionCardShell({
        actionId: 'switch_bloc',
        controlsHtml: renderActiveBlocsSelectHtml('data-strat-select="switch-bloc"', geoState, switchTargetBloc, curBlocId),
        check: switchCheck,
        execAttrs: switchTargetBloc ? ` data-bloc-id="${escapeHtml(switchTargetBloc)}"` : '',
      })
    + renderActionCardShell({ actionId: 'found_bloc', check: foundCheck })
    + renderActionCardShell({ actionId: 'mediate', check: mediateCheck })
    + '</div>'
  );
}

function renderTargetPickerHtml(actionId, targets, selectedIso3, searchVal) {
  const rowsHtml = targets.length > 0
    ? targets.slice(0, 60).map((tg) => {
        const isSel = tg.iso3 === selectedIso3;
        const reachBadges = tg.reachKeys.map((rk) => (
          `<span class="strat-reach-badge">${escapeHtml(t(rk))}</span>`
        )).join('');
        const nukeIcon = tg.hasNukes ? '<span class="strat-flag-warn" title="☢️">☢️</span>' : '';
        const lowWarn = tg.warnings.includes('low_odds') ? '<span class="strat-flag-warn">⚠️</span>' : '';
        const probText = tg.probPct !== null ? biDiNum(t('action.target.prob', { pct: tg.probPct })) : '';
        return (
          `<button type="button" class="strat-target-row${isSel ? ' is-selected' : ''}${tg.hasNukes ? ' is-nuclear' : ''}" data-strat-pick-target="${escapeHtml(actionId)}" data-target-iso3="${escapeHtml(tg.iso3)}" aria-pressed="${isSel ? 'true' : 'false'}">`
          + '<span class="strat-target-row__id">'
          + `<img class="flag-icon" src="assets/flags/${escapeHtml(tg.iso2)}.svg" width="18" height="13" alt="" />`
          + `<strong class="strat-target-row__name">${escapeHtml(tg.name)}</strong>`
          + `<small class="strat-target-row__iso"><bdi dir="ltr">${escapeHtml(tg.iso3)} #${tg.powerRank}</bdi></small>`
          + (tg.blocName ? `<span class="strat-target-row__bloc">${escapeHtml(tg.blocName)}</span>` : '')
          + '</span>'
          + '<span class="strat-target-row__meta">'
          + reachBadges
          + nukeIcon
          + lowWarn
          + (probText ? `<span class="strat-target-row__prob">${probText}</span>` : '')
          + '</span>'
          + '</button>'
        );
      }).join('')
    : `<div class="strat-target-empty">${escapeHtml(t('action.target.empty'))}</div>`;

  return (
    `<div class="strat-target-picker" data-target-picker="${escapeHtml(actionId)}">`
    + '<div class="strat-target-picker__head">'
    + `<label class="strat-field__label" for="strat-search-${escapeHtml(actionId)}">${escapeHtml(t('action.target.label'))} <bdi dir="ltr">(${targets.length})</bdi></label>`
    + `<input id="strat-search-${escapeHtml(actionId)}" type="search" class="strat-search-input" data-strat-search="${escapeHtml(actionId)}" value="${escapeHtml(searchVal || '')}" placeholder="${escapeHtml(t('action.target.search_placeholder'))}" autocomplete="off" />`
    + '</div>'
    + `<div class="strat-target-list dq-scroll" role="listbox">${rowsHtml}</div>`
    + '</div>'
  );
}

function renderMilitaryTabHtml(st, geoState, cardMods, uiOpts, lang) {
  const geo = getWorldGeo();
  const pIdx = geo.idxByIso3[st.iso3];
  const pn = pIdx >= 0 ? geoState?.nations?.[pIdx] : null;
  const rank = Number(pn?.powerRank || geo.countries[pIdx]?.initPowerRank || 193);
  const curVassals = pIdx >= 0
    ? (geoState?.vassalsOf?.[pIdx] || []).filter((vi) => geoState.nations[vi]?.status === 'active').length
    : 0;
  const freeSlots = computeFreeVassalSlots(rank, cardMods?.mods || {});
  const overCap = curVassals > freeSlots;

  const statusBanner = (
    `<span class="pill-badge${overCap ? ' pill-badge--danger' : ''}">${escapeHtml(t('hud.vassals'))}: <bdi dir="ltr">${curVassals}/${freeSlots}</bdi></span>`
    + `<span class="pill-badge">${escapeHtml(t('hud.army'))}: <bdi dir="ltr">${Math.round(Number(st.army ?? pn?.army ?? 0))}</bdi></span>`
    + `<span class="pill-badge">${escapeHtml(t('hud.navy'))}: <bdi dir="ltr">${Math.round(Number(st.navy ?? pn?.navy ?? 0))}</bdi></span>`
    + `<span class="pill-badge">${escapeHtml(t('hud.intel'))}: <bdi dir="ltr">${Math.round(Number(st.intel ?? pn?.intel ?? 0))}</bdi></span>`
  );

  // 1. Military strike
  const strikeTargets = buildLegalTargetList('military_strike', st, geoState, {
    search: uiOpts.strikeSearch,
    mode: uiOpts.strikeMode,
    cardMods,
    lang,
  });
  const selStrike = strikeTargets.find((x) => x.iso3 === uiOpts.strikeTargetIso3) || strikeTargets[0] || null;
  const strikeMode = selStrike
    ? (uiOpts.strikeMode && selStrike.modeOptions.includes(uiOpts.strikeMode) ? uiOpts.strikeMode : selStrike.chosenMode)
    : (uiOpts.strikeMode || 'army');
  const strikeCheck = selStrike
    ? canExecuteStrategicAction('military_strike', st, geoState, { targetIso3: selStrike.iso3, mode: strikeMode }, cardMods)
    : canExecuteStrategicAction('military_strike', st, geoState, {}, cardMods);

  let dualModeHtml = '';
  if (selStrike && selStrike.modeOptions.length >= 2) {
    dualModeHtml = (
      '<div class="strat-toggle-group" role="group" data-strike-mode-toggle="1">'
      + ['navy', 'army'].map((m) => {
          const active = strikeMode === m;
          return `<button type="button" class="dq-btn ${active ? 'dq-btn--primary is-active' : 'dq-btn--ghost'} strat-toggle-btn" data-strat-strike-mode="${m}" aria-pressed="${active ? 'true' : 'false'}">${escapeHtml(t(`action.strike_mode.${m}`))}</button>`;
        }).join('')
      + '</div>'
    );
  }
  const strikeMeta = (
    '<div class="strat-loot-row">'
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'treasury', 12)} <bdi dir="ltr">+$${formatNum(VS.STRIKE_LOOT_TREASURY)}</bdi></span>`
    + `<span class="pill-badge pill-badge--warn">${renderSpriteHtml('icons_metrics', 'stability', 12)} ${escapeHtml(t('metric.stability'))} <bdi dir="ltr">-${formatNum(VS.STRIKE_EXHAUST_STAB)}</bdi></span>`
    + '</div>'
  );

  // 2. Covert coup (Swiss $6 S$ vs Treasury $14$ payment toggle)
  const payWith = uiOpts.coupPayWith === 'treasury' ? 'treasury' : 'swiss';
  const coupTargets = buildLegalTargetList('coup_vassal', st, geoState, {
    search: uiOpts.coupSearch,
    payWith,
    cardMods,
    lang,
  });
  const selCoup = coupTargets.find((x) => x.iso3 === uiOpts.coupTargetIso3) || coupTargets[0] || null;
  const coupCheck = selCoup
    ? canExecuteStrategicAction('coup_vassal', st, geoState, { targetIso3: selCoup.iso3, payWith }, cardMods)
    : canExecuteStrategicAction('coup_vassal', st, geoState, { payWith }, cardMods);

  const payToggleHtml = (
    '<div class="strat-toggle-group" role="group" data-coup-pay-toggle="1">'
    + `<button type="button" class="dq-btn ${payWith === 'swiss' ? 'dq-btn--gold is-active' : 'dq-btn--ghost'} strat-toggle-btn" data-strat-coup-pay="swiss" aria-pressed="${payWith === 'swiss' ? 'true' : 'false'}">🕶️ ${escapeHtml(t('action.coup_pay.swiss'))} <bdi dir="ltr">${VS.VASSAL_BASE_COUP_COST_SWISS} S$</bdi></button>`
    + `<button type="button" class="dq-btn ${payWith === 'treasury' ? 'dq-btn--primary is-active' : 'dq-btn--ghost'} strat-toggle-btn" data-strat-coup-pay="treasury" aria-pressed="${payWith === 'treasury' ? 'true' : 'false'}">💰 ${escapeHtml(t('action.coup_pay.treasury'))} <bdi dir="ltr">$${VS.VASSAL_BASE_COUP_COST_TREASURY}</bdi></button>`
    + '</div>'
  );
  const coupMeta = (
    '<div class="strat-loot-row">'
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'treasury', 12)} <bdi dir="ltr">+$${formatNum(VS.COUP_LOOT_TREASURY)}</bdi></span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'swissFund', 12)} <bdi dir="ltr">+${formatNum(VS.COUP_LOOT_SWISS)} S$</bdi></span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'stability', 12)} ${escapeHtml(t('metric.stability'))} <bdi dir="ltr">-${formatNum(VS.COUP_BLOWBACK_STAB)}</bdi></span>`
    + '</div>'
  );

  return (
    `<div class="strat-status-strip">${statusBanner}</div>`
    + '<div class="strat-cards-list" data-strat-tab-panel="military">'
    + renderActionCardShell({
        actionId: 'military_strike',
        extraMetaHtml: strikeMeta,
        controlsHtml: dualModeHtml + renderTargetPickerHtml('military_strike', strikeTargets, selStrike?.iso3 || '', uiOpts.strikeSearch),
        check: strikeCheck,
        execAttrs: selStrike
          ? ` data-target-iso3="${escapeHtml(selStrike.iso3)}" data-strike-mode="${escapeHtml(strikeMode)}"`
          : '',
      })
    + renderActionCardShell({
        actionId: 'coup_vassal',
        extraMetaHtml: coupMeta,
        controlsHtml: payToggleHtml + renderTargetPickerHtml('coup_vassal', coupTargets, selCoup?.iso3 || '', uiOpts.coupSearch),
        check: coupCheck,
        execAttrs: selCoup
          ? ` data-target-iso3="${escapeHtml(selCoup.iso3)}" data-pay-with="${escapeHtml(payWith)}"`
          : ` data-pay-with="${escapeHtml(payWith)}"`,
      })
    + '</div>'
  );
}

function renderFiscalTabHtml(st, geoState, cardMods, uiOpts) {
  const year = Number(st.year ?? 2000);
  const era = year < SIM_BALANCE.timeline.ERA2_YEAR ? 1 : (year < SIM_BALANCE.timeline.ERA3_YEAR ? 2 : 3);
  const debt = Math.round(Number(st.cumulativeDebt ?? 0));
  const totalWonders = countCollection(st.wonders) + (st.activeProject ? 1 : 0);
  const sinkThr = era < 3 ? FI.SINK_ERA2_THRESHOLD : FI.SINK_TREASURY_THRESHOLD;

  const statusBanner = (
    `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'treasury', 12)} ${escapeHtml(t('metric.treasury'))}: <bdi dir="ltr">$${Math.round(Number(st.treasury ?? 0))}</bdi></span>`
    + `<span class="pill-badge${debt >= 120 ? ' pill-badge--danger' : ''}">${renderSpriteHtml('icons_metrics', 'debt', 12)} ${escapeHtml(t('metric.debtRatio'))}: <bdi dir="ltr">${debt}%</bdi></span>`
    + `<span class="pill-badge">${escapeHtml(t('hud.wonders'))}: <bdi dir="ltr">${totalWonders}/${UP.WONDER_MAX_QUOTA}</bdi></span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'swissFund', 12)} ${escapeHtml(t('metric.swissFund'))}: <bdi dir="ltr">${Math.round(Number(st.swissFund ?? 0))} S$</bdi></span>`
  );

  // 1. Sovereign Bond
  const bondCheck = canExecuteStrategicAction('issue_bond', st, geoState, {}, cardMods);

  // 2. Sovereign Sink (6-axis choice + wonder vs fund toggle when year>=2042 && wonders<2)
  const sinkAxis = SINK_AXES.includes(uiOpts.sinkAxis) ? uiOpts.sinkAxis : 'economic';
  const showWonderToggle = year >= 2042 && totalWonders < UP.WONDER_MAX_QUOTA;
  const sinkMode = showWonderToggle
    ? (uiOpts.sinkMode === 'fund' ? 'fund' : 'wonder')
    : 'fund';
  const sinkCheck = canExecuteStrategicAction('sovereign_sink', st, geoState, { axis: sinkAxis, sinkMode }, cardMods);
  const wonderId = SINK_WONDERS[sinkAxis] || SINK_WONDERS.fallback;
  const wonderCopy = tSinkWonder(wonderId);

  const axisButtonsHtml = (
    '<div class="strat-axis-grid" role="radiogroup" aria-label="' + escapeHtml(t('action.target.select_axis')) + '">'
    + SINK_AXES.map((ax) => {
        const active = ax === sinkAxis;
        return `<button type="button" class="dq-btn ${active ? 'dq-btn--primary is-active' : 'dq-btn--ghost'} strat-axis-btn" data-strat-sink-axis="${escapeHtml(ax)}" aria-pressed="${active ? 'true' : 'false'}">${escapeHtml(t(`axis.${ax}`))}</button>`;
      }).join('')
    + '</div>'
  );

  const wonderToggleHtml = showWonderToggle
    ? (
        '<div class="strat-toggle-group" role="group" data-sink-mode-toggle="1">'
        + `<button type="button" class="dq-btn ${sinkMode === 'wonder' ? 'dq-btn--gold is-active' : 'dq-btn--ghost'} strat-toggle-btn" data-strat-sink-mode="wonder" aria-pressed="${sinkMode === 'wonder' ? 'true' : 'false'}">★ ${escapeHtml(t('action.sink_mode.wonder'))} <bdi dir="ltr">($${FI.SINK_WONDER_BUILD_COST})</bdi></button>`
        + `<button type="button" class="dq-btn ${sinkMode === 'fund' ? 'dq-btn--primary is-active' : 'dq-btn--ghost'} strat-toggle-btn" data-strat-sink-mode="fund" aria-pressed="${sinkMode === 'fund' ? 'true' : 'false'}">💹 ${escapeHtml(t('action.sink_mode.fund'))}</button>`
        + '</div>'
      )
    : '';

  const wonderPreviewHtml = showWonderToggle && sinkMode === 'wonder'
    ? (
        '<div class="strat-wonder-preview">'
        + `<strong>★ ${escapeHtml(wonderCopy.name)}</strong>`
        + (wonderCopy.desc ? `<small>${escapeHtml(wonderCopy.desc)}</small>` : '')
        + '</div>'
      )
    : `<div class="strat-sink-thr"><span class="pill-badge"><bdi dir="ltr">≥ $${sinkThr}</bdi></span></div>`;

  // 3. Legacy Swiss slush emergency panel (Cabinet Soothe + targeted faction appease)
  const swissModel = buildSwissBriefModel(st, null, 8);
  const swissReady = swissModel.status === 'ready';
  const swissCd = swissModel.cooldownRemaining;
  const factions = st.factions || {};
  const ultimatums = st.activeUltimatums || {};
  const urgentFactions = [];
  for (const pair of FACTION_PAIRS) {
    for (const def of [pair.leftDef, pair.rightDef]) {
      const val = Math.round(Number(factions[def.id] ?? 50));
      if (val < 40 || ultimatums[def.id]) {
        urgentFactions.push({ def, val, hasUlt: Boolean(ultimatums[def.id]) });
      }
    }
  }
  const factionBtnsHtml = urgentFactions.map(({ def, val, hasUlt }) => {
    const fModel = buildSwissBriefModel(st, def.id, 8);
    const fReady = fModel.status === 'ready';
    return (
      `<button type="button" class="dq-btn ${fReady ? 'dq-btn--ghost' : 'dq-btn--ghost is-disabled'} strat-swiss-fac-btn" data-strat-appease="${escapeHtml(def.id)}"${fReady ? '' : ' aria-disabled="true"'}>`
      + `${hasUlt ? '⌛ ' : ''}${escapeHtml(t('game.appease_swiss'))} · ${escapeHtml(t(def.labelKey))} <bdi dir="ltr">(${val})</bdi>`
      + '</button>'
    );
  }).join('');

  const swissCardHtml = (
    '<section class="strat-card strat-card--swiss" data-strat-card="swiss_emergency">'
    + '<header class="strat-card__head">'
    + `<div class="strat-card__title-group"><h3 class="strat-card__title">🕶️ ${escapeHtml(t('game.swiss_action'))}</h3>`
    + (swissCd > 0 ? `<span class="pill-badge pill-badge--warn">${escapeHtml(t('policy.swiss_cooldown_badge', { years: swissCd }))}</span>` : '')
    + '</div>'
    + formatCostBadgesHtml({ swiss: 8 })
    + '</header>'
    + `<p class="strat-card__desc">${escapeHtml(t('game.swiss_action_desc'))}</p>`
    + '<div class="strat-swiss-actions">'
    + `<button type="button" class="dq-btn ${swissReady ? 'dq-btn--gold' : 'dq-btn--ghost is-disabled'}" data-strat-swiss="auto"${swissReady ? '' : ' aria-disabled="true"'}>🕶️ ${escapeHtml(t('game.swiss_action'))}</button>`
    + factionBtnsHtml
    + '</div>'
    + '</section>'
  );

  return (
    `<div class="strat-status-strip">${statusBanner}</div>`
    + '<div class="strat-cards-list" data-strat-tab-panel="fiscal">'
    + renderActionCardShell({
        actionId: 'sovereign_sink',
        controlsHtml: axisButtonsHtml + wonderToggleHtml + wonderPreviewHtml,
        check: sinkCheck,
        execAttrs: ` data-sink-axis="${escapeHtml(sinkAxis)}" data-sink-mode="${escapeHtml(sinkMode)}"`,
      })
    + renderActionCardShell({ actionId: 'issue_bond', check: bondCheck })
    + swissCardHtml
    + '</div>'
  );
}

/**
 * Pure HTML builder for the Strategic Actions slide-over drawer.
 * Safe to invoke in Node without DOM globals.
 * @param {object} vm
 * @param {object} [uiOpts]
 * @returns {string}
 */
export function buildStrategicDrawerHtml(vm, uiOpts = {}) {
  const drawer = vm?.strategicDrawer;
  const st = vm?.st;
  if (!drawer?.open || !st) return '';

  const lang = getLang();
  const dir = getDir(lang);
  const rawTab = drawer.tab === 'diplo' ? 'bloc' : drawer.tab;
  const activeTab = STRATEGIC_TABS.includes(rawTab) ? rawTab : 'bloc';
  const geoState = vm?.world?.geoState || null;
  const cardMods = deriveCardMods(st.ownedCards || []);

  const tabsHtml = STRATEGIC_TABS.map((tab) => {
    const active = tab === activeTab;
    return (
      `<button type="button" class="dq-btn ${active ? 'dq-btn--primary is-active' : 'dq-btn--ghost'} strat-tab-btn" role="tab" aria-selected="${active ? 'true' : 'false'}" data-strat-tab="${escapeHtml(tab)}">`
      + `${TAB_ICONS[tab]} <span>${escapeHtml(t(TAB_LABEL_KEYS[tab]))}</span>`
      + '</button>'
    );
  }).join('');

  let bodyHtml = '';
  if (activeTab === 'bloc') {
    bodyHtml = renderBlocTabHtml(st, geoState, cardMods, uiOpts, lang);
  } else if (activeTab === 'military') {
    bodyHtml = renderMilitaryTabHtml(st, geoState, cardMods, uiOpts, lang);
  } else {
    bodyHtml = renderFiscalTabHtml(st, geoState, cardMods, uiOpts);
  }

  const fb = uiOpts.feedback;
  const feedbackHtml = fb?.text
    ? `<div class="strat-feedback is-${escapeHtml(fb.tone || 'info')}" role="status">${escapeHtml(fb.text)}</div>`
    : '';
  const closeLabel = escapeHtml(t('ui.close'));

  return (
    `<div class="v39-overlay strat-drawer-backdrop" data-overlay="strategic-drawer" dir="${escapeHtml(dir)}" role="presentation">`
    + `<aside class="strat-drawer dq-parchment" role="dialog" aria-modal="true" aria-labelledby="strat-drawer-heading" data-strategic-drawer="1" data-active-tab="${escapeHtml(activeTab)}">`
    + '<header class="strat-drawer__header">'
    + `<h2 id="strat-drawer-heading" class="strat-drawer__title">⚔️ ${escapeHtml(t('action.drawer_title'))}</h2>`
    + `<button type="button" class="dq-btn dq-btn--ghost v39-close-btn" data-strat-action="close" aria-label="${closeLabel}" title="${closeLabel}">×</button>`
    + '</header>'
    + `<nav class="strat-tabs-row" role="tablist" aria-label="${escapeHtml(t('action.drawer_title'))}">${tabsHtml}</nav>`
    + feedbackHtml
    + `<div class="strat-drawer__body dq-scroll">${bodyHtml}</div>`
    + '</aside>'
    + '</div>'
  );
}

function getOrCreateDrawerState(modalRoot) {
  let state = DRAWER_STATES.get(modalRoot);
  if (!state) {
    state = {
      joinBlocId: '',
      switchBlocId: '',
      summitTargetIso3: '',
      strikeSearch: '',
      strikeTargetIso3: '',
      strikeMode: null,
      coupSearch: '',
      coupTargetIso3: '',
      coupPayWith: 'swiss',
      sinkAxis: 'economic',
      sinkMode: 'wonder',
      feedback: null,
      hostEl: null,
      vmRef: { current: null },
      actionsRef: { current: {} },
      cleanup: null,
    };
    DRAWER_STATES.set(modalRoot, state);
  }
  return state;
}

function triggerStrategicOutcomeSfx(actionId, res) {
  if (!res?.ok) return;
  const outcome = res.outcome;
  if (actionId === 'coup_vassal') {
    playV39EventSfx(outcome === 'win' ? 'coup_win' : 'coup_fail');
  } else if (actionId === 'military_strike') {
    if (outcome === 'nuked') playV39EventSfx('strike_nuked');
    else if (outcome === 'fail') playV39EventSfx('strike_fail');
  } else if (actionId === 'bloc_summit') {
    playV39EventSfx(outcome === 'win' ? 'summit_recruit_win' : 'summit_integrate');
  } else if (actionId === 'found_bloc') {
    playV39EventSfx('bloc_founded');
  } else if (actionId === 'break_free') {
    playV39EventSfx('break_free');
  } else if (actionId === 'issue_bond') {
    playV39EventSfx('bond_issued');
  } else if (actionId === 'sovereign_sink') {
    playV39EventSfx(res.logVars?.wonderId ? 'sink_wonder' : 'sink_fund');
  }
}

function rerenderDrawerInPlace(state, restoreFocusSelector = null, cursorPos = null) {
  const vm = state.vmRef.current;
  if (!state.hostEl || !vm?.strategicDrawer?.open) return;
  state.hostEl.innerHTML = buildStrategicDrawerHtml(vm, state);
  if (restoreFocusSelector) {
    const input = state.hostEl.querySelector?.(restoreFocusSelector);
    if (input) {
      input.focus?.();
      if (typeof cursorPos === 'number' && typeof input.setSelectionRange === 'function') {
        try { input.setSelectionRange(cursorPos, cursorPos); } catch { /* ignore */ }
      }
    }
  }
}

function bindDrawerListeners(modalRoot, doc, state) {
  if (typeof state.cleanup === 'function') return;

  const onInput = (evt) => {
    const target = evt?.target;
    const actionId = target?.getAttribute?.('data-strat-search');
    if (!actionId) return;
    const val = String(target.value ?? '');
    const pos = typeof target.selectionStart === 'number' ? target.selectionStart : val.length;
    if (actionId === 'military_strike') state.strikeSearch = val;
    else if (actionId === 'coup_vassal') state.coupSearch = val;
    rerenderDrawerInPlace(state, `[data-strat-search="${actionId}"]`, pos);
  };

  const onChange = (evt) => {
    const target = evt?.target;
    const selKind = target?.getAttribute?.('data-strat-select');
    if (!selKind) return;
    const val = String(target.value ?? '');
    if (selKind === 'join-bloc') state.joinBlocId = val;
    else if (selKind === 'switch-bloc') state.switchBlocId = val;
    else if (selKind === 'summit-target') state.summitTargetIso3 = val;
    rerenderDrawerInPlace(state);
  };

  const onClick = (evt) => {
    const target = evt?.target;
    if (!target || !state.hostEl) return;
    const vm = state.vmRef.current;
    const actions = state.actionsRef.current || {};
    if (!vm?.strategicDrawer?.open) return;

    if (target.getAttribute?.('data-overlay') === 'strategic-drawer') {
      state.feedback = null;
      actions.onCloseStrategicDrawer?.();
      return;
    }

    const closeBtn = target.closest?.('[data-strat-action="close"]');
    if (closeBtn) {
      state.feedback = null;
      actions.onCloseStrategicDrawer?.();
      return;
    }

    const tabBtn = target.closest?.('[data-strat-tab]');
    if (tabBtn) {
      const tab = tabBtn.getAttribute?.('data-strat-tab');
      if (STRATEGIC_TABS.includes(tab)) {
        state.feedback = null;
        actions.onOpenStrategicDrawer?.(tab);
      }
      return;
    }

    const pickTarget = target.closest?.('[data-strat-pick-target]');
    if (pickTarget) {
      const aid = pickTarget.getAttribute?.('data-strat-pick-target');
      const iso3 = pickTarget.getAttribute?.('data-target-iso3') || '';
      if (aid === 'military_strike') state.strikeTargetIso3 = iso3;
      else if (aid === 'coup_vassal') state.coupTargetIso3 = iso3;
      actions.onUiClick?.();
      rerenderDrawerInPlace(state);
      return;
    }

    const strikeModeBtn = target.closest?.('[data-strat-strike-mode]');
    if (strikeModeBtn) {
      const m = strikeModeBtn.getAttribute?.('data-strat-strike-mode');
      if (m === 'navy' || m === 'army') {
        state.strikeMode = m;
        actions.onUiClick?.();
        rerenderDrawerInPlace(state);
      }
      return;
    }

    const coupPayBtn = target.closest?.('[data-strat-coup-pay]');
    if (coupPayBtn) {
      const p = coupPayBtn.getAttribute?.('data-strat-coup-pay');
      if (p === 'swiss' || p === 'treasury') {
        state.coupPayWith = p;
        actions.onUiClick?.();
        rerenderDrawerInPlace(state);
      }
      return;
    }

    const sinkAxisBtn = target.closest?.('[data-strat-sink-axis]');
    if (sinkAxisBtn) {
      const ax = sinkAxisBtn.getAttribute?.('data-strat-sink-axis');
      if (SINK_AXES.includes(ax)) {
        state.sinkAxis = ax;
        actions.onUiClick?.();
        rerenderDrawerInPlace(state);
      }
      return;
    }

    const sinkModeBtn = target.closest?.('[data-strat-sink-mode]');
    if (sinkModeBtn) {
      const sm = sinkModeBtn.getAttribute?.('data-strat-sink-mode');
      if (sm === 'wonder' || sm === 'fund') {
        state.sinkMode = sm;
        actions.onUiClick?.();
        rerenderDrawerInPlace(state);
      }
      return;
    }

    const swissAuto = target.closest?.('[data-strat-swiss="auto"]');
    if (swissAuto) {
      if (swissAuto.getAttribute?.('aria-disabled') === 'true') return;
      actions.onSpendSwiss?.();
      return;
    }

    const appeaseBtn = target.closest?.('[data-strat-appease]');
    if (appeaseBtn) {
      if (appeaseBtn.getAttribute?.('aria-disabled') === 'true') return;
      const fid = appeaseBtn.getAttribute?.('data-strat-appease');
      if (fid) actions.onAppeaseFaction?.(fid);
      return;
    }

    const execBtn = target.closest?.('[data-strat-exec]');
    if (execBtn) {
      const aid = execBtn.getAttribute?.('data-strat-exec');
      if (!aid) return;
      if (execBtn.getAttribute?.('aria-disabled') === 'true') {
        const rKey = execBtn.getAttribute?.('data-block-reason') || '';
        state.feedback = rKey ? { tone: 'warn', text: t(rKey) } : null;
        rerenderDrawerInPlace(state);
        return;
      }

      const payload = {};
      const blocId = execBtn.getAttribute?.('data-bloc-id');
      const targetIso3 = execBtn.getAttribute?.('data-target-iso3');
      const mode = execBtn.getAttribute?.('data-strike-mode');
      const payWith = execBtn.getAttribute?.('data-pay-with');
      const sinkAxis = execBtn.getAttribute?.('data-sink-axis');
      const sinkMode = execBtn.getAttribute?.('data-sink-mode');
      if (blocId) payload.blocId = blocId;
      if (targetIso3) payload.targetIso3 = targetIso3;
      if (mode) payload.mode = mode;
      if (payWith) payload.payWith = payWith;
      if (sinkAxis) payload.axis = sinkAxis;
      if (sinkMode) payload.sinkMode = sinkMode;

      const res = actions.onExecuteStrategicAction?.(aid, payload);
      if (!res) return;
      if (res.ok === false) {
        state.feedback = res.reasonKey ? { tone: 'warn', text: t(res.reasonKey) } : null;
        rerenderDrawerInPlace(state);
      } else {
        triggerStrategicOutcomeSfx(aid, res);
        const lang = getLang();
        const msg = res.logKey ? t(res.logKey, localizeLogVars(res.logVars, vm.world, lang)) : '';
        const tone = res.outcome === 'fail' || res.outcome === 'nuked' ? 'warn' : 'ok';
        state.feedback = msg ? { tone, text: msg } : null;
        rerenderDrawerInPlace(state);
      }
    }
  };

  const onKeydown = (evt) => {
    if (evt?.key !== 'Escape') return;
    const vm = state.vmRef.current;
    if (vm?.strategicDrawer?.open) {
      evt.stopPropagation?.();
      state.feedback = null;
      state.actionsRef.current?.onCloseStrategicDrawer?.();
    }
  };

  modalRoot.addEventListener?.('input', onInput);
  modalRoot.addEventListener?.('change', onChange);
  modalRoot.addEventListener?.('click', onClick);
  doc?.addEventListener?.('keydown', onKeydown);
  state.cleanup = () => {
    modalRoot.removeEventListener?.('input', onInput);
    modalRoot.removeEventListener?.('change', onChange);
    modalRoot.removeEventListener?.('click', onClick);
    doc?.removeEventListener?.('keydown', onKeydown);
  };
}

/**
 * Focus a specific ISO3 country inside the strategic drawer's strike/coup pickers (e.g. from map click).
 * @param {Element|object|null} modalRoot
 * @param {string} iso3
 */
export function selectStrategicTargetIso3(modalRoot, iso3) {
  if (!modalRoot || !iso3) return;
  const code = String(iso3).trim().toUpperCase();
  if (!code) return;
  const state = getOrCreateDrawerState(modalRoot);
  state.strikeTargetIso3 = code;
  state.coupTargetIso3 = code;
  state.strikeSearch = '';
  state.coupSearch = '';
  if (state.hostEl && state.vmRef.current?.strategicDrawer?.open) {
    rerenderDrawerInPlace(state);
  }
}

/**
 * Mount, update, or remove the Strategic Actions drawer inside `modalRoot`.
 * @param {Element|object|null} modalRoot
 * @param {object|null} vm
 * @param {object} [actions]
 */
export function syncStrategicDrawerOverlay(modalRoot, vm, actions = {}) {
  if (!modalRoot || typeof modalRoot !== 'object') return;
  const doc = modalRoot.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (!doc || typeof doc.createElement !== 'function') return;

  const isOpen = Boolean(vm?.screen === 'game' && vm?.strategicDrawer?.open && vm?.st);
  if (!isOpen) {
    teardownStrategicDrawerOverlay(modalRoot);
    return;
  }

  const state = getOrCreateDrawerState(modalRoot);
  const prevOpen = Boolean(state.vmRef.current?.strategicDrawer?.open);
  state.vmRef.current = vm;
  state.actionsRef.current = actions || {};
  if (!prevOpen) {
    state.feedback = null;
  }

  bindDrawerListeners(modalRoot, doc, state);

  let host = modalRoot.querySelector?.('[data-v39-host="strategic-drawer"]') || null;
  if (!host) {
    host = doc.createElement('div');
    host.setAttribute('data-v39-host', 'strategic-drawer');
    host.className = 'v39-overlay-host v39-overlay-host--strategic-drawer';
    modalRoot.appendChild(host);
  }
  state.hostEl = host;
  state.hostEl.innerHTML = buildStrategicDrawerHtml(vm, state);
}

/**
 * Remove the Strategic Actions drawer and detach document/root listeners cleanly.
 * @param {Element|object|null} modalRoot
 */
export function teardownStrategicDrawerOverlay(modalRoot) {
  if (!modalRoot || typeof modalRoot !== 'object') return;
  const state = DRAWER_STATES.get(modalRoot);
  if (!state) return;
  if (typeof state.cleanup === 'function') {
    state.cleanup();
    state.cleanup = null;
  }
  if (state.hostEl) {
    state.hostEl.remove?.();
    state.hostEl = null;
  }
  state.vmRef.current = null;
  state.feedback = null;
}
