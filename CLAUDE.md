# Climate & Cities 2026 — Demo Report

Public-facing report microsite demo for Bilal's portfolio (front-end dev applying to UN/NGO web consultancies).

## Stack
- Astro 7 + TypeScript (strict), static output only (plain HTML/CSS/JS in `dist/`, works on any static or LAMP host).
- Plain CSS with design tokens (`src/styles/global.css`) and CSS logical properties. No Tailwind.
- Content collections with ids `<lang>/<slug>`. Schemas in `src/content.config.ts` (must match the Sanity schemas in `studio/schemaTypes`).
- Sanity is the CMS (project `jvasg05h`, dataset `production`). Studio lives in `studio/`; the site reads it at build time via `src/lib/sanity-loader.ts` and falls back to `src/content` when `SANITY_PROJECT_ID` is not set. Secrets only in `.env` (never committed).
- Hosted Studio: https://climate-cities.sanity.studio. Pagefind search (built after `astro build`).
- Charts are build-time SVG (`src/lib/chart.ts`), no client JS. Data in `src/data/`.

## Languages
English (`/en/`) and Arabic (`/ar/`, `dir="rtl"`). All UI strings live in `src/i18n/ui.ts`. Every new string needs both languages. Charts keep time running left → right in Arabic too.

## Quality bar
WCAG 2.1 AA (axe: 0 violations), Lighthouse 90+ mobile, < 200 KB JS per page, keyboard accessible, visible focus.

## Content rules
Original demo text only. Every page shows the "Demo project" note. Real data only from public-domain sources, always credited.

## Working style
Small commits per feature. Explain changes in 3–5 lines. Don't add libraries without saying why.
