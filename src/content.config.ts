import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const docs = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/docs' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    group: z.enum(['guide', 'creator', 'ai', 'architecture']),
    order: z.number().default(100),
    audience: z
      .array(z.enum(['player', 'creator', 'ai', 'contributor']))
      .default(['player']),
    aiReady: z.boolean().default(false),
    status: z.enum(['ready', 'draft']).default('ready'),
    updatedAt: z.string().optional(),
  }),
});

export const collections = { docs };
