import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/index.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      slug: z.string(),
      date: z.coerce.date(),
      updated: z.coerce.date().optional(),
      author: z.string().default('Ahmed Afaal'),
      lang: z.enum(['en', 'dv']).default('en'),
      category: z.string(),
      categoryLabel: z.string().optional(),
      translationOf: z.string().optional(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverCaption: z.string().optional(),
      oldUrl: z.string().url().optional(),
      comments: z.boolean().default(true),
      audio: z.string().optional(),
      video: z.string().optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = { posts };
