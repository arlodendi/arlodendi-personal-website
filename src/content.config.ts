// Schemas for every content file: a typo or missing field fails the build, not the live site.
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const profile = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/profile' }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      headline: z.string(),
      location: z.string(),
      photo: image().optional(),
      skills: z.array(z.string()).default([]),
      experience: z
        .array(
          z.object({
            role: z.string(),
            org: z.string(),
            start: z.string(),
            end: z.string().optional(),
            summary: z.string().optional(),
          }),
        )
        .default([]),
      education: z
        .array(
          z.object({
            school: z.string(),
            logo: image().optional(),
            programme: z.string().optional(),
            start: z.string().optional(),
            end: z.string().optional(),
          }),
        )
        .default([]),
      training: z
        .array(
          z.object({
            org: z.string(),
            programme: z.string().optional(),
            start: z.string().optional(),
            end: z.string().optional(),
          }),
        )
        .default([]),
      certifications: z
        .array(z.object({ name: z.string(), issuer: z.string(), year: z.string().optional() }))
        .default([]),
      statement: z.string().optional(), // big line above the bio paragraph
      closing: z.string().optional(), // big line above the contact buttons
      links: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    }),
});

const portfolio = defineCollection({
  loader: glob({ pattern: '*/index.md', base: './src/content/portfolio' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string().optional(),
      date: z.coerce.date(), // newest first; same date keeps the folders' order (01-, 02-…)
      cover: image(),
      tags: z.array(z.string()).default([]),
      link: z.string().url().optional(), // shown in the About pop-up
      draft: z.boolean().default(true),
    }),
});

export const collections = { profile, portfolio };
