# Final checklist (do when the app is in its final form)

Saved 2026-12-19 at the owner's request. Nothing here blocks development; all of it must be done before or right after publishing.

## For the owner
- [ ] Review all Greek text (whole app, including mission pages, Scientist banner, footer credit line).
- [ ] Approve Phase 6.
- [ ] Rename the GitHub repo to `worlds-around-worlds` (then Claude runs `git remote set-url`).
- [ ] Ask Claude to push (several local commits are not on GitHub yet).
- [ ] Enable GitHub Pages (Settings → Pages → Source: GitHub Actions).

## Scientific checks
- [ ] Round-shape rule used in the moon builder (Lineweaver & Norman 2010, written from memory): verify with two sources.
- [ ] Recheck claims: Larissa's future, Io's magnetic field, Himalia's weak second source.
- [ ] Review feature tags and the list of locked moons.
- [ ] Verify the curriculum ΦΕΚ reference on et.gr.
- [ ] Orbit lab: real JPL orbits with today's positions and meaningful time steps (positions are illustrative now).
- [ ] Orbital periods: the JPL mean-elements table gives Europa 3.5255 d and Io 1.7627 d, but Kepler's third law (from JPL a and GM) gives 3.552 d and 1.770 d, close to the commonly cited 3.551 d and 1.769 d. Find out which "period" the JPL table lists (e.g. relative to a precessing reference) before publishing; the Scientist panel shows the difference openly. Mimas (0.5%) and Enceladus (0.3%) differ less.

## Mission pages (from the sourcing pass, 2026-12-19)
- [ ] Juno: sources still say "through September 2025"; status shows "under review". Is it still operating?
- [ ] Voyager 2 interstellar entry: NASA/JPL pages give 5 Nov, 25 Nov and 10 Dec 2018; only the year is shown.
- [ ] Pioneer 10 launch: NASA 2 Mar vs NSSDCA 3 Mar 1972; only the month is shown.
- [ ] New Horizons "active" status has one source (hidden for now).
- [ ] Europa Clipper "not designed to detect life itself" is a paraphrase of NASA's habitability wording; check it.
- [ ] 15 single-source facts are hidden (Galileo Earth/Gaspra/Ida, Cassini Jupiter, Juno Ganymede/Europa/Io, JUICE flybys, Europa Clipper Mars). They show in dev mode as "one source · needs a second". Retry the NSSDCA pages (they were down on 2026-12-19).
- [ ] Greek names in mission texts: Άροκοθ, Γκάσπρα, Ίντα, "Καθ' οδόν".
