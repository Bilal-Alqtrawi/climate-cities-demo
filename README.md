# Climate & Cities 2026 — Demo Report

**A bilingual (English / Arabic) report microsite: accessible, fast, and editable without code.**

> Demo project, not an official report. Temperature data is real (NASA GISS GISTEMP v4, public domain). All other text is original and illustrative.

**Live:** https://climate-cities-demo.vercel.app *(update after deploy)*

## The problem
Big public reports (UN, NGOs, research bodies) usually live in long PDFs. Most readers are on a phone, many on slow connections, many not reading in English. Teams that publish these reports also need to update text, figures and files themselves, without waiting for a developer.

## What this demo shows
- **Headline statements first:** the main findings in plain language, each linked to its chapter.
- **Readable chapters** with a sticky table of contents and previous/next navigation.
- **Figures you can use:** enlarge in an accessible lightbox, download as SVG, download the data as CSV, and read every chart as a data table.
- **Full Arabic version** with right-to-left layout from the same components (CSS logical properties, no separate stylesheet).
- **CMS dashboard** (`/admin`) so non-technical editors can change content in both languages.
- **Static search** in both languages (Pagefind), no server.

## Stack and why
| Layer | Choice | Why |
| --- | --- | --- |
| Site generator | Astro 7 + TypeScript | Ships plain HTML/CSS with zero JS by default; runs on any static or LAMP host |
| Content | Markdown/JSON content collections, one folder per language | Version history in Git, easy review |
| CMS | Decap CMS (git-based) | Editors use a browser dashboard; no database or server |
| Styling | Design tokens + CSS logical properties | One theme, works in LTR and RTL |
| Charts | Build-time SVG + data table | Sharp, light, screen-reader friendly, no client JS |
| Search | Pagefind | Static multilingual search index |
| Hosting | Vercel (any static host works) | Preview link for every change |

## Accessibility and performance
- **axe-core:** 0 violations (WCAG 2.1 A/AA + best practices) on home, chapter, figures, FAQ, downloads and search, in both languages.
- Skip link, semantic landmarks, visible focus, keyboard-only lightbox (native `<dialog>`, Esc to close, focus returns).
- **0 external JS files**; small scripts are inlined. Pages are about 45 KB of HTML.
- Self-hosted fonts (IBM Plex Sans / IBM Plex Sans Arabic), `font-display: swap`.
- SEO: unique titles and descriptions, Open Graph and Twitter cards, `hreflang`, canonical URLs, sitemap.

## Run it
```bash
npm install
npm run dev       # http://localhost:4321/en/
npm run build     # static site in dist/ + search index
npm run preview   # test the built site (search works here)
npm run cms       # local CMS backend → open /admin/ while dev is running
```

## Deploy on Vercel
1. Push this repo to GitHub.
2. On vercel.com → **Add New → Project** → import the repo. Framework: Astro (auto-detected). Deploy.
3. In **Settings → Environment Variables** add `SITE_URL` = your Vercel URL, then redeploy (used for canonical URLs, sitemap and social cards).

### CMS login on Vercel (optional)
Decap's GitHub backend needs an OAuth helper. The simplest free option is a small OAuth app/proxy (for example a Decap GitHub OAuth provider deployed on Vercel or Cloudflare). Until then, the dashboard works locally with `npm run cms`.

## Project structure
```
src/
  content/        report · headlines · chapters · figures · faq  (each: en/ ar/)
  content.config.ts
  data/           gistemp-annual.csv
  i18n/ui.ts      all UI strings (en + ar)
  lib/            content helpers, SVG chart builder
  components/     FigureBlock, LiteVideo
  layouts/        Base (header, nav, language switch, SEO, footer)
  pages/[lang]/   home, chapters/[slug], figures, faq, downloads, search
public/admin/     Decap CMS
```

## Credits
- Temperature data: NASA GISS, GISTEMP v4 (public domain), via [datasets/global-temp](https://github.com/datasets/global-temp).
- Design and development: **Bilal Al-Qatrawi** · [Portfolio](https://bilal-alqtrawi.github.io/BA-Portfolio/) · [GitHub](https://github.com/Bilal-Alqtrawi)
