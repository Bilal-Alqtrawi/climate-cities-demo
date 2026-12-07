import { defineConfig } from 'sanity';
import { structureTool, type StructureBuilder } from 'sanity/structure';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemaTypes';
import { LANGUAGES } from './schemaTypes/shared';

const projectId = 'jvasg05h';
const dataset = 'production';

const TYPES = [
  { type: 'report', title: 'Report (cover)' },
  { type: 'headline', title: 'Headline statements', order: 'order' },
  { type: 'chapter', title: 'Chapters', order: 'number' },
  { type: 'figure', title: 'Figures', order: 'order' },
  { type: 'faq', title: 'FAQ', order: 'order' },
];

/** Editors see one folder per language, so they never mix English and Arabic by accident. */
const structure = (S: StructureBuilder) =>
  S.list()
    .title('Content')
    .items(
      LANGUAGES.map((lang) =>
        S.listItem()
          .title(lang.title)
          .id(lang.id)
          .child(
            S.list()
              .title(lang.title)
              .items(
                TYPES.map(({ type, title, order }) =>
                  S.listItem()
                    .title(title)
                    .schemaType(type)
                    .child(
                      S.documentTypeList(type)
                        .title(`${title} · ${lang.title}`)
                        .filter('_type == $type && language == $lang')
                        .params({ type, lang: lang.id })
                        .defaultOrdering(order ? [{ field: order, direction: 'asc' }] : [])
                        .initialValueTemplates([S.initialValueTemplateItem(`${type}-${lang.id}`)])
                    )
                )
              )
          )
      )
    );

export default defineConfig({
  name: 'climate-cities',
  title: 'Climate & Cities 2026',
  projectId,
  dataset,
  plugins: [structureTool({ structure }), visionTool()],
  schema: {
    types: schemaTypes,
    // "New document" inside a language folder starts in that language.
    templates: (prev) => [
      ...prev,
      ...TYPES.flatMap(({ type, title }) =>
        LANGUAGES.map((lang) => ({
          id: `${type}-${lang.id}`,
          title: `${title} (${lang.title})`,
          schemaType: type,
          value: { language: lang.id },
        }))
      ),
    ],
  },
});
