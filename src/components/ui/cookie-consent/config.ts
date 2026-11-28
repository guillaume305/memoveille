import type { CookieConsentConfig } from 'vanilla-cookieconsent';
import { updateGoogleConsent } from '../../integrations/google-tag-manager/google-tag-manager';

/** Configure actual services, cookie names and policy links for each project. */
export const cookieConsentConfig = {
  mode: 'opt-in',
  autoShow: true,
  revision: 2,
  hideFromBots: true,
  disablePageInteraction: false,
  manageScriptTags: true,
  autoClearCookies: true,
  onConsent: ({ cookie }) => updateGoogleConsent(cookie.categories),
  onChange: ({ cookie }) => updateGoogleConsent(cookie.categories),
  cookie: {
    name: 'cc_cookie',
    expiresAfterDays: 182,
    path: '/',
    sameSite: 'Lax',
    secure: true,
  },
  guiOptions: {
    consentModal: {
      layout: 'box',
      position: 'bottom right',
      equalWeightButtons: true,
    },
    preferencesModal: {
      layout: 'box',
      equalWeightButtons: true,
    },
  },
  categories: {
    necessary: { enabled: true, readOnly: true },
    analytics: {
      enabled: false,
      // Adapt names, domains and paths to the tags actually installed in GTM.
      autoClear: {
        cookies: [
          { name: /^_ga(?:_|$)/ },
          { name: '_gid' },
          { name: /^_gat(?:_|$)/ },
        ],
      },
    },
    marketing: {
      enabled: false,
      autoClear: { cookies: [{ name: /^_gcl_/ }] },
    },
  },
  language: {
    default: 'fr',
    translations: {
      fr: {
        consentModal: {
          title: 'Vos préférences de cookies',
          description:
            'Nous enregistrons votre choix de consentement. Vous pouvez autoriser ou refuser les cookies optionnels, puis modifier votre choix à tout moment.',
          acceptAllBtn: 'Tout accepter',
          acceptNecessaryBtn: 'Tout refuser',
          showPreferencesBtn: 'Personnaliser',
        },
        preferencesModal: {
          title: 'Gérer les cookies',
          acceptAllBtn: 'Tout accepter',
          acceptNecessaryBtn: 'Tout refuser',
          savePreferencesBtn: 'Enregistrer mes choix',
          closeIconLabel: 'Fermer les préférences',
          serviceCounterLabel: 'Service|Services',
          sections: [
            {
              title: 'Votre choix, à tout moment',
              description:
                'Les cookies optionnels sont désactivés par défaut. Le bouton « Gérer les cookies » en bas de page permet de revenir sur votre décision.',
            },
            {
              title: 'Cookies nécessaires',
              description:
                'Ils mémorisent votre choix de consentement pendant 182 jours et ne peuvent pas être désactivés ici.',
              linkedCategory: 'necessary',
            },
            {
              title: 'Mesure d’audience',
              description:
                'Ces cookies permettent de comprendre les visites et l’utilisation du site afin de l’améliorer.',
              linkedCategory: 'analytics',
            },
            {
              title: 'Publicité',
              description:
                'Autorise les cookies publicitaires, la transmission de données publicitaires à Google et la personnalisation des annonces.',
              linkedCategory: 'marketing',
            },
          ],
        },
      },
    },
  },
} satisfies CookieConsentConfig;
