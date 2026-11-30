import { getCollection, type CollectionEntry, type CollectionKey } from 'astro:content';
import type { Lang } from '../i18n/ui';

/** Entries of a collection for one language. Entry ids look like "en/01-heat". */
export async function byLang<C extends CollectionKey>(collection: C, lang: Lang) {
  const all = (await getCollection(collection)) as CollectionEntry<C>[];
  return all.filter((e) => e.id.startsWith(`${lang}/`));
}

export const slugOf = (id: string) => id.split('/').slice(1).join('/');

export async function getReport(lang: Lang) {
  const [r] = await byLang('report', lang);
  return r.data;
}

export async function getChapters(lang: Lang) {
  return (await byLang('chapters', lang)).sort((a, b) => a.data.number - b.data.number);
}

export async function getFigures(lang: Lang) {
  return (await byLang('figures', lang)).sort((a, b) => a.data.order - b.data.order);
}
