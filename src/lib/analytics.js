// Privacy-friendly analytics with Plausible (no cookies, no personal data).
// Turned on only when the build sets VITE_PLAUSIBLE_DOMAIN, e.g. "amit561123.github.io/blue-ridge-calm".
// In GitHub: Settings → Secrets and variables → Actions → Variables → PLAUSIBLE_DOMAIN.
const DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN;

export function initAnalytics() {
  if (!DOMAIN || typeof document === 'undefined') return;
  window.plausible = window.plausible || function q(...args) { (window.plausible.q = window.plausible.q || []).push(args); };
  const s = document.createElement('script');
  s.defer = true;
  s.dataset.domain = DOMAIN;
  s.src = 'https://plausible.io/js/script.js';
  document.head.appendChild(s);
}

/** Custom event, e.g. track('View', { name: 'Fall' }). Does nothing when analytics is off. */
export function track(event, props) {
  try { if (DOMAIN && window.plausible) window.plausible(event, props ? { props } : undefined); } catch { /* ignore */ }
}
