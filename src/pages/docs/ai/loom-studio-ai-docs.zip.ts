import type { APIRoute } from 'astro';
import {
  buildAiIndexMarkdown,
  formatRawMarkdown,
  getSortedDocs,
  normalizeDocId,
} from '../../../lib/docs-catalog';
import { buildZipArchive, type ZipEntryInput } from '../../../lib/zip-builder';

export const GET: APIRoute = async ({ site }) => {
  const entries = await getSortedDocs();
  const aiEntries = entries.filter((entry) => entry.data.aiReady);
  const origin = site?.origin ?? 'https://loomstudio.pages.dev';

  const zipFiles: ZipEntryInput[] = [
    {
      name: 'loom-studio-ai-docs/README-AI-INDEX.md',
      content: buildAiIndexMarkdown(entries, origin),
    },
    ...aiEntries.map((entry) => {
      const slug = normalizeDocId(entry.id);
      return {
        name: `loom-studio-ai-docs/${slug}.md`,
        content: formatRawMarkdown(entry, origin),
      };
    }),
  ];

  const archive = buildZipArchive(zipFiles);
  return new Response(Buffer.from(archive), {
    headers: {
      'Content-Type': 'application/zip',
      'Content-Disposition': 'attachment; filename="loom-studio-ai-docs.zip"',
    },
  });
};
