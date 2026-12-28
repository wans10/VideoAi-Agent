import { defaultExperienceLocale } from '@/i18n/locales';
import { isAppExperiencePath } from '@/lib/app-experience-path';
import { ZH_COOKIE_BANNER_COPY, ZH_HOME_COOKIE_NOTICE } from './cookie-banner-copy.zh';
export type CookieBannerLocale = 'en' | 'fr' | 'es' | 'zh';

export type CookieBannerCopy = {
  title: string;
  body: string;
  actions: {
    acceptAll: string;
    rejectAll: string;
    manageChoices: string;
    hideChoices: string;
    savePreferences: string;
    saving: string;
  };
  preferences: {
    title: string;
    analytics: { title: string; body: string };
    ads: { title: string; body: string };
  };
  errors: {
    loadVersion: string;
    save: string;
  };
};

export const COOKIE_BANNER_COPY: Record<CookieBannerLocale, CookieBannerCopy> = {
  en: {
    title: 'Cookies & Privacy',
    body:
      "We use essential cookies to run the site. With your consent, we'll enable analytics to improve the product and advertising tags for campaign measurement. You can change your choices anytime.",
    actions: {
      acceptAll: 'Accept all',
      rejectAll: 'Reject all',
      manageChoices: 'Manage choices',
      hideChoices: 'Hide choices',
      savePreferences: 'Save preferences',
      saving: 'Saving…',
    },
    preferences: {
      title: 'Preferences',
      analytics: {
        title: 'Analytics cookies',
        body: 'Help us measure usage and improve features.',
      },
      ads: {
        title: 'Advertising cookies',
        body: 'Measure campaigns and improve relevance.',
      },
    },
    errors: {
      loadVersion: 'Failed to load cookie policy version',
      save: 'Unable to store your preferences.',
    },
  },
  fr: {
    title: 'Cookies et confidentialité',
    body:
      'Nous utilisons des cookies essentiels pour faire fonctionner le site. Avec votre accord, nous activerons les analytics pour améliorer le produit et les balises publicitaires pour mesurer les campagnes. Vous pouvez modifier vos choix à tout moment.',
    actions: {
      acceptAll: 'Tout accepter',
      rejectAll: 'Tout refuser',
      manageChoices: 'Gérer mes choix',
      hideChoices: 'Masquer les choix',
      savePreferences: 'Enregistrer les préférences',
      saving: 'Enregistrement…',
    },
    preferences: {
      title: 'Préférences',
      analytics: {
        title: 'Cookies analytiques',
        body: 'Aidez-nous à mesurer l’usage et à améliorer les fonctionnalités.',
      },
      ads: {
        title: 'Cookies publicitaires',
        body: 'Mesurez les campagnes et améliorez leur pertinence.',
      },
    },
    errors: {
      loadVersion: 'Impossible de charger la version de la politique cookies',
      save: 'Impossible d’enregistrer vos préférences.',
    },
  },
  es: {
    title: 'Cookies y privacidad',
    body:
      'Usamos cookies esenciales para que el sitio funcione. Con tu consentimiento, activaremos analytics para mejorar el producto y etiquetas publicitarias para medir campañas. Puedes cambiar tus elecciones en cualquier momento.',
    actions: {
      acceptAll: 'Aceptar todo',
      rejectAll: 'Rechazar todo',
      manageChoices: 'Gestionar elecciones',
      hideChoices: 'Ocultar elecciones',
      savePreferences: 'Guardar preferencias',
      saving: 'Guardando…',
    },
    preferences: {
      title: 'Preferencias',
      analytics: {
        title: 'Cookies analíticas',
        body: 'Ayúdanos a medir el uso y mejorar las funciones.',
      },
      ads: {
        title: 'Cookies publicitarias',
        body: 'Mide campañas y mejora la relevancia.',
      },
    },
    errors: {
      loadVersion: 'No se pudo cargar la versión de la política de cookies',
      save: 'No se pudieron guardar tus preferencias.',
    },
  },
  zh: ZH_COOKIE_BANNER_COPY,
};

function homeNotice(locale: CookieBannerLocale, body: string, manageChoices: string, hideChoices: string, details: string) {
  const copy = COOKIE_BANNER_COPY[locale];
  return {
    ...copy,
    body,
    actions: { ...copy.actions, manageChoices, hideChoices },
    details,
    href: (locale === 'en' ? '' : '/' + locale) + '/legal/cookies-list',
  };
}

export const HOME_COOKIE_BANNER_COPY = {
  en: homeNotice(
    'en',
    'Essential cookies keep this site running. Analytics and ad measurement are optional.',
    'Settings', 'Close', 'Details'
  ),
  fr: homeNotice(
    'fr',
    'Seuls les cookies essentiels sont actifs. La mesure d’audience et le suivi publicitaire sont facultatifs.',
    'Réglages', 'Fermer', 'Détails'
  ),
  es: homeNotice(
    'es',
    'Usamos cookies esenciales. Tú decides si medimos las visitas y el impacto de los anuncios.',
    'Ajustes', 'Cerrar', 'Detalles'
  ),
  zh: homeNotice('zh', ...ZH_HOME_COOKIE_NOTICE),
};

export function resolveCookieBannerLocale(pathname: string | null): CookieBannerLocale {
  if (typeof document !== 'undefined') {
    for (const entry of document.cookie ? document.cookie.split(';') : []) {
      const [rawKey, ...rest] = entry.trim().split('=');
      const key = rawKey.trim();
      if (key !== 'NEXT_LOCALE' && key !== 'mv-locale') continue;
      const value = decodeURIComponent(rest.join('=')).trim();
      if (value === 'fr' || value === 'es' || value === 'en' || value === 'zh') return value;
    }
  }
  for (const locale of ['fr', 'es', 'zh'] as const) if (pathname?.startsWith('/' + locale)) return locale;
  return isAppExperiencePath(pathname) || pathname === '/login' ? defaultExperienceLocale : 'en';
}
