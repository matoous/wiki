import { getWikiPaths, type WikiPage } from "@lib/wiki";
import type { APIRoute } from "astro";

export const getStaticPaths = getWikiPaths;

export const GET: APIRoute<{ page: WikiPage }> = ({ props }) =>
  new Response(props.page.entry.body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
