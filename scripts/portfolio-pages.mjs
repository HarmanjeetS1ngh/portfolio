import { metadata, pages, origin } from '../src/seo.js';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const paths = Object.keys(pages);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => '  <url><loc>' + escape(origin + path) + '</loc></url>').join('\n')}
</urlset>
`;

function render(template, path) {
  const { title, description, url, schema } = metadata(path);
  const links = paths.filter(other => other !== path).map(other =>
    `<li><a href="${other}">${escape(pages[other].name)}</a></li>`).join('');
  const fallback = `<noscript><main style="padding:2rem;max-width:48rem;background:white;color:#222;margin:auto">
    <h1>${escape(pages[path].name)}</h1><p>${escape(description)}</p>
    <p>${escape(pages[path].summary)}</p>
    ${path === '/resume' ? '<a href="/resume.pdf">Download resume (PDF)</a>' : ''}
    <nav aria-label="Portfolio"><ul>${links}</ul></nav></main></noscript>`;
  return template
    .replace(/<title>.*?<\/title>/, () => `<title>${escape(title)}</title>`)
    .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escape(description)}">`)
    .replace(/<link rel="canonical"[^>]*>/, () => `<link rel="canonical" href="${url}">`)
    .replace(/<script id="portfolio-schema"[^>]*><\/script>/, () =>
      `<script id="portfolio-schema" type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>`)
    .replace('</body>', () => fallback + '\n  </body>');
}

export default function portfolioPages() {
  return {
    name: 'portfolio-pages',
    enforce: 'post',
    configureServer(server) {
      server.middlewares.use('/sitemap.xml', (_, res) => {
        res.setHeader('Content-Type', 'application/xml; charset=utf-8');
        res.end(sitemap);
      });
    },
    transformIndexHtml(html, ctx) {
      if (!ctx.server) return html;
      const path = new URL(ctx.originalUrl || ctx.path, 'http://localhost').pathname;
      return Object.hasOwn(pages, path) ? render(html, path) : html;
    },
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const template = bundle['index.html'].source;
        for (const path of paths) {
          const source = render(template, path);
          if (path === '/') bundle['index.html'].source = source;
          else this.emitFile({ type: 'asset', fileName: path.slice(1) + '.html', source });
        }
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap });
      },
    },
  };
}
