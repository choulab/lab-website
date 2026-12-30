import { defineCollection, reference } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// These schemas check every content file when the site is built. A bad date or a
// missing photo stops the build, and the live site stays as it was.

const md = (dir: string) => glob({ pattern: "*.md", base: `./src/content/${dir}` });

const news = defineCollection({
  loader: md("news"),
  schema: ({ image }) =>
    z.object({
      title: z.string(), // the headline; links go inside it: "Leo wins the [Prize](https://...)"
      date: z.coerce.date(),
      // "news" puts the post on News, and on the home page while recent; "lab-life" puts it in the photo grid on Team.
      categories: z.array(z.enum(["news", "lab-life"])).min(1),
      cover: image().optional(), // the photo shown on the site
      photos: z.array(image()).default([]), // kept with the post, not shown
      // How the small photo is cropped. Set it if the automatic crop cuts someone off.
      crop: z.enum(["attention", "centre", "top", "bottom"]).default("attention"),
      // Longest side of the enlarged photo. Use 600 if the photo shows unpublished data.
      photoLimit: z.number().default(1600),
    }),
});

const people = defineCollection({
  loader: md("people"),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        status: z.enum(["current", "alumni"]),
        pi: z.boolean().default(false),
        role: z.string().optional(), // current members, e.g. "PhD student"
        position: z.string().optional(), // PI card only
        cardBio: z.array(z.string()).default([]), // PI card only: a short bio, one item per paragraph
        start: z.string().optional(), // "Sep 2026"
        degree: z.string().optional(), // alumni
        end: z.string().optional(), // alumni: "2025" or "Jan 2025"
        now: z.string().optional(), // alumni: position after the lab
        note: z.string().optional(), // e.g. co-supervision
        photo: image().optional(),
        interests: z.array(z.string()).default([]),
        education: z.array(z.object({ degree: z.string(), institution: z.string(), year: z.number() })).default([]),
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
        // Every spelling of this person's name in author lists. Links papers to their page.
        citedAs: z.array(z.string()).default([]),
      })
      .refine((p) => p.status === "alumni" || (p.role && p.photo), "Current members need a role and a photo")
      .refine((p) => p.status === "current" || /\b20\d\d$/.test(p.end ?? ""), 'Alumni need an end date, such as "2025" or "Jan 2025"'),
});

const publications = defineCollection({
  loader: md("publications"),
  schema: z.object({
    type: z.enum(["preprint", "primary", "review", "editorial"]),
    title: z.string(),
    authors: z.array(z.string()),
    coFirst: z.array(z.string()).default([]),
    corresponding: z.array(z.string()).default([]),
    journal: z.string(),
    citation: z.string().optional(), // year, volume (issue), pages
    date: z.coerce.date(), // first online; sets the order, the number and the year group
    doi: z.string(),
    preprint: z.url().optional(), // link to the preprint of a published paper
  }),
});

const research = defineCollection({
  loader: md("research"),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    summary: z.string(), // the line under the icon on the home page
  }),
});

const projects = defineCollection({
  loader: md("projects"),
  schema: ({ image }) =>
    z.object({
      title: z.string(), // the heading on the page
      panel: z.string().optional(), // a shorter name for the left panel
      formerly: z.string().optional(), // an old bookmark that should still lead here
      area: reference("research"),
      order: z.number(),
      figure: image().optional(),
      caption: z.string().optional(),
    }),
});

export const collections = { news, people, publications, research, projects };
