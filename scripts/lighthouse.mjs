/**
 * Lighthouse on every page type, mobile and desktop, against the production build.
 *
 *   npm run build && npm run preview     # serves http://localhost:4847
 *   npm run lighthouse                   # or: node scripts/lighthouse.mjs --url http://localhost:4847
 *
 * Runs on Playwright's bundled Chromium through a DevTools port (no separate Chrome install).
 * Writes .lighthouse/summary.json and prints a Markdown table for the README.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const args = process.argv.slice(2);
const i = args.indexOf('--url');
const BASE = (i >= 0 ? args[i + 1] : 'http://localhost:4847').replace(/\/$/, '');

const PAGES = [
  ['Home', '/'],
  ['Line-up', '/lineup/'],
  ['Schedule', '/schedule/'],
  ['Artist', '/artist/the-glassworks/'],
  ['Tickets', '/tickets/'],
  ['Info', '/info/'],
];
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

const PORT = 9347;
const browser = await chromium.launch({ args: [`--remote-debugging-port=${PORT}`] });
const results = [];
try {
  for (const formFactor of ['mobile', 'desktop']) {
    for (const [name, path] of PAGES) {
      const { lhr } = await lighthouse(
        BASE + path,
        { port: PORT, output: 'json', logLevel: 'error', onlyCategories: CATEGORIES },
        formFactor === 'desktop' ? desktopConfig : undefined,
      );
      const scores = Object.fromEntries(CATEGORIES.map((c) => [c, Math.round((lhr.categories[c]?.score ?? 0) * 100)]));
      const metrics = {
        lcp: Math.round(lhr.audits['largest-contentful-paint'].numericValue),
        cls: Number(lhr.audits['cumulative-layout-shift'].numericValue.toFixed(3)),
        tbt: Math.round(lhr.audits['total-blocking-time'].numericValue),
      };
      results.push({ name, path, formFactor, ...scores, ...metrics });
      console.log(formFactor.padEnd(8), name.padEnd(9), CATEGORIES.map((c) => `${c}:${scores[c]}`).join('  '), `LCP ${metrics.lcp}ms CLS ${metrics.cls} TBT ${metrics.tbt}ms`);
      for (const c of CATEGORIES) {
        if (scores[c] === 100) continue;
        const failing = lhr.categories[c].auditRefs
          .map((r) => lhr.audits[r.id])
          .filter((a) => a.score !== null && a.score < 1 && !['informative', 'notApplicable', 'manual'].includes(a.scoreDisplayMode))
          .map((a) => `${a.id}(${a.score})`);
        if (failing.length) console.log('         ', c, '→', failing.slice(0, 8).join(', '));
      }
    }
  }
} finally {
  await browser.close();
}

await mkdir('.lighthouse', { recursive: true });
await writeFile('.lighthouse/summary.json', JSON.stringify(results, null, 2));

const row = (r) =>
  `| ${r.name} | ${r.formFactor} | ${r.performance} | ${r.accessibility} | ${r['best-practices']} | ${r.seo} | ${(r.lcp / 1000).toFixed(1)} s | ${r.cls} |`;
console.log('\n| Page | Device | Performance | Accessibility | Best practices | SEO | LCP | CLS |');
console.log('| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |');
for (const r of results) console.log(row(r));

const perf = Math.min(...results.map((r) => r.performance));
const rest = Math.min(...results.flatMap((r) => ['accessibility', 'best-practices', 'seo'].map((c) => r[c])));
console.log(`\nLowest performance: ${perf} (target 90). Lowest other category: ${rest} (target 95).`);
process.exitCode = perf >= 90 && rest >= 95 ? 0 : 1;
