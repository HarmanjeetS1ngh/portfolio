# Portfolio
Run npm ci and npm run dev to preview. Run npm test only if you add a test script. The existing tests run with node --test tests/*.test.js. Build with npm run build and serve dist at the domain root using HTTPS.

The Lab at /lab reads the same-origin map from public/gurdaspur. Leave the map on the same origin. The three case summaries and optional walkthrough links are in src/case-study/briefs.js. See Walkthroughs.md for scripts and setup. Only use deliveredDemo for an authorised, separate read-only copy of the original client work.

Before going live check the résumé, contact addresses, client publication permission and rights to music and artwork in the Lab. Test scroll, media, controls and the return to the portfolio on mobile and desktop. Deploy the contents of dist, including _headers, at the root. Keep the previous deployment available for rollback.

## Routes and search

The production build generates index.html, resume.html, lab.html, three work/*.html pages and sitemap.xml in dist. Keep the complete dist directory, including robots.txt, 404.html and _headers. Use the supplied Wrangler static asset configuration with extensionless HTML handling. A blanket rewrite to index.html would hide the individual documents and mask invalid URLs.

Use src/seo.js for titles, summaries, descriptions, the canonical origin and JSON-LD. Keep src/App.jsx, src/config.js, public/robots.txt and public/llms.txt consistent when adding routes or changing domains. The current canonical host is theharmonicone.me over HTTPS. Check that any www redirect points toward this host and preserves paths and queries. Maintain the same origin for the Lab iframe.

Each page includes a no-script summary and direct links. The complete interactive experience uses React. Legacy bookmarks such as /#/work/crunchyroll are converted by the browser using history.replaceState. Fragments do not reach the server, so the conversion requires JavaScript.

### Local verification

Run these from the project root with Node 24.

1. Run `npm ci`, then `npm run build`.
2. Run `node --test tests/*.test.js` and `node scripts/check-seo.mjs`.
3. With Wrangler installed, use `wrangler dev --local`. Check the six URLs listed in the generated sitemap. Each must return its own HTML, canonical link, description, title, JSON-LD and navigation links. Check /sitemap.xml returns XML, /robots.txt returns text and /bad-url returns 404.
4. Open the old hash URLs in a browser. Check project cards, Next Project, the Back button and browser history. Confirm the canonical follows the page.

### Search Console

Select the existing verified property with the correct Google account, or add theharmonicone.me as a Domain property and verify with the DNS record Google provides. If another person owns the property, ask for access.

After the updated build is live, check the public sitemap and robots file. Submit https://theharmonicone.me/sitemap.xml in Sitemaps. Inspect the homepage and three case studies. Compare indexed status with Test Live URL, review the rendered page, check declared and Google-selected canonicals when available, and request indexing for important updated URLs. Monitor Page indexing and sitemap processing. A successful test or submission does not guarantee indexing.
