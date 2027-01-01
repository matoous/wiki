import Negotiator from "negotiator";

type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
};

const html = "text/html; charset=utf-8";
const markdown = "text/markdown; charset=utf-8";

export default {
  async fetch(request: Request, { ASSETS }: Env): Promise<Response> {
    const url = new URL(request.url);
    if (
      !url.pathname.endsWith("/") ||
      !["GET", "HEAD"].includes(request.method)
    ) {
      return ASSETS.fetch(request);
    }

    const accept = request.headers.get("Accept") ?? "";
    const wantsMarkdown =
      accept.toLowerCase().includes("text/markdown") &&
      new Negotiator({ headers: { accept } }).mediaType([html, markdown]) ===
        markdown;
    if (wantsMarkdown) {
      url.pathname += "index.md";
    }

    const asset = await ASSETS.fetch(
      wantsMarkdown ? new Request(url, request) : request,
    );
    if (!asset.ok && asset.status !== 304) {
      return asset;
    }

    const response = new Response(asset.body, asset);
    response.headers.append("Vary", "Accept");
    response.headers.append(
      "Link",
      '</llms.txt>; rel="describedby"; type="text/plain"',
    );
    if (wantsMarkdown) {
      response.headers.set("Content-Type", markdown);
    } else {
      response.headers.append(
        "Link",
        '<index.md>; rel="alternate"; type="text/markdown"',
      );
    }
    return response;
  },
};
