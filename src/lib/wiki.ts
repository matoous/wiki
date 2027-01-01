import { type CollectionEntry, getCollection } from "astro:content";

export type WikiPage = {
  entry: CollectionEntry<"wiki">;
  route: string;
  title: string;
  excerpt: string;
  breadcrumbs: BreadcrumbItem[];
  navigation: WikiNode[];
};

export type BreadcrumbItem = {
  path: string;
  title: string;
  route?: string;
};

export type WikiNode = BreadcrumbItem & {
  children: WikiNode[];
};

export async function getWikiPaths() {
  const pages = await getAllPages();
  return pages.map((page) => ({
    params: { slug: page.route === "/" ? undefined : page.route.slice(1, -1) },
    props: { page },
  }));
}

export async function getAllPages(): Promise<WikiPage[]> {
  const pages = (await getCollection("wiki")).map((entry) => ({
    entry,
    route: entryIdToRoute(entry.id),
    title: extractTitle(entry.body ?? "", entry.data.title, entry.id),
    excerpt: extractExcerpt(entry.body ?? ""),
  }));
  const byRoute = new Map(pages.map((page) => [page.route, page]));
  const home = byRoute.get("/");
  if (!home) {
    throw new Error("Missing wiki homepage for route: /");
  }

  const navigation: WikiNode[] = [];
  const result = pages.map((page) => {
    const breadcrumbs: BreadcrumbItem[] = [
      { path: "/", title: home.title, route: "/" },
    ];
    let siblings = navigation;
    let path = "/";

    for (const segment of page.route.split("/").filter(Boolean)) {
      path += `${segment}/`;
      let node = siblings.find((item) => item.path === path);
      if (!node) {
        // Some folders use a namesake page (reading/reading.md) instead of index.md.
        const target = byRoute.get(path) ?? byRoute.get(`${path}${segment}/`);
        node = {
          path,
          title: target?.title ?? humanizeId(segment),
          route: target?.route,
          children: [],
        };
        siblings.push(node);
      }

      breadcrumbs.push(node);
      if (node.route === page.route) {
        break;
      }
      siblings = node.children;
    }

    return { ...page, breadcrumbs, navigation };
  });

  sortNavigation(navigation);
  return result;
}

function sortNavigation(nodes: WikiNode[]) {
  nodes.sort((left, right) => left.title.localeCompare(right.title));
  for (const node of nodes) {
    sortNavigation(node.children);
  }
}

function entryIdToRoute(id: string): string {
  const normalized = id.replace(/\\/gu, "/");

  if (/^(?:index|readme)$/iu.test(normalized)) {
    return "/";
  }

  if (/\/(?:index|readme)$/iu.test(normalized)) {
    return `/${normalized.replace(/\/(?:index|readme)$/iu, "")}/`;
  }

  return `/${normalized}/`;
}

function extractTitle(
  content: string,
  frontmatterTitle: unknown,
  entryId: string,
): string {
  if (typeof frontmatterTitle === "string" && frontmatterTitle.trim()) {
    return frontmatterTitle.trim();
  }

  const match = content.match(/^#\s+(.+)$/mu);
  if (match?.[1]) {
    return match[1].trim();
  }

  return humanizeId(entryId);
}

function humanizeId(entryId: string): string {
  const fileName = entryId.split("/").at(-1) ?? entryId;
  return fileName
    .replace(/[-_]+/gu, " ")
    .replace(/\b\w/gu, (char) => char.toUpperCase());
}

function extractExcerpt(content: string): string {
  const cleaned = content
    .replace(/^---[\s\S]*?---$/mu, "")
    .replace(/^#.*$/gmu, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/gu, "$1")
    .replace(/[*_`>#-]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();

  return cleaned.slice(0, 180);
}
