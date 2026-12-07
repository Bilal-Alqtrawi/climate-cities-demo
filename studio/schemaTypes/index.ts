import { defineField, defineType } from 'sanity';
import { groups, keyField, langBadge, languageField, richText, sameLanguage } from './shared';

const report = defineType({
  name: 'report',
  title: 'Report (cover)',
  type: 'document',
  groups,
  fields: [
    languageField,
    defineField({ name: 'title', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({ name: 'subtitle', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({ name: 'summary', type: 'text', rows: 4, group: 'content', validation: (r) => r.required() }),
    defineField({ name: 'published', title: 'Publication date', type: 'date', group: 'meta', validation: (r) => r.required() }),
    defineField({ name: 'pdfUrl', title: 'Full report PDF (path or URL)', type: 'string', group: 'meta', validation: (r) => r.required() }),
    defineField({ name: 'pdfSize', title: 'File label', type: 'string', group: 'meta', initialValue: 'PDF' }),
    defineField({ name: 'videoId', title: 'YouTube video ID (optional)', type: 'string', group: 'meta' }),
    defineField({ name: 'videoTitle', title: 'Video title', type: 'string', group: 'content' }),
  ],
  preview: { select: { title: 'title', lang: 'language' }, prepare: ({ title, lang }) => ({ title, subtitle: langBadge(lang) }) },
});

const chapter = defineType({
  name: 'chapter',
  title: 'Chapter',
  type: 'document',
  groups,
  orderings: [{ title: 'Chapter number', name: 'number', by: [{ field: 'number', direction: 'asc' }] }],
  fields: [
    languageField,
    keyField('Used in the page address, e.g. "01-heat" → /en/chapters/01-heat/.'),
    defineField({ name: 'number', title: 'Chapter number', type: 'number', group: 'meta', validation: (r) => r.required().integer().min(1) }),
    defineField({ name: 'title', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({ name: 'summary', title: 'One-line summary', type: 'string', group: 'content', validation: (r) => r.required().max(160) }),
    richText('Chapter text'),
    defineField({
      name: 'figures',
      title: 'Figures in this chapter',
      type: 'array',
      group: 'content',
      of: [{ type: 'reference', to: [{ type: 'figure' }], options: sameLanguage }],
    }),
  ],
  preview: {
    select: { title: 'title', number: 'number', lang: 'language' },
    prepare: ({ title, number, lang }) => ({ title: `${number}. ${title}`, subtitle: langBadge(lang) }),
  },
});

const headline = defineType({
  name: 'headline',
  title: 'Headline statement',
  type: 'document',
  groups,
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  fields: [
    languageField,
    keyField('A short name, e.g. "a-warming".'),
    defineField({ name: 'order', type: 'number', group: 'meta', validation: (r) => r.required().integer().min(1) }),
    defineField({ name: 'statement', title: 'Statement (one short sentence)', type: 'string', group: 'content', validation: (r) => r.required().max(140) }),
    richText('Explanation'),
    defineField({
      name: 'chapter',
      title: 'Related chapter',
      type: 'reference',
      to: [{ type: 'chapter' }],
      options: sameLanguage,
      group: 'content',
      validation: (r) => r.required(),
    }),
  ],
  preview: {
    select: { title: 'statement', order: 'order', lang: 'language' },
    prepare: ({ title, order, lang }) => ({ title, subtitle: `${langBadge(lang)} · #${order}` }),
  },
});

const figure = defineType({
  name: 'figure',
  title: 'Figure',
  type: 'document',
  groups,
  fields: [
    languageField,
    keyField('Figure ID used for anchors and files, e.g. "fig-3".'),
    defineField({ name: 'order', title: 'Figure number', type: 'number', group: 'meta', validation: (r) => r.required().integer().min(1) }),
    defineField({ name: 'title', type: 'string', group: 'content', validation: (r) => r.required() }),
    defineField({ name: 'caption', type: 'text', rows: 3, group: 'content', validation: (r) => r.required() }),
    defineField({
      name: 'alt',
      title: 'Alt text',
      description: 'Describe what the figure shows for people who cannot see it.',
      type: 'text',
      rows: 3,
      group: 'content',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      group: 'meta',
      options: { list: [{ value: 'image', title: 'Image' }, { value: 'chart', title: 'Chart (built from a dataset)' }], layout: 'radio' },
      initialValue: 'image',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'image',
      type: 'image',
      group: 'content',
      hidden: ({ document }) => document?.kind !== 'image',
      validation: (r) => r.custom((v, ctx) => (ctx.document?.kind === 'image' && !v ? 'An image is required for this type' : true)),
    }),
    defineField({
      name: 'data',
      title: 'Dataset name',
      description: 'Name of a CSV in the site repo (src/data), e.g. "gistemp-annual".',
      type: 'string',
      group: 'meta',
      hidden: ({ document }) => document?.kind !== 'chart',
      validation: (r) => r.custom((v, ctx) => (ctx.document?.kind === 'chart' && !v ? 'A dataset is required for charts' : true)),
    }),
    defineField({ name: 'source', title: 'Source / credit', type: 'string', group: 'content', validation: (r) => r.required() }),
  ],
  preview: {
    select: { title: 'title', order: 'order', lang: 'language', media: 'image' },
    prepare: ({ title, order, lang, media }) => ({ title: `${order}. ${title}`, subtitle: langBadge(lang), media }),
  },
});

const faq = defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  groups,
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  fields: [
    languageField,
    keyField('A short name, e.g. "1" or "official".'),
    defineField({ name: 'order', type: 'number', group: 'meta', validation: (r) => r.required().integer().min(1) }),
    defineField({ name: 'question', type: 'string', group: 'content', validation: (r) => r.required() }),
    richText('Answer'),
  ],
  preview: {
    select: { title: 'question', lang: 'language' },
    prepare: ({ title, lang }) => ({ title, subtitle: langBadge(lang) }),
  },
});

export const schemaTypes = [report, chapter, headline, figure, faq];
