import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Portfolio entries live in src/content/work as Markdown files.
// status tells visitors honestly what each entry is:
//   client  = commissioned work with permission to share
//   concept = a self-initiated concept, not client work
//   open    = an open slot we are looking to fill (e.g. a charity pilot)
//   studio  = Grade UP's own work (e.g. this brand)
const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    status: z.enum(['client', 'concept', 'open', 'studio']),
    category: z.enum(['Charities & community', 'Website redesign', 'Customer journeys', 'Brand & digital design', 'Marketing & communication']),
    sector: z.string(),
    pillars: z.array(z.enum(['Discover', 'Experience', 'Design', 'Growth'])),
    glyph: z.string().optional(),
    order: z.number().default(10),
    colour: z.enum(['forest', 'sage', 'charcoal', 'ivory', 'orange']).default('sage'),
  }),
});

export const collections = { work };
