import type { APIRoute } from 'astro';
import { buildAiIndexMarkdown, getSortedDocs } from '../../../lib/docs-catalog';

export const GET: APIRoute = async ({ site }) => {
  const entries = await getSortedDocs();
  const body = buildAiIndexMarkdown(entries, site?.origin);
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
