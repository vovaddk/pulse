import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { IndexHtmlTransformContext, Plugin, ResolvedConfig } from 'vite';
import { ARTISTS, artistBySlug, dayById } from '../src/data/festival.ts';
import * as blocks from '../src/render/blocks.ts';

type Blocks = typeof blocks;

/**
 * A small static-site layer on top of Vite's MPA mode:
 *
 * 1. `<!-- @include header -->` pulls in `partials/header.html`.
 * 2. `<!-- @render name -->` inlines HTML rendered from the festival data at build time,
 *    so every page ships its real content in the first byte (no client rendering, no CLS).
 * 3. `<op>text</op>` becomes overprinted text (key plate + two misregistered ink plates).
 * 4. `%BASE%` becomes the configured base path, so links work under `/pulse/` on Pages.
 * 5. `data-nav="x"` gets `aria-current="page"` when `<body data-page="x">` matches.
 * 6. One real HTML file per artist (`/artist/<slug>/index.html`) is emitted from the artist
 *    template, with its own title, description and day theme. The dev server rewrites those
 *    URLs to the template and renders the right artist on the fly.
 */

const ROOT = resolve(import.meta.dirname, '..');
const PARTIALS = resolve(ROOT, 'partials');
const RENDER_SRC = resolve(ROOT, 'src/render');
const DATA_SRC = resolve(ROOT, 'src/data');
/** In dev, re-import the renderers on every request so edits show up without a restart. */
const freshBlocks = async (): Promise<Blocks> =>
  import(`${pathToFileURL(resolve(RENDER_SRC, 'blocks.ts')).href}?t=${Date.now()}`) as Promise<Blocks>;
const INCLUDE = /<!--\s*@include\s+([\w-]+)\s*-->/g;
const RENDER = /<!--\s*@render\s+([\w-]+)\s*-->/g;
const OP = /<op(?: class="([^"]*)")?>([^<]*)<\/op>/g;
const ARTIST_SLOT = '<!-- @render artist -->';

const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

function includePartials(html: string, depth = 0): string {
  if (depth > 4) throw new Error('pulse-html: include depth exceeded');
  return html.replace(INCLUDE, (_, name: string) =>
    includePartials(readFileSync(resolve(PARTIALS, `${name}.html`), 'utf8'), depth + 1),
  );
}

function markCurrentNav(html: string): string {
  const page = /<body[^>]*data-page="([\w-]+)"/.exec(html)?.[1];
  if (!page) return html;
  return html.replaceAll(`data-nav="${page}"`, `data-nav="${page}" aria-current="page"`);
}

export function artistPageHtml(template: string, slug: string, base: string, R: Blocks = blocks): string {
  const a = artistBySlug(slug);
  if (!a) return template;
  const day = dayById(a.day);
  const title = `${a.name} · ${day.name} at PULSE 2027 (fictional festival)`;
  const description = `${a.name} (${a.from}) plays ${day.name} ${day.date}, ${a.start}–${a.end}. ${a.bio}`;
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace('data-day="fri"', `data-day="${a.day}"`)
    .replace('data-artist=""', `data-artist="${a.slug}"`)
    .replace(ARTIST_SLOT, R.renderArtist(a, base));
}

export default function pulseHtml(): Plugin {
  let config: ResolvedConfig;
  return {
    name: 'pulse-html',
    configResolved(c) {
      config = c;
    },
    transformIndexHtml: {
      order: 'pre',
      async handler(html: string, ctx: IndexHtmlTransformContext) {
        const R = ctx.server ? await freshBlocks() : blocks;
        let out = markCurrentNav(includePartials(html));
        // In dev, render the requested artist straight into the template.
        const slug = ctx.originalUrl && /\/artist\/([a-z0-9-]+)\/?/.exec(ctx.originalUrl)?.[1];
        if (ctx.server && slug) out = artistPageHtml(out, slug, config.base, R);
        out = out.replace(RENDER, (match, name: string) => (name === 'artist' ? match : R.renderBlock(name, config.base)));
        out = out.replace(OP, (_, cls: string | undefined, text: string) => R.op(text.replaceAll('&amp;', '&'), cls ?? ''));
        return out.replaceAll('%BASE%', config.base);
      },
    },
    configureServer(server) {
      server.watcher.add(PARTIALS);
      server.watcher.on('change', (file) => {
        if (file.startsWith(PARTIALS) || file.startsWith(RENDER_SRC) || file.startsWith(DATA_SRC)) server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use((req, _res, next) => {
        const base = config.base.replace(/\/$/, '');
        const m = req.url && new RegExp(`^${base}/artist/([a-z0-9-]+)/?(\\?.*)?$`).exec(req.url);
        if (m) {
          (req as { originalUrl?: string }).originalUrl = req.url;
          req.url = `${base}/artist/index.html${m[2] ?? ''}`;
        }
        next();
      });
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const template = bundle['artist/index.html'];
        if (!template || template.type !== 'asset') return;
        const html = String(template.source);
        for (const a of ARTISTS) {
          this.emitFile({ type: 'asset', fileName: `artist/${a.slug}/index.html`, source: artistPageHtml(html, a.slug, config.base) });
        }
        // The bare template is not a page anyone should land on: point it at the line-up.
        template.source = artistPageHtml(html, ARTISTS[0].slug, config.base).replace(
          '<head>',
          `<head><meta http-equiv="refresh" content="0; url=${config.base}lineup/">`,
        );
      },
    },
  };
}
