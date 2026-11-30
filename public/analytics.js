window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}

(function() {
  // Skip analytics entirely in local dev and CI test environments.
  var hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '') {
    return;
  }

  // Manual smoke-test kill switch: open any page with ?noga=1 to disable GA
  // on this device from then on (persists in localStorage); ?noga=0 re-enables.
  // For automated tests the webdriver/debug_mode path below already applies.
  try {
    var qs = new URLSearchParams(window.location.search);
    if (qs.has('noga')) {
      if (qs.get('noga') === '0') localStorage.removeItem('wbb_noga');
      else localStorage.setItem('wbb_noga', '1');
    }
    if (localStorage.getItem('wbb_noga') === '1') return;
  } catch (e) { /* localStorage unavailable — treat as normal visitor */ }

  // Playwright (and all WebDriver-based automation) sets navigator.webdriver = true.
  // Use debug_mode so GA4 tags these sessions as developer traffic (visible in
  // DebugView; excluded from reports once the Developer-traffic data filter is
  // set to Active in GA4 Admin → Data filters).
  var isAutomated = !!navigator.webdriver;

  // GA4 measurement ID is injected per-tenant via <meta name="wbb-ga4-id">.
  // Falls back to empty string when no ID is configured (e.g. new tenants).
  var ga4Id = ((document.querySelector('meta[name="wbb-ga4-id"]') || {}).content || '').trim();

  if (ga4Id) {
    gtag('js', new Date());
    gtag('config', ga4Id, isAutomated ? { debug_mode: true } : {});
  }

  // ── Funnel tracking helper ───────────────────────────────────────────────────
  // All funnel events share event_category:'consultation_funnel' so they can be
  // grouped in a GA4 Funnel Exploration report:
  //   Step 1 — schedule_cta_click   (any Schedule button/link)       → script.js
  //   Step 2 — form_engagement      (first field interaction)        → script.js
  //   Step 3 — form_step1_complete  (contact info submitted, advances to referral) → script.js
  //   Step 4 — generate_lead        (form fully submitted and accepted)            → script.js
  //
  // DOM listeners live in script.js (runs after DOM is built) to avoid any
  // DOMContentLoaded timing ambiguity when analytics.js is in <head>.
  window.wbbTrack = function(eventName, extraParams) {
    if (!ga4Id) return; // GA4 not configured for this tenant
    gtag('event', eventName, Object.assign({ event_category: 'consultation_funnel' }, extraParams || {}));
  };
})();
