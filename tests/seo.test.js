import test from 'node:test';
import assert from 'node:assert/strict';
import { readRoute } from '../src/navigation.js';
import { projects } from '../src/config.js';
import { pages, metadata, origin } from '../src/seo.js';

test('Every project links directly to a declared URL', () => {
  assert.deepEqual(projects.map(p => p.href).sort(), Object.keys(pages).filter(p => p.startsWith('/work/')).sort());
});

test('Old links replace the current entry and keep query parameters', () => {
  for (const path of Object.keys(pages)) {
    const location = new URL('https://example.org/?source=old#' + path + '?ref=book');
    globalThis.window = { location, history: {
      replaceState(_, __, href) { location.href = new URL(href, location); },
    } };
    assert.equal(readRoute(), path);
    assert.equal(location.pathname, path);
    assert.equal(location.hash, '');
    assert.equal(location.search, '?source=old&ref=book');
  }
  delete globalThis.window;
});

test('Ordinary fragments and unrecognized hash destinations are left alone', () => {
  for (const hash of ['#about', '#//example.com', '#/missing']) {
    globalThis.window = { location: new URL('https://example.org/resume' + hash) };
    assert.equal(readRoute(), '/resume');
  }
  delete globalThis.window;
});

test('Each page identifies its own canonical and the same creator', () => {
  const titles = new Set(), descriptions = new Set();
  for (const path of Object.keys(pages)) {
    const { title, description, url, schema } = metadata(path);
    titles.add(title);
    descriptions.add(description);
    assert.equal(url, origin + path);
    const [person, site, page] = schema['@graph'];
    assert.equal(page.url, url);
    assert.equal(page.author['@id'], person['@id']);
    assert.equal(page.isPartOf['@id'], site['@id']);
    if (path.startsWith('/work/')) assert.equal(page.mainEntity['@type'], 'CreativeWork');
  }
  assert.equal(titles.size, Object.keys(pages).length);
  assert.equal(descriptions.size, titles.size);
});
