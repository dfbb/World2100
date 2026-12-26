# World2100

A geopolitical century simulation (2000–2100) spanning 193 UN member states across multi-axis victory tracks, card-drafted policies, blocs, and satirical historical chronicles.

## Language

### Simulation Core

**World**:
The single authoritative geopolitical state across all 193 **Nation** records, active **Bloc** alliances, global **Singularity** holders, and worldwide rankings.
_Avoid_: GeoState, WorldCtx, GlobalStore

**Nation**:
One of the 193 UN member states tracked across the century, holding its own domestic metrics, fiscal ledger, policies, cards, and diplomatic standing.
_Avoid_: CountryState, GeoNation, St

**Bloc**:
A geopolitical alliance led by a core **Nation** with member and vassal rosters competing for global sphere-of-influence dominance.
_Avoid_: Alliance, Coalition, Faction

**Singularity**:
A unique century-defining breakthrough (`agi`, `superhuman`, `starArk`) that only one **Nation** in the **World** may claim first.
_Avoid_: WonderSlot, ExclusiveTech

**Session**:
A single 2000–2100 playthrough instance that owns the **World**, the player-controlled **Nation**, and the **Peer** takeover stack.
_Avoid_: GameController, RunState, SimLoop

**Peer**:
An AI-controlled **Nation** tracked alongside the player inside a **Session**, which the player may take over upon collapse or via chronicle branching.
_Avoid_: Rival, Bot, AIPlayer

**Year Turn**:
One complete annual step of a **Session**, advancing domestic and global simulation, surfacing any pending decision event, and finalizing post-choice rankings and highlights.
_Avoid_: Tick, Step, AnnualLoop

### Outcomes & Advisories

**Victory Axis**:
One of the six competitive win tracks evaluated against a **Nation** and the **World** (`science`, `domination`, `economic`, `diplomatic`, `utopia`, and **Bloc** leadership).
_Avoid_: WinCondition, ScoreTrack

**Epithet**:
One of the 29 satirical historical ending titles assigned to a **Nation** at the end of a **Session** based on its **Victory Axis** standing and historical deeds.
_Avoid_: EndingRule, LegacyEnding

**Cabinet Forecast**:
The deterministic single-year projection of a **Nation**'s metric deltas, fiscal balance, and tipping-point warnings produced by the simulation rules for advisory display.
_Avoid_: TrendEstimate, AdvisorMath

### Presentation

**Overlay**:
Any transient modal, drawer, or popover surface that captures focus and participates in **Session** auto-pause coordination.
_Avoid_: ModalState, Popup, DialogManager
