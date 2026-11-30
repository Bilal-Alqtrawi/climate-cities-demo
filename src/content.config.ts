import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lang = z.enum(['en', 'ar']);

// Every entry lives in <collection>/<lang>/<slug>.md — the same layout Decap CMS writes (i18n: multiple_folders).
const report = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/report' }),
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
  loader: glob({ pattern: '**/*.md', base: './src/content/headlines' }),
  schema: z.object({ order: z.number(), statement: z.string(), chapter: z.string() }),
});

const chapters = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/chapters' }),
  schema: z.object({
    number: z.number(),
    title: z.string(),
    summary: z.string(),
    figures: z.array(z.string()).default([]),
  }),
});

const figures = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/figures' }),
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
  loader: glob({ pattern: '**/*.md', base: './src/content/faq' }),
  schema: z.object({ order: z.number(), question: z.string() }),
});

export const collections = { report, headlines, chapters, figures, faq };
export { lang };
