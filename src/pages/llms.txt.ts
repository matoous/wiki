import { getAllPages } from "@lib/wiki";
import type { APIRoute } from "astro";

export const GET: APIRoute = async ({ site }) => {
  const pages = await getAllPages();
  const lines = [
    "# Mat's Wiki",
    "",
    "> Personal notes and links on programming, design, science, and everyday life.",
    "",
    "## Articles",
    "",
  ];

  for (const page of pages.sort((a, b) => a.route.localeCompare(b.route))) {
    const title = page.breadcrumbs
      .map((item) => item.title.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"))
      .join(" / ");
    const url = new URL(`${page.route}index.md`, site);
    lines.push(`- [${title}](${url})`);
  }

  return new Response(`${lines.join("\n")}\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
