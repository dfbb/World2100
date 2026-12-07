/**
 * 4-Pillar Card Draft Modal & `p_bloc_founder` Bloc Charter Choice Dialog (sim-v3.9).
 * Pure HTML builders + delegated DOM overlay controller.
 * Strictly zero DOM side effects on module import and zero hardcoded UI copy.
 */

import {
  PILLARS,
  CARDS_BY_ID,
  LANE_IDS,
  LANE_SYNERGIES,
} from '../data/cards_112.js';
import { SIM_BALANCE } from '../data/sim_design.js';
import {
  canDraftPillar,
  computeRerollCost,
  deriveCardMods,
  getEraPillarCap,
} from '../engine/card_draft.js';
import {
  t,
  tCard,
  tLane,
  tBloc,
  getLang,
  getDir,
  biDiNum,
} from '../i18n/index.js';
import { renderSpriteHtml } from './atlas.js';
import { playV39EventSfx } from './sfx_bridge.js';

export const CARD_ART_VERSION = '20261206d';

const MAX_DECK_CARDS = PILLARS.length * SIM_BALANCE.draft.DRAFT_MAX_PICKS_PER_PILLAR;
const PITY_MAX = SIM_BALANCE.draft.DRAFT_PITY_STREAK;
const RARITY_UPKEEP = SIM_BALANCE.upkeep.RARITY_UPKEEP;

const PILLAR_ICON_MAP = Object.freeze({
  tech: { atlas: 'icons_tech_status', key: 'ai' },
  secret: { atlas: 'icons_actions', key: 'secret_gear' },
  domestic: { atlas: 'icons_actions', key: 'parliament' },
  diplomacy: { atlas: 'icons_actions', key: 'ally_bloc' },
});

const OVERLAY_STATES = new WeakMap();

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatNumCompact(val) {
  const n = Number(val ?? 0);
  if (!Number.isFinite(n)) return '0';
  const rounded = Number(n.toFixed(1));
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatUpkeep(rarity) {
  const raw = Number(RARITY_UPKEEP?.[rarity] ?? 0);
  if (!Number.isFinite(raw) || raw <= 0) return '0';
  return raw.toFixed(2).replace(/\.?0+$/, '');
}

function resolveCardArtSrc(card) {
  const base = card?.artPath || `assets/cards/${card?.id || ''}.webp`;
  return `${base}?v=${CARD_ART_VERSION}`;
}

function resolvePlayerBlocId(st, world) {
  const gs = world?.geoState;
  if (gs && st?.iso3) {
    const n = gs.nations?.find((item) => item?.iso3 === st.iso3);
    if (n && n.blocId !== undefined) return n.blocId;
  }
  return st?.blocId ?? world?.nations?.[st?.iso3]?.blocId ?? null;
}

function resolveCardReasonText(reason) {
  if (!reason) return '';
  const key = `draft.reason.${reason}`;
  const translated = t(key);
  return translated !== key ? translated : '';
}

function renderActiveSynergiesHtml(cardMods) {
  const laneCounts = cardMods?.laneCounts || {};
  const active = Array.isArray(cardMods?.activeLanes) ? cardMods.activeLanes : [];
  if (active.length === 0) {
    return `<span class="draft-syn-empty">${escapeHtml(t('draft.no_synergies'))}</span>`;
  }
  return active.map((laneId) => {
    const cnt = Number(laneCounts[laneId] || 0);
    const isTier3 = cnt >= 3;
    const laneCopy = tLane(laneId);
    const tierBadge = isTier3 ? t('draft.tier3_badge') : t('draft.tier2_badge');
    const cls = `draft-syn-pill ${isTier3 ? 'is-tier3' : 'is-tier2'}`;
    return (
      `<span class="${cls}" data-lane="${escapeHtml(laneId)}" title="${escapeHtml(laneCopy.desc)}">`
      + `${escapeHtml(laneCopy.name)} <bdi dir="ltr">${cnt}</bdi> · ${escapeHtml(tierBadge)}`
      + '</span>'
    );
  }).join('');
}

function renderCandidateCardHtml(cardId, idx, ctx) {
  const card = CARDS_BY_ID[cardId];
  if (!card) return '';
  const copy = tCard(cardId);
  const laneCopy = tLane(card.lane);
  const curLaneCount = Number(ctx.cardMods?.laneCounts?.[card.lane] || 0);
  const nextLaneCount = curLaneCount + 1;
  const laneProgressCls = nextLaneCount >= 3
    ? 'is-tier3'
    : (nextLaneCount >= 2 ? 'is-tier2' : '');
  const laneTierTag = nextLaneCount >= 3
    ? ` · ${escapeHtml(t('draft.tier3_badge'))}`
    : (nextLaneCount >= 2 ? ` · ${escapeHtml(t('draft.tier2_badge'))}` : '');
  const upkeepStr = formatUpkeep(card.rarity);
  const rarityCls = `draft-card--rarity-${escapeHtml(card.rarity || 'common')}`;

  const excludesList = Array.isArray(card.excludes) ? card.excludes.filter((id) => Boolean(CARDS_BY_ID[id])) : [];
  const excludesHtml = excludesList.length > 0
    ? excludesList.map((exId) => (
        `<div class="draft-card__exclude" data-excludes="${escapeHtml(exId)}">`
        + `⛔ ${escapeHtml(t('draft.excludes_warn', { card: tCard(exId).name }))}`
        + '</div>'
      )).join('')
    : '';

  const projectYears = Number(card.project_years || 0);
  const projectHtml = projectYears > 0
    ? `<span class="draft-badge draft-badge--project">${escapeHtml(t('hud.project_duration', { years: projectYears }))}</span>`
    : '';

  const isWonder = Boolean(card.wonder_id);
  const wonderBlocked = isWonder && ctx.wonderQuotaFull;
  const projectBlocked = projectYears > 0 && Boolean(ctx.st?.activeProject);
  const cardDisabled = !ctx.canDraft || wonderBlocked || projectBlocked;
  const blockReason = !ctx.canDraft
    ? ctx.reason
    : (projectBlocked ? 'project_already_active' : (wonderBlocked ? 'wonder_quota_reached' : null));
  const blockReasonText = blockReason ? resolveCardReasonText(blockReason) : '';

  const pickCls = `dq-btn ${cardDisabled ? 'dq-btn--ghost is-disabled' : 'dq-btn--gold'} draft-card__pick-btn`;
  const ariaDis = cardDisabled
    ? ` aria-disabled="true" data-block-reason="${escapeHtml(blockReason || 'card_not_eligible')}"`
    : '';

  return (
    `<article class="draft-card ${rarityCls}" data-draft-card-id="${escapeHtml(card.id)}" data-draft-slot="${idx}">`
    + '<div class="draft-card__art">'
    + `<img src="${escapeHtml(resolveCardArtSrc(card))}" width="1024" height="576" loading="lazy" decoding="async" alt="${escapeHtml(copy.name)}" />`
    + `<span class="draft-badge draft-badge--rarity is-${escapeHtml(card.rarity)}">${escapeHtml(t(`rarity.${card.rarity}`))}</span>`
    + `<span class="draft-badge draft-badge--axis">${escapeHtml(t(`axis.${card.axis}`))}</span>`
    + '</div>'
    + '<div class="draft-card__body">'
    + '<div class="draft-card__tags">'
    + `<span class="draft-badge draft-badge--role">${escapeHtml(t(`role.${card.role}`))}</span>`
    + `<span class="draft-badge draft-badge--lane ${laneProgressCls}">${escapeHtml(laneCopy.name)} <bdi dir="ltr">${curLaneCount}→${nextLaneCount}</bdi>${laneTierTag}</span>`
    + projectHtml
    + '</div>'
    + `<h3 class="draft-card__title">${escapeHtml(copy.name)}</h3>`
    + (copy.tagline ? `<p class="draft-card__tagline">“${escapeHtml(copy.tagline)}”</p>` : '')
    + '<div class="draft-card__effects">'
    + (copy.upside ? `<div class="draft-card__line draft-card__line--up"><span class="draft-sign" aria-hidden="true">+</span><span>${escapeHtml(copy.upside)}</span></div>` : '')
    + (copy.tradeoff ? `<div class="draft-card__line draft-card__line--down"><span class="draft-sign" aria-hidden="true">−</span><span>${escapeHtml(copy.tradeoff)}</span></div>` : '')
    + `<div class="draft-card__upkeep">${renderSpriteHtml('icons_metrics', 'treasury', 13)} ${escapeHtml(t('metric.treasury'))} <bdi dir="ltr">-$${escapeHtml(upkeepStr)}</bdi></div>`
    + '</div>'
    + (copy.synergy_hint ? `<div class="draft-card__synergy ${laneProgressCls}">◆ ${escapeHtml(copy.synergy_hint)}</div>` : '')
    + excludesHtml
    + '</div>'
    + '<div class="draft-card__foot">'
    + (blockReasonText ? `<div class="draft-card__block-reason">${escapeHtml(blockReasonText)}</div>` : '')
    + `<button type="button" class="${pickCls}" data-draft-pick="${escapeHtml(card.id)}"${ariaDis}>${escapeHtml(t('draft.pick'))}</button>`
    + '</div>'
    + '</article>'
  );
}

function renderOwnedDeckViewHtml(st, cardMods) {
  const ownedIds = Array.isArray(st?.ownedCards)
    ? st.ownedCards
    : (st?.ownedCards instanceof Set ? [...st.ownedCards] : []);
  const activeProj = st?.activeProject || null;

  let activeProjHtml = '';
  if (activeProj && activeProj.cardId) {
    const pCard = CARDS_BY_ID[activeProj.cardId];
    const pName = tCard(activeProj.cardId).name;
    const yearsLeft = Math.max(1, Math.round(Number(activeProj.yearsLeft ?? pCard?.project_years ?? 1)));
    const pct = Math.max(0, Math.min(100, Math.round(Number(activeProj.progress ?? 0))));
    activeProjHtml = (
      '<div class="draft-active-project" data-draft-active-project="1">'
      + `<div class="draft-active-project__head"><strong>⚒ ${escapeHtml(t('draft.active_project', { name: pName, years: yearsLeft }))}</strong><bdi dir="ltr">${pct}%</bdi></div>`
      + `<div class="dq-bar"><div class="dq-bar__fill" style="--bar-pct:${pct}%;"></div></div>`
      + '</div>'
    );
  }

  let groupsHtml = '';
  if (ownedIds.length === 0) {
    groupsHtml = `<div class="draft-deck-empty">${escapeHtml(t('draft.empty_deck'))}</div>`;
  } else {
    const byPillar = { tech: [], secret: [], domestic: [], diplomacy: [] };
    for (const cid of ownedIds) {
      const card = CARDS_BY_ID[cid];
      if (card && byPillar[card.pillar]) byPillar[card.pillar].push(card);
    }
    groupsHtml = PILLARS.map((pillar) => {
      const list = byPillar[pillar];
      if (list.length === 0) return '';
      const ic = PILLAR_ICON_MAP[pillar];
      const cardsHtml = list.map((card) => {
        const copy = tCard(card.id);
        const laneCopy = tLane(card.lane);
        return (
          `<div class="draft-deck-card draft-card--rarity-${escapeHtml(card.rarity)}" data-owned-card="${escapeHtml(card.id)}">`
          + `<img class="draft-deck-card__thumb" src="${escapeHtml(resolveCardArtSrc(card))}" width="1024" height="576" loading="lazy" decoding="async" alt="${escapeHtml(copy.name)}" />`
          + '<div class="draft-deck-card__meta">'
          + `<strong class="draft-deck-card__name">${escapeHtml(copy.name)}</strong>`
          + `<div class="draft-deck-card__sub"><span class="draft-badge draft-badge--rarity is-${escapeHtml(card.rarity)}">${escapeHtml(t(`rarity.${card.rarity}`))}</span><span>${escapeHtml(laneCopy.name)}</span></div>`
          + '</div>'
          + '</div>'
        );
      }).join('');
      return (
        `<section class="draft-deck-group" data-deck-pillar="${escapeHtml(pillar)}">`
        + `<h4 class="draft-deck-group__title">${renderSpriteHtml(ic.atlas, ic.key, 15)} ${escapeHtml(t(`pillar.${pillar}`))} <bdi dir="ltr">(${list.length})</bdi></h4>`
        + `<div class="draft-deck-grid">${cardsHtml}</div>`
        + '</section>'
      );
    }).filter(Boolean).join('');
  }

  const laneCounts = cardMods?.laneCounts || {};
  const lanesHtml = LANE_IDS.map((laneId) => {
    const cnt = Number(laneCounts[laneId] || 0);
    const spec = LANE_SYNERGIES[laneId];
    const laneCopy = tLane(laneId);
    const tierCls = cnt >= 3 ? 'is-tier3' : (cnt >= 2 ? 'is-tier2' : (cnt === 1 ? 'is-tier1' : 'is-tier0'));
    const tierLabel = cnt >= 3
      ? t('draft.tier3_badge')
      : (cnt >= 2 ? t('draft.tier2_badge') : '');
    return (
      `<div class="draft-lane-tile ${tierCls}" data-lane-tile="${escapeHtml(laneId)}" title="${escapeHtml(laneCopy.desc)}">`
      + `<div class="draft-lane-tile__head"><span class="draft-lane-tile__name">${escapeHtml(laneCopy.name)}</span><bdi dir="ltr" class="draft-lane-tile__cnt">${cnt}</bdi></div>`
      + (tierLabel ? `<span class="draft-lane-tile__tier">${escapeHtml(tierLabel)}</span>` : '')
      + (spec?.axis_hint ? `<span class="draft-lane-tile__axis">${escapeHtml(t(`axis.${spec.axis_hint}`))}</span>` : '')
      + '</div>'
    );
  }).join('');

  return (
    '<div class="draft-deck-view" data-draft-view="deck">'
    + activeProjHtml
    + `<div class="draft-deck-groups">${groupsHtml}</div>`
    + '<section class="draft-lanes-section">'
    + `<h4 class="draft-lanes-section__title">◆ ${escapeHtml(t('draft.lanes_overview'))} <bdi dir="ltr">(${LANE_IDS.length})</bdi></h4>`
    + `<div class="draft-lanes-grid">${lanesHtml}</div>`
    + '</section>'
    + '</div>'
  );
}

/**
 * Pure HTML builder for the 4-Pillar Card Draft modal.
 * Safe to invoke in Node without DOM globals.
 * @param {object} vm
 * @param {{ viewMode?: 'draft'|'deck', feedbackText?: string }} [uiOpts]
 * @returns {string}
 */
export function buildCardDraftModalHtml(vm, uiOpts = {}) {
  const modal = vm?.draftModal;
  const st = vm?.st;
  if (!modal?.open || !st) return '';

  const lang = getLang();
  const dir = getDir(lang);
  const year = Number(st.year ?? 2000);
  const activePillar = PILLARS.includes(modal.pillar) ? modal.pillar : 'tech';
  const viewMode = uiOpts.viewMode === 'deck' ? 'deck' : 'draft';
  const cardMods = deriveCardMods(st.ownedCards || []);
  const blocId = resolvePlayerBlocId(st, vm?.world);
  const eraCap = getEraPillarCap(year);
  const ownedCount = Array.isArray(st.ownedCards)
    ? st.ownedCards.length
    : (st.ownedCards instanceof Set ? st.ownedCards.size : 0);

  const checks = {};
  for (const p of PILLARS) {
    checks[p] = canDraftPillar(st, p, cardMods, {
      blocId,
      lockSecretDuringProject: false,
    });
  }
  const activeCheck = checks[activePillar];
  const cost = modal.cost || activeCheck.cost || { treasury: 0, pc: 0, tier: 1 };
  const canDraft = modal.canDraft !== undefined ? Boolean(modal.canDraft && activeCheck.ok) : activeCheck.ok;
  const reason = canDraft ? null : (activeCheck.reason || modal.reason || null);

  const wondersCount = st.wonders instanceof Set
    ? st.wonders.size
    : (Array.isArray(st.wonders) ? st.wonders.length : Object.keys(st.wonders || {}).filter((k) => st.wonders[k]).length);
  const totalWonders = wondersCount + (st.activeProject ? 1 : 0);
  const wonderQuotaFull = totalWonders >= SIM_BALANCE.upkeep.WONDER_MAX_QUOTA;

  const tabsHtml = PILLARS.map((p) => {
    const chk = checks[p];
    const isActive = viewMode === 'draft' && activePillar === p;
    const ic = PILLAR_ICON_MAP[p];
    const label = t('draft.tab_count', {
      label: t(`pillar.${p}`),
      picked: chk.picked,
      cap: chk.cap ?? eraCap,
    });
    const cls = `dq-btn draft-tab-btn${isActive ? ' dq-btn--primary is-active' : ' dq-btn--ghost'}${chk.ok ? ' is-ready' : ''}`;
    return (
      `<button type="button" class="${cls}" role="tab" aria-selected="${isActive ? 'true' : 'false'}" data-draft-pillar="${escapeHtml(p)}">`
      + `${renderSpriteHtml(ic.atlas, ic.key, 15)}`
      + `<span>${biDiNum(label)}</span>`
      + (chk.ok ? '<span class="draft-tab__dot" aria-hidden="true"></span>' : '')
      + '</button>'
    );
  }).join('');

  const deckActive = viewMode === 'deck';
  const deckTabBtn = (
    `<button type="button" class="dq-btn draft-deck-btn${deckActive ? ' dq-btn--primary is-active' : ' dq-btn--ghost'}" role="tab" aria-selected="${deckActive ? 'true' : 'false'}" data-draft-action="toggle-deck">`
    + `📚 <span>${biDiNum(t('draft.deck_tab', { owned: ownedCount, max: MAX_DECK_CARDS }))}</span>`
    + '</button>'
  );

  const cdText = activeCheck.cdRemaining > 0
    ? t('draft.cooldown', { years: activeCheck.cdRemaining })
    : t('draft.ready');
  const pityCur = Math.min(PITY_MAX, Math.max(0, Math.floor(Number(st.pityStreak ?? 0))));
  const formatBiDiTokens = (text) => escapeHtml(text).replace(
    /(\$[\d.,]+|\d[\d.,]*\s*(?:\$|PC)|\d+\s*\/\s*\d+)/g,
    '<bdi dir="ltr">$1</bdi>',
  );
  const metaHtml = (
    '<div class="draft-meta-bar">'
    + `<span class="pill-badge draft-meta-pill">${formatBiDiTokens(t('draft.cost', { cost: formatNumCompact(cost.treasury), pc: cost.pc }))}</span>`
    + `<span class="pill-badge draft-meta-pill${activeCheck.cdRemaining > 0 ? ' pill-badge--warn' : ' is-ready'}">${escapeHtml(cdText)}</span>`
    + `<span class="pill-badge draft-meta-pill">${formatBiDiTokens(t('draft.pity', { cur: pityCur, max: PITY_MAX }))}</span>`
    + `<div class="draft-syn-bar"><span class="draft-syn-label">${escapeHtml(t('draft.active_synergies'))}:</span>${renderActiveSynergiesHtml(cardMods)}</div>`
    + '</div>'
  );

  const pending = modal.pending || null;
  const optionIds = Array.isArray(pending?.optionIds) ? pending.optionIds.filter((id) => Boolean(CARDS_BY_ID[id])) : [];
  const rerollsUsed = Number(pending?.rerollsUsed ?? 0);
  const rerollCost = computeRerollCost(rerollsUsed);
  const alreadyDrafted = Number(st.lastDraftYear ?? 0) >= year;
  const canReroll = Boolean(
    pending
    && optionIds.length > 0
    && !alreadyDrafted
    && Number(st.pc ?? 0) >= rerollCost.pc
    && Number(st.treasury ?? 0) >= rerollCost.treasury,
  );
  const rerollReason = alreadyDrafted
    ? 'already_drafted_this_year'
    : (!pending || optionIds.length === 0
      ? 'no_pending_draft'
      : (Number(st.pc ?? 0) < rerollCost.pc
        ? 'insufficient_pc'
        : (Number(st.treasury ?? 0) < rerollCost.treasury ? 'insufficient_treasury' : '')));

  let bodyHtml = '';
  if (viewMode === 'deck') {
    bodyHtml = renderOwnedDeckViewHtml(st, cardMods);
  } else if (optionIds.length > 0) {
    const cardsHtml = optionIds.map((cid, idx) => renderCandidateCardHtml(cid, idx, {
      st,
      cardMods,
      canDraft,
      reason,
      wonderQuotaFull,
    })).join('');
    const reasonBanner = !canDraft && reason
      ? `<div class="draft-status-banner is-warn" role="status">${escapeHtml(resolveCardReasonText(reason))}</div>`
      : '';
    bodyHtml = `${reasonBanner}<div class="draft-cards-grid" data-draft-view="draft" data-active-pillar="${escapeHtml(activePillar)}">${cardsHtml}</div>`;
  } else {
    const emptyReason = reason || 'no_eligible_cards';
    bodyHtml = (
      `<div class="draft-empty-state" data-draft-view="draft" data-active-pillar="${escapeHtml(activePillar)}">`
      + `<p>${escapeHtml(resolveCardReasonText(emptyReason))}</p>`
      + '</div>'
    );
  }

  const feedbackHtml = uiOpts.feedbackText
    ? `<div class="draft-feedback-banner" role="alert">${escapeHtml(uiOpts.feedbackText)}</div>`
    : '';

  const rerollCls = `dq-btn ${canReroll ? 'dq-btn--ghost' : 'dq-btn--ghost is-disabled'} draft-reroll-btn`;
  const footerHtml = viewMode === 'draft'
    ? (
        '<footer class="draft-modal__footer">'
        + `<button type="button" class="${rerollCls}" data-draft-action="reroll"${canReroll ? '' : ` aria-disabled="true" data-block-reason="${escapeHtml(rerollReason)}"`}>↻ ${formatBiDiTokens(t('draft.reroll', { pc: rerollCost.pc, cost: formatNumCompact(rerollCost.treasury) }))}</button>`
        + `<p class="draft-discard-note">${escapeHtml(t('draft.discard_notice'))}</p>`
        + `<button type="button" class="dq-btn dq-btn--ghost draft-skip-btn" data-draft-action="close">${escapeHtml(t('draft.skip'))}</button>`
        + '</footer>'
      )
    : (
        '<footer class="draft-modal__footer">'
        + `<button type="button" class="dq-btn dq-btn--ghost" data-draft-pillar="${escapeHtml(activePillar)}">← ${escapeHtml(t(`pillar.${activePillar}`))}</button>`
        + `<button type="button" class="dq-btn dq-btn--ghost draft-skip-btn" data-draft-action="close">${escapeHtml(t('draft.close'))}</button>`
        + '</footer>'
      );

  const closeLabel = escapeHtml(t('draft.close'));
  return (
    `<div class="v39-overlay draft-modal-backdrop" data-overlay="card-draft" dir="${escapeHtml(dir)}" role="presentation">`
    + `<div class="draft-modal dq-parchment" role="dialog" aria-modal="true" aria-labelledby="draft-modal-heading" data-draft-modal="1">`
    + '<header class="draft-modal__header">'
    + '<div class="draft-modal__title-wrap">'
    + `<h2 id="draft-modal-heading" class="draft-modal__title">★ ${escapeHtml(t('draft.title'))}</h2>`
    + `<p class="draft-modal__subtitle">${escapeHtml(t('draft.subtitle'))}</p>`
    + '</div>'
    + '<div class="draft-modal__res-pills">'
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'treasury', 14)} <bdi dir="ltr">$${Math.round(Number(st.treasury ?? 0))}</bdi></span>`
    + `<span class="pill-badge">${renderSpriteHtml('icons_metrics', 'pc', 14)} <bdi dir="ltr">${Math.round(Number(st.pc ?? 0))} PC</bdi></span>`
    + `<button type="button" class="dq-btn dq-btn--ghost v39-close-btn" data-draft-action="close" aria-label="${closeLabel}" title="${closeLabel}">×</button>`
    + '</div>'
    + '</header>'
    + `<nav class="draft-tabs-row" role="tablist" aria-label="${escapeHtml(t('draft.title'))}"><div class="draft-tabs-pillars">${tabsHtml}</div>${deckTabBtn}</nav>`
    + (viewMode === 'draft' ? metaHtml : '')
    + feedbackHtml
    + `<div class="draft-modal__body dq-scroll">${bodyHtml}</div>`
    + footerHtml
    + '</div>'
    + '</div>'
  );
}

/**
 * Pure HTML builder for the mandatory `p_bloc_founder` 2-choice dialog when drafting inside a top-2 bloc.
 * @param {object} vm
 * @returns {string}
 */
export function buildBlocFounderModalHtml(vm) {
  const pending = vm?.pendingBlocFounder;
  if (!pending) return '';
  const lang = getLang();
  const dir = getDir(lang);
  const blocId = pending.blocId || vm?.st?.blocId || '';
  const blocObj = blocId ? vm?.world?.geoState?.blocs?.[blocId] : null;
  const blocLabel = blocId ? tBloc(blocObj || blocId).name : '';
  const cardName = pending.cardId ? tCard(pending.cardId).name : '';

  return (
    `<div class="v39-overlay founder-modal-backdrop" data-overlay="bloc-founder" dir="${escapeHtml(dir)}" role="presentation">`
    + '<div class="founder-modal dq-parchment" role="dialog" aria-modal="true" aria-labelledby="founder-modal-heading" data-bloc-founder-modal="1">'
    + '<header class="founder-modal__header">'
    + (cardName ? `<span class="pill-badge">${escapeHtml(cardName)}</span>` : '')
    + (blocLabel ? `<span class="pill-badge">${escapeHtml(blocLabel)}${pending.blocRank ? ` <bdi dir="ltr">#${pending.blocRank}</bdi>` : ''}</span>` : '')
    + `<h2 id="founder-modal-heading" class="founder-modal__title">🏛️ ${escapeHtml(t('draft.founder.title'))}</h2>`
    + `<p class="founder-modal__desc">${escapeHtml(t('draft.founder.desc'))}</p>`
    + '</header>'
    + '<div class="founder-modal__actions">'
    + `<button type="button" class="dq-btn dq-btn--gold founder-choice-btn" data-founder-choice="found">🚩 ${escapeHtml(t('draft.founder.found_btn'))}</button>`
    + `<button type="button" class="dq-btn dq-btn--primary founder-choice-btn" data-founder-choice="stay">🤝 ${escapeHtml(t('draft.founder.stay_btn'))}</button>`
    + '</div>'
    + '</div>'
    + '</div>'
  );
}

function getOrCreateOverlayState(modalRoot) {
  let state = OVERLAY_STATES.get(modalRoot);
  if (!state) {
    state = {
      viewMode: 'draft',
      feedbackText: '',
      hostEl: null,
      founderEl: null,
      vmRef: { current: null },
      actionsRef: { current: {} },
      cleanup: null,
    };
    OVERLAY_STATES.set(modalRoot, state);
  }
  return state;
}

function ensureOverlayHost(modalRoot, doc, attrName) {
  let el = modalRoot.querySelector?.(`[data-v39-host="${attrName}"]`) || null;
  if (!el) {
    el = doc.createElement('div');
    el.setAttribute('data-v39-host', attrName);
    el.className = `v39-overlay-host v39-overlay-host--${attrName}`;
    modalRoot.appendChild(el);
  }
  return el;
}

function bindOverlayListeners(modalRoot, doc, state) {
  if (typeof state.cleanup === 'function') return;

  const onClick = (evt) => {
    const target = evt?.target;
    if (!target) return;
    const vm = state.vmRef.current;
    const actions = state.actionsRef.current || {};

    // Mandatory p_bloc_founder dialog buttons
    const founderBtn = target.closest?.('[data-founder-choice]');
    if (founderBtn) {
      const choice = founderBtn.getAttribute?.('data-founder-choice');
      if (choice === 'found' || choice === 'stay') {
        const res = actions.onResolveBlocFounderChoice?.(choice);
        if (res?.ok && choice === 'found') {
          playV39EventSfx('bloc_founded');
        }
      }
      return;
    }

    const host = state.hostEl;
    if (!host || !vm?.draftModal?.open) return;

    // Backdrop click closes draft modal cleanly (preserving pendingDraft lock)
    if (target.getAttribute?.('data-overlay') === 'card-draft') {
      state.feedbackText = '';
      actions.onCloseDraftModal?.();
      return;
    }

    const actBtn = target.closest?.('[data-draft-action]');
    if (actBtn) {
      const act = actBtn.getAttribute?.('data-draft-action');
      if (act === 'close') {
        state.feedbackText = '';
        actions.onCloseDraftModal?.();
        return;
      }
      if (act === 'toggle-deck') {
        actions.onUiClick?.();
        state.viewMode = state.viewMode === 'deck' ? 'draft' : 'deck';
        state.feedbackText = '';
        host.innerHTML = buildCardDraftModalHtml(vm, state);
        return;
      }
      if (act === 'reroll') {
        const isDisabled = actBtn.getAttribute?.('aria-disabled') === 'true';
        if (isDisabled) {
          const reason = actBtn.getAttribute?.('data-block-reason') || '';
          state.feedbackText = resolveCardReasonText(reason);
          host.innerHTML = buildCardDraftModalHtml(vm, state);
          return;
        }
        const res = actions.onRerollDraft?.(vm.draftModal.pillar);
        if (res && res.ok === false) {
          state.feedbackText = resolveCardReasonText(res.reason);
          host.innerHTML = buildCardDraftModalHtml(vm, state);
        } else {
          state.feedbackText = '';
        }
        return;
      }
    }

    const pillarBtn = target.closest?.('[data-draft-pillar]');
    if (pillarBtn) {
      const pillar = pillarBtn.getAttribute?.('data-draft-pillar');
      if (PILLARS.includes(pillar)) {
        state.viewMode = 'draft';
        state.feedbackText = '';
        if (vm.draftModal.pillar === pillar) {
          actions.onUiClick?.();
          host.innerHTML = buildCardDraftModalHtml(vm, state);
        } else {
          actions.onOpenDraftModal?.(pillar);
        }
      }
      return;
    }

    const pickBtn = target.closest?.('[data-draft-pick]');
    if (pickBtn) {
      const cardId = pickBtn.getAttribute?.('data-draft-pick');
      if (!cardId) return;
      const isDisabled = pickBtn.getAttribute?.('aria-disabled') === 'true';
      if (isDisabled) {
        const reason = pickBtn.getAttribute?.('data-block-reason') || '';
        state.feedbackText = resolveCardReasonText(reason);
        host.innerHTML = buildCardDraftModalHtml(vm, state);
        return;
      }
      const res = actions.onPickDraftCard?.(cardId);
      if (res && res.ok === false) {
        state.feedbackText = resolveCardReasonText(res.reason);
        host.innerHTML = buildCardDraftModalHtml(vm, state);
      } else {
        state.feedbackText = '';
        state.viewMode = 'draft';
      }
    }
  };

  const onKeydown = (evt) => {
    if (evt?.key !== 'Escape') return;
    const vm = state.vmRef.current;
    // Do not dismiss mandatory p_bloc_founder choice on Escape
    if (vm?.pendingBlocFounder) return;
    if (vm?.draftModal?.open) {
      evt.stopPropagation?.();
      state.feedbackText = '';
      state.actionsRef.current?.onCloseDraftModal?.();
    }
  };

  modalRoot.addEventListener?.('click', onClick);
  doc?.addEventListener?.('keydown', onKeydown);
  state.cleanup = () => {
    modalRoot.removeEventListener?.('click', onClick);
    doc?.removeEventListener?.('keydown', onKeydown);
  };
}

/**
 * Mount, update, or remove the 4-pillar draft modal and `p_bloc_founder` dialog inside `modalRoot`.
 * @param {Element|object|null} modalRoot
 * @param {object|null} vm
 * @param {object} [actions]
 */
export function syncCardDraftOverlay(modalRoot, vm, actions = {}) {
  if (!modalRoot || typeof modalRoot !== 'object') return;
  const doc = modalRoot.ownerDocument || (typeof document !== 'undefined' ? document : null);
  if (!doc || typeof doc.createElement !== 'function') return;

  const hasDraft = Boolean(vm?.screen === 'game' && vm?.draftModal?.open && vm?.st);
  const hasFounder = Boolean(vm?.screen === 'game' && vm?.pendingBlocFounder && vm?.st);

  if (!hasDraft && !hasFounder) {
    teardownCardDraftOverlay(modalRoot);
    return;
  }

  const state = getOrCreateOverlayState(modalRoot);
  const prevOpen = Boolean(state.vmRef.current?.draftModal?.open);
  state.vmRef.current = vm;
  state.actionsRef.current = actions || {};
  if (hasDraft && !prevOpen) {
    state.viewMode = 'draft';
    state.feedbackText = '';
  }

  bindOverlayListeners(modalRoot, doc, state);

  if (hasDraft) {
    state.hostEl = ensureOverlayHost(modalRoot, doc, 'card-draft');
    state.hostEl.innerHTML = buildCardDraftModalHtml(vm, state);
  } else if (state.hostEl) {
    state.hostEl.remove?.();
    state.hostEl = null;
  }

  if (hasFounder) {
    state.founderEl = ensureOverlayHost(modalRoot, doc, 'bloc-founder');
    state.founderEl.innerHTML = buildBlocFounderModalHtml(vm);
  } else if (state.founderEl) {
    state.founderEl.remove?.();
    state.founderEl = null;
  }
}

/**
 * Remove draft/founder overlays and detach document/root listeners cleanly.
 * @param {Element|object|null} modalRoot
 */
export function teardownCardDraftOverlay(modalRoot) {
  if (!modalRoot || typeof modalRoot !== 'object') return;
  const state = OVERLAY_STATES.get(modalRoot);
  if (!state) return;
  if (typeof state.cleanup === 'function') {
    state.cleanup();
    state.cleanup = null;
  }
  if (state.hostEl) {
    state.hostEl.remove?.();
    state.hostEl = null;
  }
  if (state.founderEl) {
    state.founderEl.remove?.();
    state.founderEl = null;
  }
  state.vmRef.current = null;
  state.feedbackText = '';
  state.viewMode = 'draft';
}
