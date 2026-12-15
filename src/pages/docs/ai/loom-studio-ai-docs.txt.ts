import type { APIRoute } from 'astro';
import {
  buildAiIndexMarkdown,
  formatRawMarkdown,
  getSortedDocs,
  normalizeDocId,
} from '../../../lib/docs-catalog';

export const GET: APIRoute = async ({ site }) => {
  const entries = await getSortedDocs();
  const aiEntries = entries.filter((entry) => entry.data.aiReady);
  const origin = site?.origin ?? 'https://loomstudio.pages.dev';

  const sections: string[] = [
    buildAiIndexMarkdown(entries, origin).trim(),
    ...aiEntries.map((entry) => {
      const slug = normalizeDocId(entry.id);
      return [
        '',
        '================================================================================',
        `FILE: /docs/${slug}.md`,
        '================================================================================',
        '',
        formatRawMarkdown(entry, origin).trim(),
      ].join('\n');
    }),
  ];

  const bundle = `${sections.join('\n\n')}\n`;
  return new Response(bundle, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': 'attachment; filename="loom-studio-ai-docs.txt"',
    },
  });
};
