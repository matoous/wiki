# Wiki

👋 Welcome to my personal Wiki/Knowledge base.

This Wiki is heavily inspired by [this one](https://wiki.nikitavoloboev.xyz/) by [Nikita Voloboev](https://nikitavoloboev.xyz/) and I strongly recommend you take a look at it as I still find it incomprehensible how much information, links and most importantly knowledge can one collect over the time.

Small disclaimer before you hop in: my technical writing skills are still severely lacking, please excuse that while I work on it.

## Purpose

This wiki server several purposes, some personal, some public:

- I like to read a lot and I sadly forgot a lot, by putting what I read into a few quick summarizing lines and link to the source I make sure that I can search and refresh my knowledge
- [Wiki is a great automatic responder, instead of crafting fresh response to each request/question I get I can point friends to what I have already written or found out on the subject](https://review.firstround.com/the-engineering-leader's-guide-to-crafting-a-personal-brand-that-stands-out-from-the-crowd)
- This wiki also serves as a great resource of materials for blog posts
- And also as a cheat sheet to various tools and languages

## Approach

- I don't put _everything_ I read hear, instead, I subjectively select things that I find worth it
- I always try to summarize the content of the link to provide additional context without the necessity to revisit the whole article when coming back to various topics

## Usage

- If you are reading this at [wiki.dzx.cz](https://wiki.dzx.cz/) you can easily use the navigation bar at the side to explore the wiki or the search bar in the top right corner to search for specific things
- Locally I prefer to use [ag](https://github.com/ggreer/the_silver_searcher) and search for keywords when looking for something, [Nikita Voloboev uses Alfred workflow](https://wiki.nikitavoloboev.xyz/#using-the-wiki-well) which seems like a great solution too. It's up to you 🤷
- I build the structure on the fly as I add more links and text thus the wiki is still quite messy in that sense

### Organizing notes

The sidebar follows the folders. Use `topic.md` for a single page and `topic/index.md` when the topic has subpages. A folder without an index groups its children in the sidebar. Keep each note in one place and link to it from related pages.

### Building the static site

Use Node.js 24 and npm 10 or 11, as in CI.
Astro renders the Markdown files into `dist/`, then Pagefind indexes the generated pages.

```fish
npm ci --ignore-scripts
npm run build
```

### Checking links

After building the site, run these checks with [Lychee 0.25.0](https://github.com/lycheeverse/lychee/releases/tag/lychee-v0.25.0) on your PATH.

```fish
npm run check:links
npm run check:links:external
```

The first command checks local files and anchors offline. A broken internal link fails CI.
The second checks external URLs and prints Lychee's Markdown report. Lychee skips private addresses and unsupported sites such as Twitter.

On pull requests, CI compares the rendered site with the base commit and reports new external link failures in the Actions summary. These failures do not block merging.
Every Monday at 05:23 UTC, the weekly workflow checks external links and updates a GitHub issue with the same report.

### Reading the wiki as Markdown

Every article has an `index.md` file. [Browse the Markdown index](/llms.txt) or request Markdown at an article's usual URL.

```fish
curl -H 'Accept: text/markdown' https://wiki.dzx.cz/technology/programming/
```

Use `npm run preview` after building to test content negotiation locally. The Astro dev server serves the direct Markdown URLs.

## Deploying to Cloudflare

The [Cloudflare CLI](https://developers.cloudflare.com/cf/) deploys the `wiki` Worker on `workers.dev` and `wiki.dzx.cz`. Worker settings live in `cloudflare.config.ts`.

Cloudflare Workers Builds stores the build and deploy commands separately for each branch trigger. Both deploy scripts use the Vite build output so the Worker that serves Markdown ships with the static files. Passing `dist` to `cf` selects an assets-only deployment and fails when a Worker entrypoint is configured.

| Branch | Build command | Deploy command |
| --- | --- | --- |
| `main` | `npm run build` | `npm run deploy:production` |
| Other branches | `npm run build` | `npm run deploy:preview` |

GitHub Actions runs both deploy scripts with `--dry-run`. Only the production command changes live traffic.

You can rebuild the site and check the deployment without signing in or uploading files.

```fish
npm run deploy -- --dry-run
```

To publish manually, sign in with `cf` once and run the deploy script.

```fish
npx cf auth login
npm run deploy
```
