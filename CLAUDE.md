# Worlds Around Worlds (Κόσμοι γύρω από κόσμους): project notes for Claude

An interactive, bilingual (Greek/English) web app about the moons of the Solar System, for students
aged 10–14 (teachers are a secondary audience). It is the first app in a series of astronomy learning apps
for the owner's portfolio. The owner is a primary teacher and astronomy curriculum developer.
The app is a separate static site; the portfolio links to it.

## 📌 Open reminders (raise these with the owner at a suitable moment)
- **Re-check the moon counts.** The owner wants to look at them again later. As of 2026-12-14, JPL's discovery table
  (IAU-recognized satellites) gives Mars 2, Jupiter 115, Saturn 293, Uranus 29, Neptune 16, for a total of 460 with Pluto.
  NASA Science "Moons: Facts" says 461 "as of October 2026" and gives no per-planet split. JPL's page still
  says "last updated 2023-May-23" but cites MPECs from 2026. We show the JPL per-planet counts.
  To refresh: `npm run data:fetch && npm run data:build`.
- **Greek review.** The owner checks all Greek text by hand: moon and planet names in `src/i18n/el.json`
  (e.g. Ουμβριήλ, Όμπερον, Πακ, Συκόραξ), terminology, and tone. Don't treat Greek text as final until they confirm it.
  This includes the case forms `moonsOf` (genitive, with article, e.g. «του Τιτάνα», «της Ιούς») and `moonsOn`
  («στον Τιτάνα»), plus `planetsOf` and `planetsTo`.
- **Claim tags (observed / inferred / hypothesis).** The owner hasn't researched these yet. Every claim and interior
  in `src/content/moons/*.json` has `"review": "proposed"` until the owner approves it; set it to `"approved"` only on their word.
  In dev mode the UI shows a "draft" badge for proposed items.
  2026-12-15: the owner approved the claims and interiors for the Moon, Phobos, Europa and Titan, on two conditions: each source is legitimate (all are NASA Science pages)
  and the text is reworded scientifically without changing the content. Enceladus approved too (2026-12-15). For Phase 2b, the owner expects the same standard:
  NASA Science, JPL or ESA sources, and precise wording. Keep observed facts separate from inferences inside one claim; e.g. Europa's surface age was split into its own inferred claim.
- **Re-check later: Io's magnetic field.** NASA's Io facts page says Io has its own magnetic field; NASA's Ganymede pages say
  Ganymede is the only moon known to have one. Shown as a hypothesis with `"recheck": true` in `src/content/moons/io.json`.
  Any claim with `recheck: true` is on this list.
- **Approval rule (owner, 2026-12-15):** a claim may be set to `approved` only if it comes from a legitimate source AND a second,
  independent source confirms it (put that URL in `extraSources`). Uranus/Neptune batch: 37 of 38 passed after a deeper search (JPL captions, NSSDC, Planetary Society,
  peer-reviewed papers/arXiv, Open University). Only `larissa-future` stays `proposed` (recheck): no source names Larissa's fate directly.
  2026-12-15: all earlier single-source approvals (75 claims, 4 interiors) now have a second source; ~30 were reworded to match both sources.
  Britannica, PMC, ADS, Nature and Elsevier pages block the fetch tool; arXiv and NTRS work.
- **Greek not yet reviewed** (as of 2026-12-15): the owner has not checked any Greek text yet. Contested examples: oceans on Callisto, Dione and Mimas,
  and on Triton, Ariel and Miranda. The Mercury/Venus "why no moons" lines are tagged `hypothesis` for now.
- **Usage.** Ask the owner before continuing once weekly usage reaches 50%.

## How we work
- Work in phases (see `docs/PHASES.md`). After each phase: stop, report what was built and how to run it, and wait for OK.
- Check every page at a phone-sized viewport before reporting.
- If a scientific fact is uncertain or contested, ask the owner instead of guessing.
- Commit after each finished step. Push only when asked.

## Tech
Vite + React + TypeScript + Tailwind v4. Static, no backend, no accounts, **no tracking and no third-party requests**
(the users are minors). Fonts are self-hosted with @fontsource. HashRouter, so the site runs on any static host.
`vite.config.ts` uses `base: './'`.
- `src/lib/storage.ts`: the ONLY place that touches localStorage. Every access is wrapped in try/catch. Keys are prefixed `waw:`.
- `src/i18n/`: `el.json` and `en.json` hold ALL UI text and content text. Never hard-code text in components.
  - `t(key, {count})` picks `key_one` / `key_other`.
  - `tl(key)` picks `key.explorer` / `key.scientist`.
- `src/components/data/FactValue.tsx` displays every number. It shows "Data unavailable" for `null`, the ± uncertainty in Scientist mode,
  and "≈" for approximate values. Explorer mode uses friendly rounding; Scientist mode uses precision from σ.
- `src/components/data/ClaimTag.tsx` shows the observed/inferred/hypothesis tag. The word is always shown, never colour alone.
- 2D graphics only for now. Keep the orbit and scene rendering behind a component boundary so a Three.js view can be added later.
- Accessibility: keyboard navigation, alt text on every image, contrast, and `prefers-reduced-motion` (a global rule in `index.css`).

## Content (Phase 2)
- `src/content/moons/<id>.json` (one file per moon, both languages side by side) holds:
  - summary (Explorer/Scientist), missions, claims, "Did you know?" and the interior schematic;
  - every item's source URL (NASA Science / NASA Photojournal / ESA pages that were actually fetched).
  - Types: `src/content/types.ts`. Run `npm run content:check`; it also runs on every build.
  - Don't put numbers in content text unless the source page states them; app numbers come from `src/data`.
- `src/content/images.json` records, for each image:
  - its PIA ID, mission, credit (exactly as on the page) and colour type (`true | approxTrue | enhanced | false`, as the page describes it);
  - a plain-language colour note and alt text in both languages.

  `npm run images:build` downloads each image and saves a 900 px JPEG to `public/images/moons/`.
  Look at each image before writing its alt text.
- Interior schematics are drawn only where there is scientific data on the layers (owner, 2026-12-15),, and they are always labelled "schematic, not to scale".
  When there is no evidence, set `interior: null` (e.g. Phobos).
- Size comparison:
  - `npm run geo:build` builds `public/geo/` from Natural Earth 1:50m (in `data-raw/naturalearth/`).
    Countries are keyed by ADM0_A3. Each country's area is computed on the sphere using JPL's Earth mean radius. Greece comes out at 130,165 km²; the official area is about 132,000 km².
  - The map uses an azimuthal equal-area projection centred on the country.
  - The default country is the saved choice, else the region in the browser language, else Greece. Never use geolocation.
- The weight calculator uses g = GM/R² from the data and standard gravity 9.80665 m/s² (NIST, `src/data/constants.json`).
  It explains mass vs weight in both reading levels.
- Greek grammar: never interpolate a nominative name into a Greek sentence that needs another case. Use `moonsOf.<id>`, `moonsOn.<id>`, `planetsOf` or `planetsTo`.
  Use `capitalize()` when a sentence starts with an interpolated name.

## Data rules (most important)
1. **Never invent numbers.** All values come from fetched sources: JPL SSD tables, NASA Science, ESA.
   Unknown → `null` → "Data unavailable". Never show 0 for an unknown value.
   (Example: JPL lists Nereid's GM as `0.00000 ± 0.00000`, which means not determined. The pipeline stores `null`.)
2. Pipeline:
   - `npm run data:fetch` downloads the raw pages into `data-raw/` and records the retrieval date and sha256 in `data-raw/manifest.json`.
   - `npm run data:build` parses `data-raw/` and writes `src/data/moons.json`, `planets.json` and `sources.json`. Never edit those three by hand.
   - Each `Quantity` stores `value`, `unit`, `sigma` (1σ if the source gives it), `source {id,url,retrieved}`, and the source's own `ref` code.
     It may also carry `derived` (computed by us, e.g. surface gravity = GM/R²), `approximate` and `note`.
   - Config lives in `scripts/config/`:
     - `moons.config.json`: the moon list.
     - `sources.json`: the source registry.
     - `manual-values.json`: hand-entered values, each with a source and a quote of what the page says. Keep this list minimal.
3. Every content claim is tagged `observed` / `inferred` / `hypothesis`. Never say life has been found.
4. Images (from Phase 2): real NASA Photojournal / NASA Image and Video Library / ESA images, stored in `public/images`.
   Record the PIA/ID, mission, credit, and whether the image is true colour or enhanced/false colour. Follow NASA media guidelines and never imply endorsement.

### Moon selection (decided 2026-12-14)
- **Major:** every moon with a JPL mean radius of ≥ ~100 km, plus Phobos and Deimos.
- **Notable:** Amalthea, Himalia, Janus (all from JPL), and Puck and Sycorax. Puck and Sycorax are NOT in the JPL physical table.
  Their radius ≈ 75 km is half of NASA Science's "about 150 km" diameter. It is approximate and has no σ.
  Sycorax's size assumes albedo 0.04. Both are flagged `approximate` in the data.
- Larissa (96 ± 7 km) is included as major/borderline. Proteus and Larissa densities are very poorly constrained: σ ≈ value or larger.
- To add a moon: add it to `scripts/config/moons.config.json`, add its names in both i18n files, then run `npm run data:build`.

### Known data quirks
- Puck has two rows in the JPL mean-elements table (URA182 epoch 2000, and URA184 epoch 2025). We pin URA182 to match the other Uranian moons.
- Janus's discovery year is "1966, 1980" (first sighting, then confirmation). The data stores `year` as the first year and `yearText` as the full string.
- Planet GM is taken from JPL's satellite page (planet GM table). It is available only for planets with moons; Mercury and Venus GM are `null`.
- Mercury and Venus moon count = 0: JPL's IAU table lists no satellites for them. Earth = 1 (the JPL physical table).

## Quiz (Phase 4)
- Questions are generated in `src/lib/quiz.ts`, never hand-written: numbers come from `src/data` (JPL),
  "evidence" questions use only claims with `review: "approved"`. New data or approved claims add questions automatically.
- Unlocking and badges are computed from `visited` + `quiz` in localStorage (`src/lib/progress.ts`); badges are not stored.
- Greek quiz prompts avoid putting moon names in oblique cases (no «του Τιτάνα» templates): use "Δορυφόρος {moon}: …" forms.

## Moon builder (Phase 5)
- `src/lib/moonBuilder.ts`. Inputs only from data: planet GM, radius, orbital period (JPL); composition densities are
  real moons' JPL densities (rocky = Io, mixed = Ganymede, icy = Tethys); G from NIST CODATA 2022 (`constants.G`).
- Hill radius uses r_H = (GM_p T_p^2 / 12 pi^2)^(1/3) so no Sun mass is needed. Roche: rigid 2^(1/3) and fluid 2.44 coefficients.
- Tidal locking is qualitative: compared with the farthest known locked regular moon of that planet (list in the file).
- Created moons are saved in localStorage under `created` (max 20); "Clear my progress" removes them.

## Redesign round (owner feedback 2026-12-17) — status tracker
Owner chose: priorities now, the rest after the weekly reset (22 Dec).
STATUS 2026-12-17: the whole NOW list is done except the repo rename (owner's step on GitHub).
Notes: planet images = NASA PIA15163, PIA23791 (left panel, false colour), AS17-148-22727, PIA00407, PIA02873,
PIA05380, PIA18182, PIA01492 (credits in src/content/planetImages.json). Quiz evidence prompts live in
src/content/evidenceQuestions.json — every NEW approved claim needs a neutral question there, or it is left out of quizzes.
Weekly GitHub Action .github/workflows/data-check.yml refreshes JPL/NASA tables (only tables, not claim texts).
NOW (priority round):
- Rename GitHub repo to worlds-around-worlds (owner renames on GitHub; then `git remote set-url`).
- Less "AI-looking", more professional: no emoji in UI (use SVG icons), editorial typography, calm spacing.
- Colour palette: one for home, one per planet (Mercury slate grey, Venus cream/gold, Earth blue/green, Mars rust red,
  Jupiter cream/beige/rust bands, Saturn pale gold, Uranus pale cyan, Neptune deep blue; source: Sky at Night Magazine page
  the owner gave: https://www.skyatnightmagazine.com/space-science/colours-solar-system-planets).
- Home: subtle space background (stars, faint galaxy/nebula texture); real NASA planet images as icons; remove the
  "hypothesis" tag from Mercury/Venus cards, give them a slightly different card colour, and make them open a planet page.
- Dates: "data checked on" must reflect a real check — weekly GitHub Action runs data:fetch/build, commits if JPL changed.
- Planet page: centred, full width, each category visually distinct (not cluttered); show each moon's orbital period.
- Orbit view: planet drawn in its colour with its name; scale buttons: fit all / true distances / true sizes / true distances and sizes.
- Moon page: keep the flow, but separate sections visually (cards/colour), centred; image zoom (lightbox).
- New Glossary page (diameter, mean radius, density, surface gravity, orbital period, distance from planet, plus every
  concept used in moon texts: tidal locking, retrograde, albedo, regolith, exosphere, cryovolcanism, tidal heating, …),
  linked from fact labels.
- Quiz: at least 10 questions per quiz; evidence questions must not give the answer away (no "hypothesis/may/probably"
  in the stem) — use neutral, hand-written stems.
LATER (after 22 Dec):
- Accurate orbits from JPL elements (a, e, i, node, peri, M at epoch) with today's real positions, date readout,
  "Today" button, time steps 1 h / 1 day / 1 week per second chosen per planet.
- Mission pages: simple version (years, agency, type, moons studied, official link) first; sourced text + images later.
- PENDING CHECK (owner said "later", 2026-12-17): moon builder "round above ~200 km (icy) / ~300 km (rocky) radius"
  rule (src/lib/moonPreview.ts, ROUND_RADIUS_KM) cites Lineweaver & Norman 2010 from memory. Verify with two
  independent sources before release; adjust thresholds or wording if they disagree.

## Visual style (decided 2026-12-19)
- Base: "A · cinematic documentary" — black, real NASA/ESA photos as page scenes (src/lib/scenes.ts, Scene.tsx), Manrope thin headings.
- Cards: "C · planetarium exhibit" (.exhibit/.plaque in index.css). Missions: "D · nature magazine" (.mag-frame, yellow frame, serif headline).
- Scene photos: planets `*-hd.jpg`; moons `*-scene.jpg` from `node scripts/build-scenes.cjs` (moons under 500 px fall back to the planet).
- Mission pages only show facts already sourced in moon content; full mission stories/routes still need two-source research.
