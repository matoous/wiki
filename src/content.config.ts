import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const wiki = defineCollection({
  loader: glob({
    base: ".",
    generateId: ({ entry }) => entry.replace(/\.md$/u, ""),
    pattern: [
      "README.md",
      "{arts,culture,knowledge,life,miscellaneous,technology,work}/**/*.md",
    ],
  }),
  schema: z.looseObject({
    title: z.string().optional(),
  }),
});

export const collections = { wiki };
