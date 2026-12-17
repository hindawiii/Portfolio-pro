import { useEffect, useRef } from 'react';
import type { AdminTab } from '../components/admin/AdminStudioModal';
import { getPhotoUrl } from '../data/portfolioData';
import { Language, PhotoSeries } from '../types';
import { safeRun } from './errorDiagnostics';

const APP_BASE_PATH = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');

export function getRelativeRoutePath(pathname: string): string {
  const raw = pathname || '/';
  let stripped = raw;
  if (APP_BASE_PATH && raw.toLowerCase().startsWith(APP_BASE_PATH.toLowerCase())) {
    stripped = raw.slice(APP_BASE_PATH.length) || '/';
  }
  const normalized = stripped.replace(/\/+$/, '') || '/';
  return normalized.startsWith('/') ? normalized : `/${normalized}`;
}

export function buildAppHref(subRoute: string = '/'): string {
  const cleanSub = subRoute.startsWith('/') ? subRoute : `/${subRoute}`;
  if (cleanSub === '/') {
    return APP_BASE_PATH ? `${APP_BASE_PATH}/` : '/';
  }
  return `${APP_BASE_PATH}${cleanSub}`;
}

export function resolveInitialLanguage(): Language {
  // Purge legacy persistent keys so old cached sessions never override default language
  safeRun(
    'App.Locale',
    'purgeLegacyStorageKeys',
    () => {
      localStorage.removeItem('eao_lang');
      localStorage.removeItem('eao_locale_v2');
    },
    undefined,
    'warning'
  );

  const queryLang = safeRun<Language | null>(
    'App.Locale',
    'readUrlLanguageParam',
    () => {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (urlLang === 'ar' || urlLang === 'en') {
        sessionStorage.setItem('eao_session_lang', urlLang);
        return urlLang;
      }
      return null;
    },
    null,
    'warning'
  );
  if (queryLang) return queryLang;

  const sessionLang = safeRun<Language | null>(
    'App.Locale',
    'readSessionLanguage',
    () => {
      const sessionSaved = sessionStorage.getItem('eao_session_lang');
      return sessionSaved === 'ar' || sessionSaved === 'en' ? sessionSaved : null;
    },
    null,
    'warning'
  );
  if (sessionLang) return sessionLang;

  return 'en';
}

export interface ParsedAppRoute {
  isAdminRoute: boolean;
  adminTab?: AdminTab;
  openCVDossier: boolean;
  openClientPortal: boolean;
}

const VALID_ADMIN_TABS: AdminTab[] = [
  'content',
  'portfolio',
  'catalog',
  'cv',
  'bookings',
  'clients',
  'theme',
  'layout',
  'backups',
  'developer',
];

export function parseAdminOrPublicRoute(): ParsedAppRoute {
  const hash = (window.location.hash || '').toLowerCase();
  const path = getRelativeRoutePath(window.location.pathname).toLowerCase();

  const isDeveloperRoute =
    path === '/developer' ||
    path.startsWith('/developer/') ||
    path === '/admin/developer' ||
    hash.startsWith('#developer');

  const isLegacyStudioRoute =
    path === '/studio' || path.startsWith('/studio/') || hash.startsWith('#studio');

  const isAdminRoute =
    isDeveloperRoute ||
    isLegacyStudioRoute ||
    path === '/admin' ||
    path.startsWith('/admin/') ||
    hash.startsWith('#admin');

  if (isLegacyStudioRoute) {
    const subPath = path.startsWith('/studio/') ? path.slice('/studio'.length) : '';
    history.replaceState(null, '', `${buildAppHref(`/admin${subPath}`)}${window.location.search}`);
  }

  let adminTab: AdminTab | undefined;
  if (isAdminRoute) {
    adminTab = 'content';
    if (isDeveloperRoute) {
      adminTab = 'developer';
    } else if (path.startsWith('/admin/')) {
      const seg = path.slice('/admin/'.length).split('/')[0] as AdminTab;
      if (VALID_ADMIN_TABS.includes(seg)) adminTab = seg;
    }
  }

  const isCleanPortalPath =
    path === '/panel' ||
    path.startsWith('/panel/') ||
    path === '/portal' ||
    path.startsWith('/portal/') ||
    path === '/client' ||
    path.startsWith('/client/');

  const openCVDossier = !isAdminRoute && hash.startsWith('#cv-dossier');
  const openClientPortal =
    !isAdminRoute &&
    !openCVDossier &&
    (isCleanPortalPath ||
      hash.startsWith('#panel') ||
      hash.startsWith('#client-portal') ||
      hash.startsWith('#portal'));

  return {
    isAdminRoute,
    adminTab,
    openCVDossier,
    openClientPortal,
  };
}

export function clearPortalRoute() {
  safeRun(
    'App.Router',
    'clearPortalRoute',
    () => {
      const path = getRelativeRoutePath(window.location.pathname).toLowerCase();
      const hash = (window.location.hash || '').toLowerCase();
      const isPortalPath =
        path === '/panel' ||
        path.startsWith('/panel/') ||
        path === '/portal' ||
        path.startsWith('/portal/') ||
        path === '/client' ||
        path.startsWith('/client/');
      const isPortalHash =
        hash.startsWith('#panel') ||
        hash.startsWith('#client-portal') ||
        hash.startsWith('#portal');
      if (isPortalPath || isPortalHash) {
        const params = new URLSearchParams(window.location.search);
        params.delete('pin');
        const nextSearch = params.toString() ? `?${params.toString()}` : '';
        history.replaceState(null, '', `${buildAppHref('/')}${nextSearch}`);
      }
    },
    undefined,
    'warning'
  );
}

export function clearCVHash() {
  safeRun(
    'App.Router',
    'clearCVHash',
    () => {
      if (window.location.hash.startsWith('#cv-dossier')) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    },
    undefined,
    'warning'
  );
}

export function resetAdminRouteToRoot() {
  safeRun(
    'App.Router',
    'resetAdminRouteToRoot',
    () => {
      const path = getRelativeRoutePath(window.location.pathname).toLowerCase();
      const hash = (window.location.hash || '').toLowerCase();
      if (
        path === '/admin' ||
        path.startsWith('/admin/') ||
        path === '/studio' ||
        path.startsWith('/studio/') ||
        path === '/developer' ||
        path.startsWith('/developer/') ||
        hash.startsWith('#admin') ||
        hash.startsWith('#studio') ||
        hash.startsWith('#developer')
      ) {
        history.replaceState(null, '', `${buildAppHref('/')}${window.location.search}`);
      }
    },
    undefined,
    'warning'
  );
}

export function openClientPinInHistory(pin: string) {
  safeRun(
    'App.Router',
    'openClientSessionFromAdmin',
    () => {
      const path = getRelativeRoutePath(window.location.pathname).toLowerCase();
      const isWorkspacePath =
        path === '/admin' ||
        path.startsWith('/admin/') ||
        path === '/studio' ||
        path.startsWith('/studio/') ||
        path === '/developer' ||
        path.startsWith('/developer/');
      const basePath = isWorkspacePath ? buildAppHref('/') : window.location.pathname;
      const targetUrl = `${basePath}${window.location.search}#portal?pin=${encodeURIComponent(pin)}`;
      history.replaceState(null, '', targetUrl);
    },
    undefined,
    'warning'
  );
}

export function usePortfolioImagePreloader(portfolioSeries: PhotoSeries[]) {
  const preloadedUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    let timerId: ReturnType<typeof globalThis.setTimeout> | undefined;
    let idleId: number | undefined;

    safeRun(
      'App.Preloader',
      'preloadPortfolioPhotos',
      () => {
        const navConn = (
          navigator as Navigator & {
            connection?: { saveData?: boolean; effectiveType?: string };
          }
        ).connection;
        if (navConn?.saveData) return;
        const isSlowNet = navConn?.effectiveType === 'slow-2g' || navConn?.effectiveType === '2g';

        const urls: string[] = [];
        const safeSeries = Array.isArray(portfolioSeries) ? portfolioSeries : [];
        safeSeries.forEach((series) => {
          if (series?.visible === false) return;
          const photos = Array.isArray(series?.photos) ? series.photos : [];
          // On slow networks preload only lead frames; on standard connections prioritize first 12 frames
          const sliceLimit = isSlowNet ? 1 : 4;
          photos.slice(0, sliceLimit).forEach((photo) => {
            if (!photo?.file) return;
            const url = getPhotoUrl(series.folder, photo.file);
            if (url && !preloadedUrlsRef.current.has(url)) {
              preloadedUrlsRef.current.add(url);
              urls.push(url);
            }
          });
        });

        const cappedUrls = isSlowNet ? urls.slice(0, 3) : urls.slice(0, 14);
        if (cappedUrls.length === 0) return;

        let qIdx = 0;
        const loadNext = () => {
          if (cancelled || qIdx >= cappedUrls.length) return;
          const img = new Image();
          img.decoding = 'async';
          img.src = cappedUrls[qIdx++];
          timerId = globalThis.setTimeout(loadNext, isSlowNet ? 180 : 90);
        };

        if (typeof window.requestIdleCallback === 'function') {
          idleId = window.requestIdleCallback(() => loadNext());
        } else {
          timerId = globalThis.setTimeout(loadNext, 280);
        }
      },
      undefined,
      'warning'
    );

    return () => {
      cancelled = true;
      if (timerId !== undefined) globalThis.clearTimeout(timerId);
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [portfolioSeries]);
}
