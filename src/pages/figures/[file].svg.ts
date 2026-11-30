import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { lineChartSvg, loadSeries } from '../../lib/chart';
import { useTranslations, type Lang } from '../../i18n/ui';

export async function getStaticPaths() {
  const figs = (await getCollection('figures')).filter((f) => f.data.kind === 'chart' && f.data.data);
  return figs.map((f) => {
    const lang = f.id.split('/')[0] as Lang;
    return { params: { file: `${f.data.figId}-${lang}` }, props: { lang, fig: f.data } };
  });
}

export const GET: APIRoute = ({ props }) => {
  const { lang, fig } = props as { lang: Lang; fig: { title: string; alt: string; data: string; figId: string } };
  const t = useTranslations(lang);
  const svg = lineChartSvg(loadSeries(fig.data), { xAxis: t('chart.yearAxis'), yAxis: t('chart.valueAxis'), title: fig.title, desc: fig.alt }, lang, `${fig.figId}-dl`);
  return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml' } });
};
