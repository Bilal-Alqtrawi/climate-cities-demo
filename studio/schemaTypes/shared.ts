import { defineArrayMember, defineField, type ReferenceFilterResolverOptions } from 'sanity';

export const LANGUAGES = [
  { id: 'en', title: 'English' },
  { id: 'ar', title: 'العربية' },
] as const;

/** Every document exists once per language. `key` pairs the translations. */
export const languageField = defineField({
  name: 'language',
  title: 'Language',
  type: 'string',
  options: { list: LANGUAGES.map((l) => ({ value: l.id, title: l.title })), layout: 'radio', direction: 'horizontal' },
  initialValue: 'en',
  validation: (r) => r.required(),
  group: 'meta',
});

export const keyField = (description: string) =>
  defineField({
    name: 'key',
    title: 'Translation key',
    description: `${description} Use the same key for the English and Arabic version.`,
    type: 'string',
    validation: (r) => r.required().regex(/^[a-z0-9-]+$/, { name: 'lowercase letters, digits and dashes' }),
    group: 'meta',
  });

export const groups = [
  { name: 'content', title: 'Content', default: true },
  { name: 'meta', title: 'Settings' },
];

/** Rich text limited to what the site renders: paragraphs, H2/H3, lists, bold, italic, links. */
export const richText = (title: string) =>
  defineField({
    name: 'body',
    title,
    type: 'array',
    group: 'content',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [
          { title: 'Paragraph', value: 'normal' },
          { title: 'Heading 2', value: 'h2' },
          { title: 'Heading 3', value: 'h3' },
        ],
        lists: [
          { title: 'Bullet', value: 'bullet' },
          { title: 'Numbered', value: 'number' },
        ],
        marks: {
          decorators: [
            { title: 'Bold', value: 'strong' },
            { title: 'Italic', value: 'em' },
          ],
          annotations: [
            {
              name: 'link',
              type: 'object',
              title: 'Link',
              fields: [{ name: 'href', type: 'url', title: 'URL', validation: (r) => r.uri({ allowRelative: true, scheme: ['http', 'https', 'mailto'] }) }],
            },
          ],
        },
      }),
    ],
  });

/** Only offer documents written in the same language as the one being edited. */
export const sameLanguage: ReferenceFilterResolverOptions = {
  filter: ({ document }) => ({
    filter: 'language == $lang',
    params: { lang: typeof document.language === 'string' ? document.language : 'en' },
  }),
};

export const langBadge = (lang?: string) => (lang === 'ar' ? 'AR' : 'EN');
