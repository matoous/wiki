import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { preview } from "vite";

test("the built wiki serves HTML and Markdown", async (t) => {
  const server = await preview({
    logLevel: "error",
    preview: { host: "127.0.0.1", port: 0 },
  });
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.httpServer.address().port}`;
  const get = (path, accept = "*/*") =>
    fetch(origin + path, { headers: { accept } });

  const index = await (await get("/llms.txt")).text();
  const robots = await (await get("/robots.txt")).text();
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Content-Signal: search=yes$/m);
  assert.match(
    robots,
    /^Sitemap: https:\/\/wiki\.dzx\.cz\/sitemap-index\.xml$/m,
  );

  const articles = globSync("**/index.html", { cwd: "dist" });
  assert(articles.includes("index.html"));
  for (const file of articles) {
    const path = `/${file.replace(/index\.html$/, "")}`;
    const response = await get(path, "text/markdown");
    assert.equal(response.status, 200, path);
    assert.match(response.headers.get("content-type"), /^text\/markdown\b/);
    assert.match(response.headers.get("vary"), /Accept/i);
    const body = await response.text();
    assert(body.trim(), path);
    assert.equal(body, readFileSync(`dist${path}index.md`, "utf8"), path);
    assert(
      index.includes(`(https://wiki.dzx.cz${encodeURI(path)}index.md)`),
      path,
    );
  }

  for (const accept of [
    "*/*",
    "text/markdown;q=0",
    "text/html, text/markdown;q=0.5",
  ]) {
    const html = await get("/", accept);
    assert.match(html.headers.get("content-type"), /^text\/html\b/);
    assert.match(html.headers.get("vary"), /Accept/i);
    assert.match(
      html.headers.get("link"),
      /rel="alternate"; type="text\/markdown"/,
    );
    await html.body.cancel();
  }

  const direct = await get("/index.md");
  assert.match(direct.headers.get("content-type"), /^text\/markdown\b/);
  assert.equal(
    (await direct.text()).trimEnd(),
    readFileSync("README.md", "utf8").trimEnd(),
  );
  const head = await fetch(`${origin}/`, {
    method: "HEAD",
    headers: { accept: "text/html;q=0.5, text/markdown" },
  });
  assert.match(head.headers.get("content-type"), /^text\/markdown\b/);
  assert.equal(head.headers.get("etag"), direct.headers.get("etag"));
  assert.equal((await get("/missing-page/", "text/markdown")).status, 404);
});
