import type { APIRoute } from 'astro';
import {
  formatRawMarkdown,
  getSortedDocs,
  normalizeDocId,
  type DocEntry,
} from '../../lib/docs-catalog';

export async function getStaticPaths() {
  const entries = await getSortedDocs();
  return entries.map((entry) => ({
    params: { slug: normalizeDocId(entry.id) },
    props: { entry },
  }));
}

export const GET: APIRoute = ({ props, site }) => {
  const { entry } = props as { entry: DocEntry };
  const body = formatRawMarkdown(entry, site?.origin);
  return new Response(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
};
