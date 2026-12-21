import { pages } from './seo.js';

export function readRoute() {
  const { hash, pathname, search } = window.location;
  const legacy = hash.startsWith('#/') ? hash.slice(1).split('?')[0].replace(/\/+$/, '') || '/' : null;
  const path = pathname.replace(/\/+$/, '') || '/';
  if (legacy && Object.hasOwn(pages, legacy)) {
    const params = new URLSearchParams(search);
    if (hash.includes('?')) {
      for (const [key, value] of new URLSearchParams(hash.slice(hash.indexOf('?') + 1))) params.append(key, value);
    }
    window.history.replaceState(window.history.state, '', legacy + (params.size ? '?' + params : ''));
    return legacy;
  }
  if (path !== pathname && Object.hasOwn(pages, path)) {
    window.history.replaceState(window.history.state, '', path + search + hash);
  }
  return path;
}

export function navigate(path) {
  if (!Object.hasOwn(pages, path) || path === window.location.pathname) return;
  window.history.pushState(null, '', path);
  window.dispatchEvent(new Event('portfolio:navigate'));
}

export function followLink(event) {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey ||
      event.shiftKey || event.altKey) return;
  const link = event.target.closest?.('a[href]');
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self') ||
      !Object.hasOwn(pages, link.getAttribute('href'))) return;
  event.preventDefault();
  navigate(link.getAttribute('href'));
}
