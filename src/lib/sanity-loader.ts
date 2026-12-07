import type { Loader } from 'astro/loaders';

/**
 * Build-time content loader for Sanity. It returns entries with the same ids
 * ("en/01-heat") and fields as the local Markdown, so pages do not change.
 * Plain fetch against the GROQ HTTP API: no extra client library in the site.
 */
export type SanityEnv = { projectId: string; dataset: string; token?: string };

const API_VERSION = 'v2025-02-19';

async function groq<T>(env: SanityEnv, query: string): Promise<T> {
  const url = `https://${env.projectId}.api.sanity.io/${API_VERSION}/data/query/${env.dataset}?query=${encodeURIComponent(query)}&perspective=published`;
  const res = await fetch(url, { headers: env.token ? { Authorization: `Bearer ${env.token}` } : {} });
  if (!res.ok) throw new Error(`Sanity query failed (${res.status}): ${await res.text()}`);
  return ((await res.json()) as { result: T }).result;
}

/* ---------- Portable Text → Markdown, then Astro renders it like local files ---------- */
type Span = { text: string; marks?: string[] };
type Block = { _type: string; style?: string; listItem?: string; children?: Span[]; markDefs?: { _key: string; href?: string }[] };

function spans(b: Block) {
  return (b.children ?? [])
    .map((s) => {
      let t = s.text;
      for (const m of s.marks ?? []) {
        if (m === 'strong') t = `**${t}**`;
        else if (m === 'em') t = `*${t}*`;
        else {
          const href = b.markDefs?.find((d) => d._key === m)?.href;
          if (href) t = `[${t}](${href})`;
        }
      }
      return t;
    })
    .join('');
}

export function toMarkdown(blocks: Block[] = []) {
  const out: string[] = [];
  let prevList: string | undefined;
  let n = 0;
  for (const b of blocks) {
    if (b._type !== 'block') continue;
    const text = spans(b);
    if (b.listItem) {
      n = b.listItem === prevList ? n + 1 : 1;
      // a blank line only before the first item, so items stay one list
      out.push(`${b.listItem === prevList ? '' : '\n'}${b.listItem === 'number' ? `${n}.` : '-'} ${text}`);
    } else {
      const prefix = b.style === 'h2' ? '## ' : b.style === 'h3' ? '### ' : '';
      out.push(`\n${prefix}${text}`);
    }
    prevList = b.listItem;
  }
  return out.join('\n').trim() + '\n';
}

/* ---------- Queries (shape matches src/content.config.ts) ---------- */
const QUERIES: Record<string, string> = {
  report: `*[_type == "report"]{ "id": language + "/report", "data": { title, subtitle, published, summary, pdfUrl, pdfSize, videoId, videoTitle } }`,
  headlines: `*[_type == "headline"]{ "id": language + "/" + key, body, "data": { order, statement, "chapter": chapter->key } }`,
  chapters: `*[_type == "chapter"]{ "id": language + "/" + key, body, "data": { number, title, summary, "figures": coalesce(figures[]->key, []) } }`,
  figures: `*[_type == "figure"]{ "id": language + "/" + key, "data": { "figId": key, order, title, caption, alt, kind, "image": image.asset->url, data, source } }`,
  faq: `*[_type == "faq"]{ "id": language + "/" + key, body, "data": { order, question } }`,
};

type Row = { id: string; data: Record<string, unknown>; body?: Block[] };

export function sanityLoader(collection: keyof typeof QUERIES, env: SanityEnv): Loader {
  return {
    name: `sanity-${collection}`,
    async load({ store, parseData, renderMarkdown, generateDigest, logger }) {
      const rows = await groq<Row[]>(env, QUERIES[collection]);
      store.clear();
      for (const row of rows) {
        // drop nulls so optional fields stay optional in the schema
        const raw = Object.fromEntries(Object.entries(row.data).filter(([, v]) => v !== null));
        const data = await parseData({ id: row.id, data: raw });
        const body = row.body ? toMarkdown(row.body) : undefined;
        store.set({
          id: row.id,
          data,
          body,
          rendered: body !== undefined ? await renderMarkdown(body) : undefined,
          digest: generateDigest({ data: raw, body: body ?? '' }),
        });
      }
      logger.info(`Loaded ${rows.length} ${collection} entries from Sanity`);
    },
  };
}
