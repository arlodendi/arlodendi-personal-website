# arlodendi.id — teaser landing page

The personal website of Arlo Dendi, live at **[arlodendi.id](https://arlodendi.id)**.
This repository holds the teaser page shown while the full site is being built.

## What the page does

- **Loading bar** on every visit, drawn in text characters.
- **Typed greeting** that cycles "Hello" through several languages.
- **ASCII portrait** rendered live on a canvas behind the content.
- **"Claim your gift!" card pack**: opens a collectible card with randomly rolled stats, rarity and quote; the back of the card holds contact links.
- **Live clock and date** in the visitor's local time.
- **Site version and build**, read from the latest commit on `main` through the GitHub API.

## Stack

[Astro](https://astro.build) building a static site: plain HTML, CSS and vanilla JavaScript in `dist/`, no server.

| Path | Contents |
| --- | --- |
| `src/pages/index.astro` | The single page |
| `src/layouts/Base.astro` | `<head>`: meta, social tags, fonts, global styles |
| `src/components/` | `Hero`, `Loader` and `GiftPack` sections |
| `src/styles/styles.css` | Layout, colours and typography |
| `src/styles/pack.css` | Card pack and card animation |
| `src/scripts/loader.js` | Loading bar |
| `src/scripts/greeting.js` | Multilingual typed greeting |
| `src/scripts/portrait-field.js` | ASCII portrait on canvas |
| `src/scripts/pack.js` | Card pack, rolls and flip |
| `src/scripts/status.js` | Clock, date, version and build |
| `src/vendor/asciify-engine-4.34.1/` | Vendored ASCII rendering engine (see its `LICENSE`) |
| `public/assets/fonts/` | Obel Mono, self-hosted (SIL Open Font License, see `OFL.txt`) |
| `public/assets/img/` | Favicon, portrait, card illustration and social preview image |
| `public/CNAME` | Custom domain for GitHub Pages |
| `tests/` | Playwright smoke test (Chromium and WebKit) |

## Run locally

Needs Node.js 22.23 or newer.

```sh
npm install
npm run dev        # live-reloading dev server at http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ to check the build
npm test           # smoke test against the build (first run: npx playwright install chromium webkit)
npm run format     # tidy indentation and style with Prettier (2 spaces, see .prettierrc.json)
```

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: it builds the site, runs the smoke test, and only then publishes `dist/` to GitHub Pages on the custom domain `arlodendi.id`. The repository's Pages source must be set to **GitHub Actions** (Settings → Pages).

## Social preview

`src/layouts/Base.astro` carries Open Graph and Twitter Card meta tags, so links to arlodendi.id show a title, description and the image `public/assets/img/og-image.jpg` (1200 × 630) in WhatsApp, LinkedIn, X, Facebook, Telegram and similar apps.

## Credits and licence

- Font: Obel Mono, under the SIL Open Font License 1.1.
- ASCII engine: asciify-engine 4.34.1, under its own licence in `src/vendor/`.
<!-- GUESS: no licence file exists for the site's own code and artwork. Default below keeps all rights reserved. -->
- Site code, copy and artwork: © 2026 Arlo Dendi. All rights reserved.
