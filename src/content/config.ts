import { defineCollection, z } from 'astro:content';

const blogCollection = defineCollection({
  // Type-check frontmatter using a schema
  schema: z.object({
    title: z.string(),
    description: z.string(),
    // Transform string to Date object
    publishDate: z.string().transform((str) => new Date(str)),
    heroImage: z.string().optional(),
  }),
});

export const collections = {
  'blog': blogCollection,
};
