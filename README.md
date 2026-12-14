# Worlds Around Worlds · Κόσμοι γύρω από κόσμους

An interactive, bilingual (Greek / English) app about the moons of the Solar System, for students aged 10–14.
All physical and orbital values come from NASA/JPL data tables. Each value carries its unit, uncertainty, source and retrieval date.

Independent educational project. Not endorsed by NASA, JPL or ESA. No accounts, no tracking: progress is stored only in the browser (localStorage).

## Run locally
Requires Node.js 20 or later.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Data
```bash
npm run data:fetch   # download the source pages into data-raw/ (records the retrieval date)
npm run data:build   # parse data-raw/ -> src/data/moons.json, planets.json, sources.json
```
The raw pages are committed, so `data:build` works offline and the output can be reproduced.
The moon list is `scripts/config/moons.config.json`. See `CLAUDE.md` for the data rules.

## Build
```bash
npm run build      # type-check + production build in dist/
npm run preview    # serve dist/ locally
```
The build uses relative paths, so `dist/` works at a domain root or in any subfolder.

## Deploy
**GitHub Pages:** push to GitHub, then go to *Settings → Pages → Source: GitHub Actions*.
The workflow in `.github/workflows/deploy.yml` builds and publishes on every push to `main`.
The site will be at `https://<user>.github.io/<repo>/`.

**Vercel:** import the repository. Vercel detects Vite: the build command is `npm run build` and the output folder is `dist`.
No rewrites are needed, because the app uses hash URLs (`/#/moon/titan`).

## Content and translations
All text is in `src/i18n/el.json` and `src/i18n/en.json`. Text that changes with the reading level has
`explorer` and `scientist` variants. You can edit these files without touching any components.
