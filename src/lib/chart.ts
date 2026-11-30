import gistemp from '../data/gistemp-annual.csv?raw';

export type Point = { x: number; y: number };

const datasets: Record<string, string> = { 'gistemp-annual': gistemp };

export function loadSeries(name: string): Point[] {
  const raw = datasets[name];
  if (!raw) throw new Error(`Unknown dataset "${name}"`);
  return raw
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [x, y] = line.split(',');
      return { x: Number(x), y: Number(y) };
    })
    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
}

export function datasetCsv(name: string) {
  return datasets[name];
}

type Labels = { xAxis: string; yAxis: string; title: string; desc: string };

const fmt = (n: number, lang: 'en' | 'ar') =>
  new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { maximumFractionDigits: 1, signDisplay: 'exceptZero' }).format(n);
const yr = (n: number, lang: 'en' | 'ar') => new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { useGrouping: false }).format(n);

/**
 * Build-time SVG line chart. No client JS. Time always runs left → right
 * (also in Arabic), labels are translated. Colours use the site tokens.
 */
export function lineChartSvg(points: Point[], labels: Labels, lang: 'en' | 'ar', idBase: string) {
  const W = 760, H = 380;
  const m = { top: 24, right: 24, bottom: 52, left: 64 };
  const iw = W - m.left - m.right, ih = H - m.top - m.bottom;
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const x0 = Math.min(...xs), x1 = Math.max(...xs);
  const y0 = Math.floor(Math.min(...ys) * 2) / 2, y1 = Math.ceil(Math.max(...ys) * 2) / 2;
  const sx = (x: number) => m.left + ((x - x0) / (x1 - x0)) * iw;
  const sy = (y: number) => m.top + (1 - (y - y0) / (y1 - y0)) * ih;

  const yTicks: number[] = [];
  for (let v = y0; v <= y1 + 1e-9; v += 0.5) yTicks.push(Math.round(v * 10) / 10);
  const xTicks: number[] = [];
  for (let v = Math.ceil(x0 / 20) * 20; v <= x1; v += 20) xTicks.push(v);

  const path = points.map((p, i) => `${i ? 'L' : 'M'}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join('');
  const last = points[points.length - 1];
  const peak = points.reduce((a, b) => (b.y > a.y ? b : a));
  const font = lang === 'ar' ? "'IBM Plex Sans Arabic', sans-serif" : "'IBM Plex Sans', sans-serif";

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${idBase}-t ${idBase}-d" font-family="${font}" direction="ltr">
<title id="${idBase}-t">${labels.title}</title>
<desc id="${idBase}-d">${labels.desc}</desc>
<rect width="${W}" height="${H}" fill="#ffffff"/>
${yTicks
  .map(
    (v) =>
      `<line x1="${m.left}" x2="${W - m.right}" y1="${sy(v)}" y2="${sy(v)}" stroke="${v === 0 ? '#475a6b' : '#dbe3ea'}" stroke-width="${v === 0 ? 1.2 : 1}"/><text x="${m.left - 10}" y="${sy(v) + 4}" text-anchor="end" font-size="13" fill="#475a6b">${fmt(v, lang)}</text>`
  )
  .join('')}
${xTicks.map((v) => `<text x="${sx(v)}" y="${H - m.bottom + 22}" text-anchor="middle" font-size="13" fill="#475a6b">${yr(v, lang)}</text>`).join('')}
<path class="chart-line" pathLength="1" d="${path}" fill="none" stroke="#b3380f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
<circle class="chart-peak" cx="${sx(peak.x)}" cy="${sy(peak.y)}" r="4.5" fill="#b3380f"/>
<text class="chart-peak" x="${sx(peak.x) - 8}" y="${sy(peak.y) - 10}" text-anchor="end" font-size="13" font-weight="600" fill="#0b1f30">${yr(peak.x, lang)}: ${fmt(peak.y, lang)}°</text>
<text x="${m.left + iw / 2}" y="${H - 8}" text-anchor="middle" font-size="13" fill="#0b1f30">${labels.xAxis}</text>
<text transform="translate(16 ${m.top + ih / 2}) rotate(-90)" text-anchor="middle" font-size="13" fill="#0b1f30">${labels.yAxis}</text>
<desc>Last value ${last.x}: ${last.y}</desc>
</svg>`;
}
