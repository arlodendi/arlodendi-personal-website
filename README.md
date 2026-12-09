# arlodendi.id — teaser landing page

The personal website of Arlo Dendi, live at **[arlodendi.id](https://arlodendi.id)**.
This repository holds the teaser page shown while the full site is being built.

## What the page does

- **Loading bar** on every visit, drawn in text characters.
- **Typed greeting** that cycles "Hello" through several languages.
- **ASCII portrait** rendered live on a canvas behind the content.
- **"Who is this Guy?"**: the home page's button (React Bits SpecularButton) to About, the only way there.
- **Card pack**: About's "Reveal It Now!" opens a collectible card with randomly rolled stats, rarity and quote; the back of the card holds contact links.
- **Live clock and date** in the visitor's local time.
- **Site version and build**, read from the latest commit on `main` through the GitHub API.

## Stack

[Astro](https://astro.build) building a static site in `dist/`, no server. Every page is HTML and CSS with vanilla JavaScript, plus React islands for the About sections and the card pack. Loading states use [Skullet](https://www.npmjs.com/package/skullet) (pre-1.0, pinned; upgrade on purpose).

Files are grouped by page area: `site/` holds what every page shares, `home/`, `about/` and `portfolio/` what only that page uses.

| Path | Contents |
| --- | --- |
| `src/pages/` | `index.astro` (home), `about.astro`; `_portfolio/` is hidden (see below) |
| `src/layouts/Base.astro` | `<head>`: meta, social tags, fonts, base styles |
| `src/components/site/` | `SiteNav` and `SiteFooter`, on every page |
| `src/components/home/` | `Hero`, `Loader` (with the [loading-dev](https://www.npmjs.com/package/loading-dev) wave, server-rendered, no client JS) and `GiftPack` (wraps `Gift.jsx`, a React island on About: the pack and its opening are `card-pack.tsx`, reacthive/card-pack from 21st.dev with its Tailwind classes rewritten as plain CSS in `gift-pack.css`, the card up close is React Bits `FlipCard` with a `HoloCard` portrait) |
| `src/components/about/` | `AboutSection`, `PortfolioSpiral` (React Bits InfiniteSpiral with a project pop-up; edited so cards can open it), `refracted-*` (ReactDrops Refracted Text, the hero name; edited so touch doesn't light it), `liquid-glass-logo*` + `HeadlineGlass` (ReactDrops Liquid Glass Logo, the hero headline revealed through glass; the renderer is edited so `\n` breaks the text into lines, two on phones), `Particles` (React Bits, the hero and bio background), `LightRays`, `DotField`, `Prism`, `Aurora` and `GridScan` (React Bits, the Education, Experience, Portfolio, Building My Capacity and Easter Egg backgrounds; GridScan's webcam stays off), `AnimatedContent` (React Bits, sections rising in on scroll), `GradualBlur` (React Bits, the window's top and bottom edges), `ChromaGrid` (React Bits, the Education logo cards), `BorderGlow` (React Bits, the Education frame and the Building My Capacity cards), `FlowingMenu` (React Bits, the Experience rows via `ExperienceMenu`, with a Skullet skeleton as the company-logo placeholder in the hover band; edited so rows without a link are not buttons but still show their band on tap), `GradientText` (React Bits, the bio statement and, via `CountUp`, the count-up numbers) and `chromatic-*` + `ChromaticLink` (ReactDrops Chromatic Button: the Ending's "Reveal It Now!", which opens the card pack, and as a link in the portfolio pop-up; `chromatic-surface.tsx` edited to light up on link hover); React islands, installed via `components.json`. `FlipCard` and `HoloCard` (React Bits) are used by the card pack, `SpecularButton` (React Bits; edited to be a link with `href`) by the home page |
| `src/components/portfolio/` | `ProjectCard` |
| `src/content/` | Page content as Markdown: `profile/about.md` and `portfolio/<project>/` |
| `src/content.config.ts` | Schemas for the content files; a missing or mistyped field fails the build |
| `src/styles/base.css` | Colours, fonts, nav, footer and buttons shared by every page |
| `src/styles/home.css`, `gift-pack.css`, `about.css`, `portfolio.css` | One stylesheet per page area |
| `src/scripts/home/` | Loading bar, typed greeting, ASCII portrait, clock and version |
| `src/scripts/about/` | The Building My Capacity scroll buttons |
| `src/vendor/asciify-engine-4.34.1/` | Vendored ASCII rendering engine (see its `LICENSE`) |
| `public/assets/fonts/` | Obel Mono, self-hosted (SIL Open Font License, see `OFL.txt`) |
| `public/assets/img/` | Favicon, portrait, card illustration and social preview image |
| `public/CNAME` | Custom domain for GitHub Pages |
| `tests/` | Playwright smoke test (Chromium and WebKit) |

## Content

- **About**: edit `src/content/profile/about.md`. The frontmatter holds the name, headline, location, experience, education, training, certifications, skills and links (both not shown for now; the card pack carries the contacts), the closing line; the text below it is the bio. A section with nothing in it is left off the page. Its look is described in `ABOUT-DESIGN.md`.
- **Portfolio**: add a folder `src/content/portfolio/<nn-project>/` with an `index.md` (title, date, `cover: ./cover.webp`, `draft: false`) and its cover image (see `01-bara/`). It appears in the About page's portfolio spiral, newest date first; on the same date, the folder number sets the order. `draft: true` keeps an entry to `npm run dev`. An optional `link` (a full URL) adds a link to the project's pop-up.
- **Publishing the portfolio**: rename `src/pages/_portfolio` to `src/pages/portfolio` (Astro skips folders starting with `_`), add a Portfolio link in `src/components/site/SiteNav.astro`, and remove the "Portfolio is not published" test.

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
