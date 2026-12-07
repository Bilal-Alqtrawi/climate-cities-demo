/**
 * One-off import of the site's local content (src/content) into Sanity.
 * Run from /studio:  npm run import-content
 * Safe to re-run: document IDs are fixed (e.g. chapter-en-01-heat), so it replaces instead of duplicating.
 */
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { getCliClient } from 'sanity/cli';

const client = getCliClient({ apiVersion: '2025-02-19' });
const ROOT = path.resolve(process.cwd(), '..');
const CONTENT = path.join(ROOT, 'src/content');
const LANGS = ['en', 'ar'] as const;

type Doc = Record<string, unknown> & { _id: string; _type: string };

/* ---------- Markdown → Portable Text (covers what the content uses) ---------- */
let k = 0;
const key = () => `k${(k++).toString(36)}`;

function inline(text: string) {
  const markDefs: { _key: string; _type: 'link'; href: string }[] = [];
  const children: { _type: 'span'; _key: string; text: string; marks: string[] }[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  for (let m; (m = re.exec(text)); ) {
    if (m.index > last) children.push({ _type: 'span', _key: key(), text: text.slice(last, m.index), marks: [] });
    if (m[1]) children.push({ _type: 'span', _key: key(), text: m[1], marks: ['strong'] });
    else if (m[2]) children.push({ _type: 'span', _key: key(), text: m[2], marks: ['em'] });
    else {
      const def = { _key: key(), _type: 'link' as const, href: m[4] };
      markDefs.push(def);
      children.push({ _type: 'span', _key: key(), text: m[3], marks: [def._key] });
    }
    last = re.lastIndex;
  }
  if (last < text.length || !children.length) children.push({ _type: 'span', _key: key(), text: text.slice(last), marks: [] });
  return { children, markDefs };
}

function toBlocks(md: string) {
  const blocks: Record<string, unknown>[] = [];
  for (const chunk of md.trim().split(/\n\s*\n/)) {
    const lines = chunk.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!lines.length) continue;
    const heading = lines[0].match(/^(#{2,3})\s+(.*)$/);
    if (heading && lines.length === 1) {
      blocks.push({ _type: 'block', _key: key(), style: `h${heading[1].length}`, ...inline(heading[2]) });
    } else if (lines.every((l) => /^([-*]|\d+\.)\s+/.test(l))) {
      for (const l of lines) {
        const numbered = /^\d+\./.test(l);
        blocks.push({ _type: 'block', _key: key(), style: 'normal', listItem: numbered ? 'number' : 'bullet', level: 1, ...inline(l.replace(/^([-*]|\d+\.)\s+/, '')) });
      }
    } else {
      blocks.push({ _type: 'block', _key: key(), style: 'normal', ...inline(lines.join(' ')) });
    }
  }
  return blocks;
}

/* ---------- Reading local files ---------- */
function readMd(file: string) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`No frontmatter in ${file}`);
  return { data: parseYaml(m[1]) as Record<string, any>, body: m[2] };
}

function entries(collection: string, lang: string) {
  const dir = path.join(CONTENT, collection, lang);
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((f) => ({ slug: f.replace(/\.md$/, ''), ...readMd(path.join(dir, f)) }));
}

const images = new Map<string, string>();
async function uploadImage(publicPath: string) {
  if (!images.has(publicPath)) {
    const file = path.join(ROOT, 'public', publicPath);
    const asset = await client.assets.upload('image', fs.createReadStream(file), { filename: path.basename(file) });
    images.set(publicPath, asset._id);
    console.log(`  image ${publicPath} → ${asset._id}`);
  }
  return images.get(publicPath)!;
}

/* ---------- Build documents ---------- */
async function run() {
  const docs: Doc[] = [];
  for (const lang of LANGS) {
    const report = JSON.parse(fs.readFileSync(path.join(CONTENT, 'report', lang, 'report.json'), 'utf8'));
    docs.push({ _id: `report-${lang}`, _type: 'report', language: lang, ...report });

    for (const f of entries('figures', lang)) {
      const { figId, image, ...rest } = f.data;
      const doc: Doc = { _id: `figure-${lang}-${figId}`, _type: 'figure', language: lang, key: figId, ...rest };
      if (f.data.kind === 'image' && image) doc.image = { _type: 'image', asset: { _type: 'reference', _ref: await uploadImage(image) } };
      docs.push(doc);
    }

    for (const c of entries('chapters', lang)) {
      const { figures = [], ...rest } = c.data;
      docs.push({
        _id: `chapter-${lang}-${c.slug}`,
        _type: 'chapter',
        language: lang,
        key: c.slug,
        ...rest,
        body: toBlocks(c.body),
        figures: (figures as string[]).map((id) => ({ _type: 'reference', _key: key(), _ref: `figure-${lang}-${id}` })),
      });
    }

    for (const h of entries('headlines', lang)) {
      const { chapter, ...rest } = h.data;
      docs.push({
        _id: `headline-${lang}-${h.slug}`,
        _type: 'headline',
        language: lang,
        key: h.slug,
        ...rest,
        body: toBlocks(h.body),
        chapter: { _type: 'reference', _ref: `chapter-${lang}-${chapter}` },
      });
    }

    for (const q of entries('faq', lang)) {
      docs.push({ _id: `faq-${lang}-${q.slug}`, _type: 'faq', language: lang, key: q.slug, ...q.data, body: toBlocks(q.body) });
    }
  }

  // Referenced documents first (figures → chapters → headlines) inside one transaction.
  const order = ['figure', 'report', 'faq', 'chapter', 'headline'];
  docs.sort((a, b) => order.indexOf(a._type) - order.indexOf(b._type));
  const tx = client.transaction();
  docs.forEach((d) => tx.createOrReplace(d));
  await tx.commit({ visibility: 'sync' });

  const counts = docs.reduce<Record<string, number>>((m, d) => ((m[d._type] = (m[d._type] ?? 0) + 1), m), {});
  console.log('Imported', docs.length, 'documents:', counts);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
