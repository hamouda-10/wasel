/* WASEL — UI helpers */
import { db, money, num, STATUS } from './store.js';

/* ---------------- icons ---------------- */
const P = {
  home:'M3 10.5 12 3l9 7.5M5.5 9.5V21h13V9.5',
  box:'M21 8.5 12 3 3 8.5v7L12 21l9-5.5v-7Z M3 8.5 12 14l9-5.5M12 14v7',
  sofa:'M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 13a2 2 0 0 1 4 0v1h10v-1a2 2 0 0 1 4 0v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3Z',
  shield:'M12 3 5 6v6c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6l-7-3Z M9 12l2 2 4-4',
  truck:'M3 7h11v9H3zM14 10h4l3 3v3h-7z M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z',
  phone:'M6 3h3l2 5-2 1a11 11 0 0 0 5 5l1-2 5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 4 5a2 2 0 0 1 2-2Z',
  whatsapp:'M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.6A9 9 0 1 1 21 12Z M8.5 8.5c.4 2.6 2.4 4.6 5 5l1.2-1.4 2.1.9v1.6c0 .6-.6 1-1.2 1A8 8 0 0 1 7 9.6c0-.6.4-1.2 1-1.2h1.6l.9 2.1L8.5 8.5Z',
  mail:'M3 6h18v12H3z M3 7l9 6 9-6',
  pin:'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
  clock:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z M12 7v5l3 2',
  star:'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z',
  check:'M4 12.5l5 5L20 6.5',
  chev:'M6 9l6 6 6-6',
  menu:'M3 6h18M3 12h18M3 18h18',
  close:'M6 6l12 12M18 6 6 18',
  dash:'M4 13h6V4H4v9Zm0 7h6v-4H4v4Zm10 0h6v-9h-6v9Zm0-16v4h6V4h-6Z',
  list:'M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01',
  users:'M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 10.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM22 20v-1.5a4 4 0 0 0-3-3.9M16.5 3.6a3.5 3.5 0 0 1 0 6.8',
  settings:'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 2.6 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9.5 4.1a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9 2 2 0 1 1 0 4Z',
  plus:'M12 5v14M5 12h14',
  edit:'M4 20h4L20 8l-4-4L4 16v4Z M14 6l4 4',
  trash:'M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6',
  image:'M3 5h18v14H3z M3 16l5-5 4 4 3-3 6 6',
  logout:'M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10',
  arrow:'M19 12H5M11 6l-6 6 6 6',
  arrowL:'M5 12h14M13 6l6 6-6 6',
  search:'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z M20 20l-4-4',
  sparkles:'M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5l4.7-1.8L12 3Z M19 15l.9 2.3 2.3.9-2.3.9L19 21l-.9-1.9-2.3-.9 2.3-.9L19 15Z',
  map:'M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4Z M9 4v13M15 6.5v13',
  refresh:'M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4',
  eye:'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  download:'M12 4v10M8 11l4 4 4-4M4 19h16',
  lock:'M6 11h12v9H6z M9 11V8a3 3 0 0 1 6 0v3',
  quote:'M9 7H5v5h4c0 2-1 3-3 3v3c4 0 6-3 6-7V7H9ZM20 7h-4v5h4c0 2-1 3-3 3v3c4 0 6-3 6-7V7h-3Z',
  bell:'M18 15V10a6 6 0 1 0-12 0v5l-2 3h16l-2-3ZM10 21h4',
  chart:'M4 20V10M10 20V4M16 20v-7M22 20H2',
  filter:'M3 5h18l-7 8v6l-4 2v-8L3 5Z'
};
export function icon(name, size = 20, cls = '') {
  const d = P[name] || P.box;
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}
export function logoMark(size = 42) {
  return `<svg class="brand__mark" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
    <defs><linearGradient id="wg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FF9B52"/><stop offset="1" stop-color="#E0661A"/></linearGradient></defs>
    <rect x="1.5" y="1.5" width="45" height="45" rx="13" fill="url(#wg)"/>
    <path d="M11 32V21l5-3 5 3v11" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" fill="none" opacity=".95"/>
    <path d="M24 32V14l5-3 5 3v18" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" fill="none"/>
    <circle cx="16" cy="13.5" r="1.9" fill="#fff" opacity=".9"/>
    <path d="M11 36.5h26" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".55"/>
  </svg>`;
}

/* ---------------- escaping ---------------- */
export const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

/* ---------------- toasts ---------------- */
export function toast(msg, type = '') {
  const root = document.getElementById('toasts');
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' toast--' + type : '');
  el.innerHTML = `${icon(type === 'err' ? 'close' : type === 'ok' ? 'check' : 'bell', 18)}<div>${esc(msg)}</div>`;
  root.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; el.style.transition = '.25s'; setTimeout(() => el.remove(), 260); }, 3600);
}

/* ---------------- modal ---------------- */
export function modal({ title = '', body = '', actions = '', wide = false, onMount } = {}) {
  const root = document.getElementById('modal-root');
  const back = document.createElement('div');
  back.className = 'modal-back';
  back.innerHTML = `<div class="modal ${wide ? 'modal--wide' : ''}" role="dialog" aria-modal="true">
      <div class="row row--between" style="margin-bottom:14px">
        <h3 style="margin:0">${title}</h3>
        <button class="btn btn--sm btn--ghost" data-close aria-label="إغلاق">${icon('close', 16)}</button>
      </div>
      <div class="modal__body">${body}</div>
      ${actions ? `<div class="row row--end" style="margin-top:22px">${actions}</div>` : ''}
    </div>`;
  root.appendChild(back);
  const close = () => back.remove();
  back.addEventListener('click', e => { if (e.target === back || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', function onKey(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', onKey); } });
  onMount?.(back, close);
  return { el: back, close };
}
export function confirmDialog(text, onYes, { danger = true, yes = 'تأكيد' } = {}) {
  modal({
    title: 'تأكيد', body: `<p style="margin:0;color:#C6D4E4">${esc(text)}</p>`,
    actions: `<button class="btn btn--ghost" data-close>إلغاء</button><button class="btn ${danger ? 'btn--danger' : 'btn--primary'}" data-yes>${esc(yes)}</button>`,
    onMount(el, close) { el.querySelector('[data-yes]').onclick = () => { close(); onYes(); }; }
  });
}

/* ---------------- bits ---------------- */
export function stars(rating = 0, size = 13) {
  const full = Math.round(rating);
  return `<span class="stars" aria-label="${rating} من 5">${'★'.repeat(full)}${'☆'.repeat(5 - full)}</span>`;
}
export function statusBadge(status) {
  const s = STATUS[status] || { ar: status };
  return `<span class="badge badge--${status}">${esc(s.ar)}</span>`;
}
export function statusPill(status) {
  const s = STATUS[status] || { ar: status };
  return `<span class="pill ${status === 'delivered' || status === 'rated' ? 'pill--green' : status === 'cancelled' ? 'pill--red' : 'pill--orange'}">${esc(s.ar)}</span>`;
}
export function emptyState(title, sub = '', iconName = 'box', cta = '') {
  return `<div class="empty">${icon(iconName, 46)}<h3 style="font-size:18px;margin-bottom:6px">${esc(title)}</h3>
    ${sub ? `<p style="margin:0 auto 16px;max-width:44ch">${esc(sub)}</p>` : ''}${cta}</div>`;
}
export function field(label, inputHtml, hint = '') {
  return `<div class="field"><label>${esc(label)}</label>${inputHtml}${hint ? `<span class="hint">${esc(hint)}</span>` : ''}</div>`;
}
export function input({ name, value = '', type = 'text', placeholder = '', required = false, attrs = '' } = {}) {
  return `<input class="input" name="${name}" type="${type}" value="${esc(value)}" placeholder="${esc(placeholder)}" ${required ? 'required' : ''} ${attrs} />`;
}
export function select({ name, value = '', options = [], attrs = '' } = {}) {
  return `<select class="select" name="${name}" ${attrs}>${options.map(o =>
    `<option value="${esc(o.value)}" ${String(o.value) === String(value) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
}

/* ---------------- header / footer ---------------- */
const NAV = [
  { href: '#/', label: 'الرئيسية', key: 'home' },
  { href: '#/services', label: 'خدمات النقل', key: 'services' },
  { href: '#/how', label: 'كيف يعمل واصِل', key: 'how' },
  { href: '#/companies', label: 'شركات النقل', key: 'companies' },
  { href: '#/about', label: 'من نحن', key: 'about' },
  { href: '#/faq', label: 'الأسئلة الشائعة', key: 'faq' },
  { href: '#/contact', label: 'تواصل معنا', key: 'contact' }
];

export function header(active = '') {
  const d = db();
  return `<header class="site-header">
    <div class="wrap header-in">
      <a href="#/" class="brand" aria-label="${esc(d.settings.brandAr)}">
        ${logoMark(42)}
        <span class="brand__txt"><span class="brand__ar">${esc(d.settings.brandAr)}</span><span class="brand__en">${esc(d.settings.brandEn)}</span></span>
      </a>
      <nav class="nav">${NAV.map(n => `<a href="${n.href}" class="${active === n.key ? 'active' : ''}">${esc(n.label)}</a>`).join('')}</nav>
      <div class="header-cta">
        <a href="#/requests" class="btn btn--ghost btn--sm">${icon('list', 16)} طلباتي</a>
        <a href="#/request/new" class="btn btn--primary btn--sm">${icon('plus', 16)} اطلب نقل</a>
        <button class="burger" id="burger" aria-label="القائمة">${icon('menu', 22)}</button>
      </div>
    </div>
    <div class="mobile-nav" id="mobileNav">
      ${NAV.map(n => `<a href="${n.href}" class="${active === n.key ? 'active' : ''}">${esc(n.label)}</a>`).join('')}
      <a href="#/requests">طلباتي</a>
      <a href="#/profile">الملف الشخصي</a>
      <a href="#/company">بوابة شركات النقل</a>
      <a href="#/request/new" style="background:var(--orange);color:#fff;text-align:center;margin-top:10px;font-weight:700">اطلب نقل الآن</a>
    </div>
  </header>`;
}

export function footer() {
  const d = db();
  return `<footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <a href="#/" class="brand" style="margin-bottom:14px">${logoMark(38)}
            <span class="brand__txt"><span class="brand__ar">${esc(d.settings.brandAr)}</span><span class="brand__en">${esc(d.settings.brandEn)}</span></span></a>
          <p>${esc(d.settings.tagline)}</p>
          <div class="row" style="gap:8px;margin-top:14px">
            <a href="https://wa.me/${esc(d.settings.whatsapp)}" class="btn btn--sm btn--ghost" target="_blank" rel="noopener">${icon('whatsapp', 16)} واتساب</a>
            <a href="tel:${esc(d.settings.phone)}" class="btn btn--sm btn--ghost">${icon('phone', 16)} ${esc(d.settings.phone)}</a>
          </div>
        </div>
        <div>
          <h5>الخدمات</h5>
          ${d.services.map(s => `<a href="#/services">${esc(s.title)}</a>`).join('')}
        </div>
        <div>
          <h5>المنصة</h5>
          <a href="#/how">كيف يعمل واصِل</a>
          <a href="#/companies">شركات النقل</a>
          <a href="#/about">من نحن</a>
          <a href="#/faq">الأسئلة الشائعة</a>
          <a href="#/company">بوابة الشركات</a>
          <a href="#/driver">بوابة السائقين</a>
        </div>
        <div>
          <h5>تواصل معنا</h5>
          <p>${icon('pin', 15)} ${esc(d.settings.address)}</p>
          <p>${icon('mail', 15)} ${esc(d.settings.email)}</p>
          <p>${icon('clock', 15)} ${esc(d.settings.workHours)}</p>
        </div>
      </div>
      <div class="footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(d.settings.brandAr)} — كل الحقوق محفوظة.</span>
        <span class="footer-secret" id="secretBrand" title="">صُنع بعناية في مصر · <span style="color:var(--orange-2)">${esc(d.settings.brandEn)}</span></span>
      </div>
    </div>
  </footer>`;
}

export function bindHeader() {
  const b = document.getElementById('burger');
  const m = document.getElementById('mobileNav');
  b?.addEventListener('click', () => m.classList.toggle('open'));
  document.querySelectorAll('#mobileNav a').forEach(a => a.addEventListener('click', () => m.classList.remove('open')));
}

/* ---------------- hidden admin entry: 5 quick taps on any واصِل / WASEL mark ---------------- */
const TAP_WINDOW = 1500;
let tapCount = 0, tapLast = 0, tapsBound = false;

function adminGateOpen() {
  return location.hash === '#/admin' || !!document.getElementById('pinBox');
}

export function bindBrandTaps() {
  if (tapsBound) return;
  tapsBound = true;
  document.addEventListener('click', (e) => {
    const hit = e.target.closest?.('[data-brand-tap], .brand, .brand__ar, .brand__en');
    if (!hit) return;
    // latch: once the admin password dialog is open, brand taps do nothing at all
    // (no navigation, no reload, no re-count) so the dialog stays put
    if (adminGateOpen()) {
      e.preventDefault();
      e.stopPropagation();
      tapCount = 0;
      tapLast = 0;
      return;
    }
    const now = Date.now();
    if (now - tapLast > TAP_WINDOW) tapCount = 0;
    tapLast = now;
    tapCount++;
    if (tapCount >= 5) {
      tapCount = 0;
      tapLast = 0;
      e.preventDefault();
      e.stopPropagation();
      location.hash = '#/admin';
    }
  }, true);
  // counter only resets once the dialog is closed (navigating away from it)
  window.addEventListener('hashchange', () => {
    if (!adminGateOpen()) { tapCount = 0; tapLast = 0; }
  });
}

const BRAND_RE = /(واصِل|واصل|WASEL|Wasel|wasel)/g;
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'SELECT', 'OPTION']);

export function markBrandWords(root) {
  const start = root || document.body;
  if (!start) return;
  const walker = document.createTreeWalker(start, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const p = node.parentElement;
      if (!p) return NodeFilter.FILTER_REJECT;
      if (SKIP_TAGS.has(p.tagName)) return NodeFilter.FILTER_REJECT;
      if (p.closest('[data-brand-tap]')) return NodeFilter.FILTER_REJECT;
      if (p.closest('script, style, textarea, select, option')) return NodeFilter.FILTER_REJECT;
      const v = node.nodeValue;
      if (!v) return NodeFilter.FILTER_REJECT;
      BRAND_RE.lastIndex = 0;
      return BRAND_RE.test(v) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    const txt = node.nodeValue;
    const frag = document.createDocumentFragment();
    let last = 0, m;
    BRAND_RE.lastIndex = 0;
    while ((m = BRAND_RE.exec(txt))) {
      if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
      const span = document.createElement('span');
      span.setAttribute('data-brand-tap', '');
      span.textContent = m[0];
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    if (!frag.childNodes.length) return;
    if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
    node.parentNode.replaceChild(frag, node);
  });
}

/* ---------------- maps ---------------- */
export function makeMap(el, { center = [30.0444, 31.2357], zoom = 11, dragging = true, scroll = false } = {}) {
  if (!window.L || !el) return null;
  const map = window.L.map(el, { center, zoom, dragging, scrollWheelZoom: scroll, zoomControl: true, attributionControl: true });
  window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, attribution: '© OpenStreetMap'
  }).addTo(map);
  return map;
}
export function markerIcon(color = '#F47A27', label = '') {
  return window.L.divIcon({
    className: '', iconSize: [34, 42], iconAnchor: [17, 40],
    html: `<div style="position:relative;width:34px;height:42px">
      <svg width="34" height="42" viewBox="0 0 34 42" fill="none"><path d="M17 41s14-12.6 14-24A14 14 0 1 0 3 17c0 11.4 14 24 14 24Z" fill="${color}" stroke="rgba(255,255,255,.85)" stroke-width="2"/><circle cx="17" cy="16.5" r="6" fill="#0B1524"/></svg>
      ${label ? `<span style="position:absolute;inset-inline:0;top:9px;text-align:center;font:700 11px Inter,sans-serif;color:${color === '#F47A27' ? '#0B1524' : '#fff'}">${label}</span>` : ''}
    </div>`
  });
}
export function truckIcon() {
  return window.L.divIcon({
    className: '', iconSize: [42, 42], iconAnchor: [21, 21],
    html: `<div style="width:42px;height:42px;border-radius:50%;background:#122036;border:2px solid #F47A27;display:grid;place-items:center;box-shadow:0 0 0 6px rgba(244,122,39,.18)">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FF9B52" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/></svg></div>`
  });
}

/* ---------------- copy / share ---------------- */
export async function copyText(txt) {
  try { await navigator.clipboard.writeText(txt); toast('تم النسخ', 'ok'); }
  catch { toast('مش قادر أنسخ، انسخ يدوي', 'err'); }
}
export function downloadJSON(filename, data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
export { money, num };
