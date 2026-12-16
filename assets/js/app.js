/* WASEL — boot */
import { load, db } from './store.js';
import { startRouter } from './router.js';
import { bindBrandTaps, markBrandWords } from './ui.js';

// optional local config (not in the repo): assets/js/config.local.js exports { adminPin }
try {
  const mod = await import('./config.local.js');
  window.WASEL_CONFIG = mod.default || mod;
} catch (e) { /* no local config — the admin PIN must then be set from config.local.js */ }

function applyTheme() {
  const d = load();
  const bg = d.settings.bgImage;
  if (bg) { const abs = bg.startsWith('data:') ? bg : '/' + bg.replace(/^\//, ''); document.documentElement.style.setProperty('--site-bg', `url('${abs}')`); }
  document.title = `${d.settings.brandAr} | ${d.settings.brandEn} — ${d.settings.tagline}`;
}

applyTheme();
bindBrandTaps();
startRouter();

// keep dynamically rendered content tappable too (admin panels, wizard steps…)
let markTimer = null;
const observer = new MutationObserver(() => {
  if (markTimer) return;
  markTimer = setTimeout(() => { markTimer = null; markBrandWords(document.getElementById('app')); }, 120);
});
observer.observe(document.getElementById('app'), { childList: true, subtree: true });

// keep the photo background + title in sync with admin edits
window.addEventListener('wasel:settings', applyTheme);
window.addEventListener('storage', e => { if (e.key === 'wasel_db_v1') location.reload(); });
