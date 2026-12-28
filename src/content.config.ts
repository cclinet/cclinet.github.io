import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { defineCollection } from "astro:content";

import { ALLOWED_TAGS, BLOG_SECTIONS } from "@/config/content";

const blogSchema = z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  draft: z.boolean().optional(),
  tags: z.array(z.enum(ALLOWED_TAGS)).optional(),
  section: z.enum(BLOG_SECTIONS),
});

const blog = defineCollection({
  // Load data from Markdown files on disk
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/data/blog" }),
  schema: blogSchema,
});

const about = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/data/about" }),
  schema: z.object({
    heading: z.string(),
  }),
});

export const collections = { blog, about };
