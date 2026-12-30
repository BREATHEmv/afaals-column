import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/index.md', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // series posts: "Series | Part 1: Title" shows as two lines, split at the first colon
      seriesTitle: z.boolean().default(false),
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
      // CSS object-position for cropped covers, e.g. 'left center' to keep text on the left.
      coverPosition: z.string().optional(),
      // false shows the whole cover on the article page (for pictures with text in them).
      coverCrop: z.boolean().default(true),
      coverOnPage: z.boolean().default(true),
      oldUrl: z.string().url().optional(),
      comments: z.boolean().default(true),
      // Comments carried over from the old WordPress site, shown as they were.
      oldComments: z
        .array(z.object({ name: z.string(), date: z.coerce.date(), body: z.string() }))
        .default([]),
      // Reads counted on the old WordPress site; added to the live count on the page.
      oldViews: z.number().int().nonnegative().default(0),
      audio: z.string().optional(),
      video: z.string().optional(),
      draft: z.boolean().default(false),
      // Put this article on the homepage cover instead of the newest one.
      featured: z.boolean().default(false),
      excerpt: z.string().optional(),
    }),
});

export const collections = { posts };
