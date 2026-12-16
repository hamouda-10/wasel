/* WASEL — hash router */
import { header, footer, bindHeader, markBrandWords } from './ui.js';
import * as pub from './pages/public.js';
import * as cust from './pages/customer.js';
import * as partner from './pages/partner.js';
import * as admin from './pages/admin.js';

const ROUTES = [
  { re: /^\/?$/,                page: pub.home,        nav: 'home' },
  { re: /^\/services$/,         page: pub.services,    nav: 'services' },
  { re: /^\/how$/,              page: pub.how,         nav: 'how' },
  { re: /^\/companies$/,        page: pub.companies,   nav: 'companies' },
  { re: /^\/about$/,            page: pub.about,       nav: 'about' },
  { re: /^\/faq$/,              page: pub.faq,         nav: 'faq' },
  { re: /^\/contact$/,          page: pub.contact,     nav: 'contact' },
  { re: /^\/request\/new$/,     page: cust.newRequest, nav: '' },
  { re: /^\/request\/([\w-]+)$/,page: cust.requestDetail, nav: '' },
  { re: /^\/requests$/,         page: cust.myRequests, nav: '' },
  { re: /^\/track\/([\w-]+)$/,  page: cust.track,      nav: '' },
  { re: /^\/profile$/,          page: cust.profile,    nav: '' },
  { re: /^\/company$/,          page: partner.companyPortal, nav: '' },
  { re: /^\/driver$/,           page: partner.driverPortal,  nav: '' },
  { re: /^\/admin$/,            page: admin.adminPage, nav: '', bare: true }
];

export function parse() {
  const raw = (location.hash || '#/').replace(/^#/, '') || '/';
  const path = raw.split('?')[0];
  for (const r of ROUTES) {
    const m = path.match(r.re);
    if (m) return { route: r, params: m.slice(1) };
  }
  return { route: ROUTES[0], params: [] };
}

export function go(hash) {
  if (location.hash === hash) render();
  else location.hash = hash;
}

let mountedCleanup = null;

export function render() {
  const { route, params } = parse();
  const app = document.getElementById('app');
  const ctx = { params, go };
  try { mountedCleanup?.(); } catch (e) { /* noop */ }
  mountedCleanup = null;

  const page = route.page;
  if (route.bare) {
    app.innerHTML = page.html(ctx);
    mountedCleanup = page.mount?.(ctx) || null;
    markBrandWords(app);
    window.scrollTo({ top: 0 });
    return;
  }
  app.innerHTML = header(route.nav) + `<main id="page">${page.html(ctx)}</main>` + footer();
  bindHeader();
  mountedCleanup = page.mount?.(ctx) || null;
  markBrandWords(app);
  window.scrollTo({ top: 0, behavior: 'instant' in document.documentElement.style ? 'instant' : 'auto' });
}

export function startRouter() {
  window.addEventListener('hashchange', render);
  render();
}
