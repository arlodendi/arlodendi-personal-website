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

Plain static HTML, CSS and vanilla JavaScript. There is no build step and no package manager.

| Path | Contents |
| --- | --- |
| `index.html` | The single page |
| `css/styles.css` | Layout, colours and typography |
| `css/pack.css` | Card pack and card animation |
| `js/loader.js` | Loading bar |
| `js/greeting.js` | Multilingual typed greeting |
| `js/portrait-field.js` | ASCII portrait on canvas |
| `js/pack.js` | Card pack, rolls and flip |
| `js/status.js` | Clock, date, version and build |
| `js/vendor/asciify-engine-4.34.1/` | Vendored ASCII rendering engine (see its `LICENSE`) |
| `assets/fonts/` | Obel Mono, self-hosted (SIL Open Font License, see `OFL.txt`) |
| `assets/img/` | Favicon, portrait, card illustration and social preview image |

## Run locally

Any static file server works. For example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly from disk may block some scripts, so a server is recommended.

## Deployment

<!-- GUESS: confirm the hosting. CNAME suggests GitHub Pages from the main branch. -->
The site is served on the custom domain `arlodendi.id` (see `CNAME`), deployed from the `main` branch with GitHub Pages.

## Social preview

`index.html` carries Open Graph and Twitter Card meta tags, so links to arlodendi.id show a title, description and the image `assets/img/og-image.jpg` (1200 × 630) in WhatsApp, LinkedIn, X, Facebook, Telegram and similar apps.

## Credits and licence

- Font: Obel Mono, under the SIL Open Font License 1.1.
- ASCII engine: asciify-engine 4.34.1, under its own licence in `js/vendor/`.
<!-- GUESS: no licence file exists for the site's own code and artwork. Default below keeps all rights reserved. -->
- Site code, copy and artwork: © 2026 Arlo Dendi. All rights reserved.
