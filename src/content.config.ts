import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { existsSync } from 'node:fs';
import { sanityLoader } from './lib/sanity-loader';

// Content comes from Sanity when it is configured (Vercel env vars or a local .env),
// otherwise from the Markdown/JSON files in src/content. CONTENT_SOURCE=local forces the files.
if (existsSync('.env')) process.loadEnvFile('.env');
const { SANITY_PROJECT_ID, SANITY_DATASET = 'production', SANITY_READ_TOKEN, CONTENT_SOURCE } = process.env;
const sanity = SANITY_PROJECT_ID && CONTENT_SOURCE !== 'local' ? { projectId: SANITY_PROJECT_ID, dataset: SANITY_DATASET, token: SANITY_READ_TOKEN } : null;
const source = (name: 'report' | 'headlines' | 'chapters' | 'figures' | 'faq', pattern = '**/*.md') =>
  sanity ? sanityLoader(name, sanity) : glob({ pattern, base: `./src/content/${name}` });

const lang = z.enum(['en', 'ar']);

// Entry ids are "<lang>/<slug>" in both sources (local: <collection>/<lang>/<slug>.md).
const report = defineCollection({
  loader: source('report', '**/*.json'),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    published: z.string(),
    summary: z.string(),
    pdfUrl: z.string(),
    pdfSize: z.string(),
    videoId: z.string().optional(),
    videoTitle: z.string().optional(),
  }),
});

const headlines = defineCollection({
  loader: source('headlines'),
  schema: z.object({ order: z.number(), statement: z.string(), chapter: z.string() }),
});

const chapters = defineCollection({
  loader: source('chapters'),
  schema: z.object({
    number: z.number(),
    title: z.string(),
    summary: z.string(),
    figures: z.array(z.string()).default([]),
  }),
});

const figures = defineCollection({
  loader: source('figures'),
  schema: z.object({
    figId: z.string(),
    order: z.number(),
    title: z.string(),
    caption: z.string(),
    alt: z.string(),
    kind: z.enum(['chart', 'image']),
    image: z.string().optional(),
    data: z.string().optional(),
    source: z.string(),
  }),
});

const faq = defineCollection({
  loader: source('faq'),
  schema: z.object({ order: z.number(), question: z.string() }),
});

export const collections = { report, headlines, chapters, figures, faq };
export { lang };
