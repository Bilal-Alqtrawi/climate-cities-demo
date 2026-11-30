import type { APIRoute } from 'astro';
import { datasetCsv } from '../../lib/chart';

export const getStaticPaths = () => [{ params: { name: 'gistemp-annual' } }];

export const GET: APIRoute = ({ params }) =>
  new Response(datasetCsv(params.name!), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
