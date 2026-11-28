type ConsentValue = 'granted' | 'denied';

interface GoogleConsent {
  analytics_storage: ConsentValue;
  ad_storage: ConsentValue;
  ad_user_data: ConsentValue;
  ad_personalization: ConsentValue;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (
      ...args:
        | ['consent', 'update', GoogleConsent]
        | ['consent', 'default', GoogleConsent & Record<string, ConsentValue>]
        | ['set', string, boolean]
    ) => void;
  }
}

let started = false;
let previousConsent: string | undefined;

/** Called only with CookieConsent's current, validated consent. */
export function updateGoogleConsent(categories: readonly string[]) {
  const containerId =
    document.getElementById('google-tag-manager')?.dataset.gtmId;
  if (!containerId || !/^GTM-[A-Z0-9]+$/.test(containerId)) return;
  if (!window.gtag || !window.dataLayer) return;

  const analytics = categories.includes('analytics');
  const marketing = categories.includes('marketing');
  const consent: GoogleConsent = {
    analytics_storage: analytics ? 'granted' : 'denied',
    ad_storage: marketing ? 'granted' : 'denied',
    ad_user_data: marketing ? 'granted' : 'denied',
    ad_personalization: marketing ? 'granted' : 'denied',
  };
  const signature = JSON.stringify(consent);
  if (signature === previousConsent) return;
  previousConsent = signature;

  // Queue the user's choice before gtm.js can process any tags.
  window.gtag('consent', 'update', consent);

  if (started) {
    // A consent update cannot unload arbitrary SDKs already started by GTM.
    // CookieConsent has saved the choice and cleared matching cookies by now.
    window.location.reload();
    return;
  }

  // Basic mode: no Google request until at least one optional purpose is allowed.
  if (!analytics && !marketing) return;
  started = true;
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.id = 'gtm-container';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${containerId}`;
  document.head.append(script);
}
