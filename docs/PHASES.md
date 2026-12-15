# Phases

| Phase | Scope | Status |
|---|---|---|
| 0 | Plan: information architecture, components, data schema, moon list, questions | done (2026-12-14) |
| 1 | Data pipeline, routing, i18n, theme, layout, home page with planet picker | done (approved 2026-12-15) |
| 2 | Moon profiles: hero image, key facts, Explorer/Scientist text, claims panel, size comparison against the Moon and a chosen country (Natural Earth, equal-area projection), weight calculator (mass vs weight in both modes), "Did you know?", interior schematic | done 2026-12-15: all 30 moons have content; last batch (Uranus, Neptune) awaiting tag review |
| 3 | 2D orbit view with play/pause and speed, true vs log scale, compare tool, filters | approved 2026-12-15 |
| 4 | Quiz with unlocking, badges, mission log | approved 2026-12-15 |
| 5 | Build your own moon (Kepler III, Roche limit, Hill radius, tidal locking), PNG moon card | approved 2026-12-15 |
| 6 | Teacher corner, About/methodology, performance + accessibility pass, final data review | done 2026-12-15, awaiting review |

## Decisions log
- 2026-12-14: Name changed from "Moonscope" to **Worlds Around Worlds / Κόσμοι γύρω από κόσμους**, because "MoonScope™" is a kids' telescope and an iOS app already uses the name.
  A quick web search found no conflict for the new name. This was not a trademark search.
- 2026-12-14: The app is a separate static site, linked from the portfolio.
- 2026-12-14: Moon counts use the JPL per-planet numbers, with a footnote on the NASA total.
- 2026-12-14: Janus, Puck and Sycorax were added (Puck and Sycorax flagged approximate, NASA Science source).
- 2026-12-14: The weight calculator explains mass vs weight in **both** modes.
- 2026-12-15: Phase 2 split into 2a (components + 5 pilot moons) and 2b (other 25 moons), so the owner can review the claim tags before content is scaled up.
