import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { pages, origin, metadata } from '../src/seo.js';

const read = name => readFileSync('dist/' + name, 'utf8');
const xml = read('sitemap.xml');
const routes = Object.keys(pages);
assert.match(xml, /^<\?xml[^>]+>\s*<urlset xmlns="http:\/\/www.sitemaps.org\/schemas\/sitemap\/0.9">/);
assert.deepEqual([...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]), routes.map(p => origin + p));
assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap.xml'));
for (const path of routes) {
  const html = read(path === '/' ? 'index.html' : path.slice(1) + '.html');
  const { title, url, schema, description } = metadata(path);
  const one = re => {
    const matches = [...html.matchAll(re)];
    assert.equal(matches.length, 1, path + ' ' + re);
    return matches[0][1];
  };
  assert.equal(one(/<title>([^<]+)<\/title>/g), title);
  assert.equal(one(/<meta name="description" content="([^"]+)"/g), description);
  assert.equal(one(/<link rel="canonical" href="([^"]+)"/g), url);
  assert.deepEqual(JSON.parse(one(/<script [^>]*type="application\/ld\+json">([^<]+)<\/script>/g)), schema);
  assert.doesNotMatch(html, /href="#\/|name="robots" content="noindex/);
  for (const other of routes) {
    if (other !== path) assert.ok(html.includes('<a href="' + other + '">'), path + ' missing ' + other);
  }
}
console.log('Verified sitemap, robots.txt and ' + routes.length + ' static pages.');
