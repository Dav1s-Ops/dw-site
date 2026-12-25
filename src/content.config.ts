import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';
import { CATEGORY_KEYS } from './lib/categories';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/posts' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string().max(200).optional(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      status: z.enum(['draft', 'published']).default('published'),
      categories: z.array(z.enum(CATEGORY_KEYS)).min(1, 'Everypost needs atleast 1 category'),
      tags: z.array(z.string()).min(1, 'Every post needs atleast 1 tag'),
      cover: image().optional(),
    }),
});

const work = defineCollection({
  loader: file('src/data/work.yaml'),
  schema: z.object({
    code: z.string(),
    title: z.string(),
    company: z.string(),
    website: z.url().optional(),
    start: z.coerce.date(),
    end: z.coerce.date().optional(),
    edu: z.boolean().default(false),
    side: z.boolean().default(false), // neither audio nor software: shown in yellow
    summary: z.string(),
    stack: z.array(z.string()).default([]),
  }),
});

const projects = defineCollection({
  loader: file('src/data/projects.yaml'),
  schema: ({ image }) =>
    z.object({
      order: z.number(),
      code: z.string(),
      title: z.string(),
      clearance: z.enum(['open', 'classified', 'archive', 'dev']),
      tag: z.string(),
      initials: z.string().optional(),
      stamp: z.string().optional(),
      image: image().optional(),
      origin: z.string(),
      role: z.string(),
      status: z.string(),
      source: z.string().optional(),
      brief: z.string(),
      topics: z.array(z.string()).default([]),
      stack: z.array(z.string()),
      links: z.array(z.object({ label: z.string(), href: z.url() })).default([]),
      lock: z.string().optional(),
    }),
});

export const collections = { posts, projects, work };
