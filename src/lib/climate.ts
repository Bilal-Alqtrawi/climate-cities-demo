import { loadSeries, type Point } from './chart';

/** Build-time summaries of the GISTEMP annual series. */
export const series = loadSeries('gistemp-annual');
export const latest = series[series.length - 1];
export const record = series.reduce((a, b) => (b.y > a.y ? b : a));
export const recentInTop10 = [...series]
  .sort((a, b) => b.y - a.y)
  .slice(0, 10)
  .filter((p) => p.x > latest.x - 10).length;

export const periods = [
  [series[0].x, 1939],
  [1940, 1979],
  [1980, latest.x],
].map(([from, to]) => {
  const pts = series.filter((p) => p.x >= from && p.x <= to);
  return { from, to, mean: pts.reduce((s, p) => s + p.y, 0) / pts.length };
});

// Diverging blue → red ramp (ColorBrewer RdBu family), as used by warming stripes.
const cool = ['#deebf7', '#c6dbef', '#9ecae1', '#6baed6', '#4292c6', '#2171b5', '#08519c'];
const warm = ['#fee0d2', '#fcbba1', '#fc9272', '#fb6a4a', '#ef3b2c', '#cb181d', '#a50f15', '#7f0a10'];
const coldest = Math.min(...series.map((p) => p.y));

export function stripeColor({ y }: Point) {
  const ramp = y < 0 ? cool : warm;
  const share = y < 0 ? y / coldest : y / record.y;
  return ramp[Math.min(ramp.length - 1, Math.floor(share * ramp.length))];
}
