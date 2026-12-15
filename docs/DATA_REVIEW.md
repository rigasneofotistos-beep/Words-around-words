# Final data review (Phase 6)

Generated 2026-12-15 by checking src/data and src/content. Re-run before each release.

## Numbers
- 288 sourced values in total. 146 of the known values have no 1σ uncertainty because the source gives none.
- Derived by us (computed from JPL GM and radius, marked in the UI): 30 values (physical.surfaceGravity).

### Unknown values (shown as "Data unavailable")
- puck.physical.gm (no value in source)
- puck.physical.density (no value in source)
- puck.physical.surfaceGravity (g = GM / R² (mean radius), computed from the JPL values; uncertainty propagated.)
- sycorax.physical.gm (no value in source)
- sycorax.physical.density (no value in source)
- sycorax.physical.surfaceGravity (g = GM / R² (mean radius), computed from the JPL values; uncertainty propagated.)
- nereid.physical.gm (JPL lists 0.00000 ± 0.00000, i.e. GM not determined. Stored as unknown.)
- nereid.physical.density (no value in source)
- nereid.physical.surfaceGravity (g = GM / R² (mean radius), computed from the JPL values; uncertainty propagated.)
- mercury.gm (no value in source)
- venus.gm (no value in source)

### Approximate values (rounded in the source, shown with ≈)
- puck.physical.meanRadius = 75 km (nasa-puck)
- sycorax.physical.meanRadius = 75 km (nasa-sycorax)

### Known disagreements between sources
- Moon total: NASA states 461 (October 2026), the JPL table lists 460. The app shows per-planet JPL counts with the check date (recheck reminder in CLAUDE.md).
- Neptune's moon count: 13 vs 16 on different NASA pages (JPL count used).
- Galileo's first Ganymede flyby: 26 vs 27 June 1996 on NASA pages.
- Triton's surface temperature: −235 °C vs −240 °C; −235 °C (38 K, JPL PIA00317) used.
- Miranda's size: 500 km (NASA page) vs 471.6 km (JPL radius ×2); JPL used.
- Several albedo percentages on NASA Science pages differ from NSSDC; percentages removed or given as ranges.

## Statements
- Not approved: larissa: larissa-future
- Marked to re-check: io: io-magnetic-field; larissa: larissa-future
- Approved with ONE source only (approved by the owner before the two-source rule, 2026-12-15): 75
  - moon: moon-same-face
  - moon: moon-water
  - moon: moon-interior
  - moon: moon-giant-impact
  - phobos: phobos-no-atmosphere
  - phobos: phobos-impacts
  - phobos: phobos-future
  - phobos: phobos-origin
  - deimos: deimos-regolith
  - deimos: deimos-origin
  - io: io-volcanoes
  - io: io-atmosphere
  - io: io-tidal-heating
  - io: io-core
  - io: io-life
  - europa: europa-young-surface
  - europa: europa-surface-age
  - europa: europa-ocean
  - europa: europa-water-vapour
  - europa: europa-plumes
  - europa: europa-habitability
  - ganymede: ganymede-magnetic-field
  - ganymede: ganymede-oxygen
  - ganymede: ganymede-ocean
  - ganymede: ganymede-interior
  - ganymede: ganymede-habitability
  - callisto: callisto-craters
  - callisto: callisto-exosphere
  - callisto: callisto-interior
  - callisto: callisto-ocean
  - callisto: callisto-habitability
  - amalthea: amalthea-shape
  - amalthea: amalthea-bright
  - himalia: himalia-bright
  - himalia: himalia-shape
  - himalia: himalia-origin
  - mimas: mimas-herschel
  - mimas: mimas-impact
  - mimas: mimas-ice
  - mimas: mimas-ocean
  - enceladus: enceladus-plumes
  - enceladus: enceladus-ocean
  - enceladus: enceladus-vents
  - enceladus: enceladus-habitability
  - tethys: tethys-odysseus
  - tethys: tethys-ithaca
  - tethys: tethys-ice
  - tethys: tethys-ithaca-origin
  - dione: dione-wisps
  - dione: dione-tectonics
  - dione: dione-core
  - dione: dione-spin
  - rhea: rhea-exosphere
  - rhea: rhea-composition
  - rhea: rhea-rings
  - titan: titan-atmosphere
  - titan: titan-lakes
  - titan: titan-ocean
  - titan: titan-cryovolcanism
  - titan: titan-habitability
  - hyperion: hyperion-chaotic
  - hyperion: hyperion-sponge
  - hyperion: hyperion-rubble
  - hyperion: hyperion-origin
  - iapetus: iapetus-two-tone
  - iapetus: iapetus-ridge
  - iapetus: iapetus-dark-side
  - iapetus: iapetus-ridge-origin
  - phoebe: phoebe-retrograde
  - phoebe: phoebe-dark
  - phoebe: phoebe-ring
  - phoebe: phoebe-origin
  - janus: janus-swap
  - janus: janus-rubble
  - janus: janus-origin
- Interior drawings with one source: europa, enceladus, dione, titan

## Other things that are not verified
- Tidally locked reference moons used by the moon builder (src/lib/moonBuilder.ts): well established, but no source stored.
- Moon-builder model constants: Roche coefficient 2.44 (fluid) and 2^(1/3) (rigid), stability at ~½ Hill radius: textbook approximations, no source stored.
- Feature tags on the All moons page (rocky, icy, ocean, …): chosen by us from each profile, not reviewed by the owner.
- Greek texts: not yet reviewed by the owner.
- Curriculum links: gov.uk and nextgenscience.org pages read and confirmed. Greece: the ΦΕΚ numbers and contents were read on an unofficial mirror (e-nomothesia.gr), not on et.gr; the link goes to the ΙΕΠ landing page, which has no per-subject curricula.
- Moons with no picture (no verified image found): puck, sycorax, larissa.
