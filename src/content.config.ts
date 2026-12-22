import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// These schemas check every content file at build time. A typo in a field name's
// value (a bad date, a missing photo) fails the build instead of reaching the site.

const news = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/news" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      date: z.coerce.date(),
      // "news" posts appear on the home page; "lab-life" posts on the Lab life page.
      categories: z.array(z.enum(["news", "lab-life"])).min(1),
      cover: image().optional(),
      photos: z.array(image()).default([]),
    }),
});

const people = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/people" }),
  schema: ({ image }) =>
    z.object({
      name: z.string(),
      status: z.enum(["current", "alumni"]),
      pi: z.boolean().default(false),
      role: z.string(),
      now: z.string().optional(), // alumni: current position
      note: z.string().optional(), // e.g. co-supervision
      photo: image().optional(),
      interests: z.array(z.string()).default([]),
      education: z
        .array(z.object({ degree: z.string(), institution: z.string(), year: z.number() }))
        .default([]),
      links: z
        .object({
          email: z.email().optional(),
          scholar: z.url().optional(),
          orcid: z.url().optional(),
          linkedin: z.url().optional(),
          twitter: z.url().optional(),
          github: z.url().optional(),
          website: z.url().optional(),
        })
        .default({}),
      // How this person is written in author lists, e.g. "Tseng CY". Links papers to people.
      citedAs: z.array(z.string()).default([]),
    }),
});

const publications = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/publications" }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    coFirst: z.array(z.string()).default([]),
    corresponding: z.array(z.string()).default([]),
    journal: z.string(),
    citation: z.string().optional(), // year, volume (issue), pages
    date: z.coerce.date(), // first online date; sets the order
    doi: z.string().optional(),
    url: z.url().optional(),
    preprint: z.url().optional(),
    type: z.enum(["article", "review"]).default("article"),
    note: z.string().optional(),
    draft: z.boolean().default(false), // drafts are never published
  }),
});

const research = defineCollection({
  loader: glob({ pattern: "*.md", base: "./src/content/research" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      theme: z.enum(["therapeutics", "analytics"]),
      topic: z.string(),
      order: z.number(),
      image: image(),
    }),
});

export const collections = { news, people, publications, research };
