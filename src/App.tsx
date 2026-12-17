import React, { Suspense, lazy, useState, useEffect } from 'react';
import { Language, PhotoSeries } from './types';
import { ClientSession } from './data/clientPortalData';
import { Loader } from './components/Loader';
import { CustomCursor } from './components/CustomCursor';
import { Particles } from './components/Particles';
import { Navigation } from './components/Navigation';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { Portfolio } from './components/Portfolio';
import { CVSection } from './components/CVSection';
import { Mission } from './components/Mission';
import { Services } from './components/Services';
import { Contact } from './components/Contact';
import type { PreselectedGenrePayload } from './components/contact/BookingInquiryForm';
import { Footer } from './components/Footer';
import { BackToTopLens } from './components/BackToTopLens';
import { ClientSessionRibbon } from './components/ClientSessionRibbon';
import type { AdminTab } from './components/admin/AdminStudioModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useSiteCMS } from './context/SiteCMSContext';
import { SiteSectionId } from './types/cms';
import { safeRun } from './utils/errorDiagnostics';
import {
  clearCVHash,
  clearPortalRoute,
  openClientPinInHistory,
  parseAdminOrPublicRoute,
  resetAdminRouteToRoot,
  resolveInitialLanguage,
  usePortfolioImagePreloader,
} from './utils/appRouting';

const ClientPortal = lazy(() =>
  import('./components/ClientPortal').then((m) => ({ default: m.ClientPortal }))
);
const ClientPortalHeader = lazy(() =>
  import('./components/ClientPortalHeader').then((m) => ({ default: m.ClientPortalHeader }))
);
const CinemaLightbox = lazy(() =>
  import('./components/CinemaLightbox').then((m) => ({ default: m.CinemaLightbox }))
);
const CVDossierModal = lazy(() =>
  import('./components/CVDossierModal').then((m) => ({ default: m.CVDossierModal }))
);
const PrintableCVSheet = lazy(() =>
  import('./components/cv/PrintableCVSheet').then((m) => ({ default: m.PrintableCVSheet }))
);
const AdminStudioModal = lazy(() =>
  import('./components/admin/AdminStudioModal').then((m) => ({ default: m.AdminStudioModal }))
);

export const App: React.FC = () => {
  const [currentLang, setCurrentLang] = useState<Language>(resolveInitialLanguage);
  const [lightboxSeries, setLightboxSeries] = useState<PhotoSeries | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number>(0);
  const [lightboxInitialMode, setLightboxInitialMode] = useState<'default' | 'exif' | 'wallart'>('default');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeClientSession, setActiveClientSession] = useState<ClientSession | null>(null);
  const [isCloudClientSession, setIsCloudClientSession] = useState<boolean>(false);
  const [clientFavorites, setClientFavorites] = useState<Record<string, boolean>>({});
  const [clientNotes, setClientNotes] = useState<Record<string, string>>({});
  const [clientRatings, setClientRatings] = useState<Record<string, number>>({});
  const [isClientIsolated, setIsClientIsolated] = useState<boolean>(false);
  const [isClientPortalOpen, setIsClientPortalOpen] = useState<boolean>(false);
  const [isCVDossierOpen, setIsCVDossierOpen] = useState<boolean>(false);
  const [isAdminStudioOpen, setIsAdminStudioOpen] = useState<boolean>(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('content');
  const [portalLaunchKey, setPortalLaunchKey] = useState<number>(0);
  const [preselectedBooking, setPreselectedBooking] = useState<PreselectedGenrePayload | null>(null);

  const { cloudLoaded, layout, seo, portfolioSeries, getTranslation } = useSiteCMS();
  const activeDict = getTranslation(currentLang);
  const clientSelectedCount = Object.values(clientFavorites).filter(Boolean).length;

  usePortfolioImagePreloader(portfolioSeries);

  useEffect(() => {
    if (!cloudLoaded) return;
    safeRun(
      'App.Locale',
      'applyDefaultCmsLanguage',
      () => {
        const hasUrlOverride = new URLSearchParams(window.location.search).get('lang');
        const hasSessionChoice = sessionStorage.getItem('eao_session_lang');
        if (!hasUrlOverride && !hasSessionChoice && (layout.defaultLang === 'ar' || layout.defaultLang === 'en')) {
          setCurrentLang(layout.defaultLang);
        }
      },
      undefined,
      'warning'
    );
  }, [cloudLoaded, layout.defaultLang]);

  // Sync document language, direction, and dynamic White-Label SEO metadata
  useEffect(() => {
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';
    document.body.setAttribute('dir', currentLang === 'ar' ? 'rtl' : 'ltr');

    const customTitle = (currentLang === 'ar' ? seo.siteTitleAr : seo.siteTitleEn) || activeDict.pageTitle;
    const customDesc = (currentLang === 'ar' ? seo.metaDescriptionAr : seo.metaDescriptionEn) || '';
    document.title = customTitle;

    const updateMeta = (selector: string, content: string, attrName: 'name' | 'property', attrVal: string) => {
      if (!content) return;
      let el = document.querySelector<HTMLMetaElement>(selector);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, attrVal);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    updateMeta('meta[name="description"]', customDesc, 'name', 'description');
    updateMeta('meta[property="og:title"]', customTitle, 'property', 'og:title');
    updateMeta('meta[property="og:description"]', customDesc, 'property', 'og:description');
    if (seo.ogImageUrl) {
      updateMeta('meta[property="og:image"]', seo.ogImageUrl, 'property', 'og:image');
    }
  }, [
    currentLang,
    seo.siteTitleAr,
    seo.siteTitleEn,
    seo.metaDescriptionAr,
    seo.metaDescriptionEn,
    seo.ogImageUrl,
    activeDict.pageTitle,
  ]);

  // Listen for hash and pathname triggers: #portal?pin=..., /admin or /studio, #cv-dossier
  useEffect(() => {
    const handleNavigationRoutes = () => {
      safeRun(
        'App.Router',
        'handleNavigationRoutes',
        () => {
          const parsed = parseAdminOrPublicRoute();
          if (parsed.adminTab) setAdminInitialTab(parsed.adminTab);
          setIsAdminStudioOpen(parsed.isAdminRoute);
          if (parsed.openCVDossier) setIsCVDossierOpen(true);
          if (parsed.openClientPortal) setIsClientPortalOpen(true);
        },
        undefined,
        'warning'
      );
    };

    handleNavigationRoutes();
    window.addEventListener('hashchange', handleNavigationRoutes);
    window.addEventListener('popstate', handleNavigationRoutes);
    return () => {
      window.removeEventListener('hashchange', handleNavigationRoutes);
      window.removeEventListener('popstate', handleNavigationRoutes);
    };
  }, []);

  const toggleLanguage = () => {
    setCurrentLang((prev) => {
      const next = prev === 'ar' ? 'en' : 'ar';
      safeRun(
        'App.Locale',
        'persistSessionLanguage',
        () => {
          sessionStorage.setItem('eao_session_lang', next);
        },
        undefined,
        'warning'
      );
      return next;
    });
  };

  const handleOpenLightbox = (
    series: PhotoSeries,
    photoIndex: number,
    mode: 'default' | 'exif' | 'wallart' = 'default'
  ) => {
    setLightboxSeries(series);
    setLightboxIndex(photoIndex);
    setLightboxInitialMode(mode);
  };

  const handleCloseLightbox = () => {
    setLightboxSeries(null);
    setLightboxInitialMode('default');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 4000);
  };

  const clearClientSessionState = (notify = false) => {
    setActiveClientSession(null);
    setIsCloudClientSession(false);
    setClientFavorites({});
    setClientNotes({});
    setClientRatings({});
    setIsClientIsolated(false);
    setIsClientPortalOpen(false);
    if (notify) {
      showToast(currentLang === 'ar' ? 'تم قفل جلسة العميل والخروج بأمان' : 'Client session locked');
    }
  };

  const handlePortalSessionStateChange = (session: ClientSession | null, isCloud?: boolean) => {
    setActiveClientSession(session);
    if (typeof isCloud === 'boolean') setIsCloudClientSession(isCloud);
    if (!session) {
      setIsCloudClientSession(false);
      setClientFavorites({});
      setClientNotes({});
      setClientRatings({});
    }
  };

  const handleSelectServiceForBooking = (genreId: string, serviceTitle: string) => {
    setPreselectedBooking((prev) => ({
      genreId,
      serviceTitle,
      tick: prev ? prev.tick + 1 : 1,
    }));
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    showToast(
      currentLang === 'ar'
        ? `تم تحديد الخدمة في نموذج الحجز أسفله: ${serviceTitle}`
        : `Service pre-selected in Booking Form: ${serviceTitle}`
    );
  };

  // Allows the photographer/admin to launch any client's live proofing portal in 1 click
  const handleOpenClientSessionFromAdmin = (pin: string) => {
    const trimmedPin = pin.trim();
    if (!trimmedPin) return;
    clearClientSessionState(false);
    setPortalLaunchKey((prev) => prev + 1);
    openClientPinInHistory(trimmedPin);
    setIsAdminStudioOpen(false);
    setIsClientPortalOpen(true);
  };

  const renderClientPortalInstance = (isolated: boolean, keyProp?: number) => (
    <Suspense fallback={null}>
      <ClientPortal
        key={keyProp}
        currentLang={currentLang}
        onShowToast={showToast}
        onOpenLightbox={handleOpenLightbox}
        isIsolatedMode={isolated}
        onToggleIsolatedMode={setIsClientIsolated}
        sharedSession={activeClientSession}
        sharedIsCloudSession={isCloudClientSession}
        sharedFavorites={clientFavorites}
        sharedNotes={clientNotes}
        sharedRatings={clientRatings}
        onSessionStateChange={handlePortalSessionStateChange}
        onFavoritesChange={setClientFavorites}
        onNotesChange={setClientNotes}
        onRatingsChange={setClientRatings}
        onClose={() => {
          if (isolated) setIsClientIsolated(false);
          setIsClientPortalOpen(false);
          if (!isolated) clearPortalRoute();
        }}
      />
    </Suspense>
  );

  return (
    <>
      {!isAdminStudioOpen && (
        <>
          <Loader currentLang={currentLang} />
          <CustomCursor />
          <Particles />

          {activeClientSession && !isClientIsolated && (
            <ClientSessionRibbon
              currentLang={currentLang}
              session={activeClientSession}
              isIsolated={isClientIsolated}
              onToggleIsolated={() => setIsClientIsolated(!isClientIsolated)}
              onLockAndExit={() => clearClientSessionState(true)}
            />
          )}

          {activeClientSession && isClientIsolated ? (
            <Suspense fallback={null}>
              <ClientPortalHeader
                currentLang={currentLang}
                activeSession={activeClientSession}
                selectedCount={clientSelectedCount}
                onToggleLang={toggleLanguage}
                onToggleIsolated={() => setIsClientIsolated(false)}
                isIsolated={true}
                onLogout={() => clearClientSessionState(true)}
              />
            </Suspense>
          ) : (
            <ErrorBoundary scope="section" moduleName="Navigation" currentLang={currentLang}>
              <Navigation
                currentLang={currentLang}
                onToggleLang={toggleLanguage}
                onOpenCVDossier={() => setIsCVDossierOpen(true)}
                onOpenClientPortal={() => setIsClientPortalOpen(true)}
              />
            </ErrorBoundary>
          )}
        </>
      )}

      {!isAdminStudioOpen && (
        <main>
          {activeClientSession && isClientIsolated ? (
            <div className="isolated-client-view">
              <ErrorBoundary
                scope="section"
                moduleName="Client Portal"
                currentLang={currentLang}
                onReset={() => {
                  setIsClientIsolated(false);
                  setIsClientPortalOpen(false);
                }}
              >
                {renderClientPortalInstance(true)}
              </ErrorBoundary>
            </div>
          ) : (
            <>
              {(Array.isArray(layout.sectionOrder)
                ? layout.sectionOrder
                : (['hero', 'about', 'cv', 'portfolio', 'services', 'mission', 'contact'] as SiteSectionId[])
              )
                .filter(
                  (sectionId) =>
                    !(Array.isArray(layout.hiddenSections) ? layout.hiddenSections : []).includes(
                      sectionId
                    )
                )
                .map((sectionId: SiteSectionId) => {
                  switch (sectionId) {
                    case 'hero':
                      return (
                        <ErrorBoundary key="hero" scope="section" moduleName="Hero" currentLang={currentLang}>
                          <Hero currentLang={currentLang} />
                        </ErrorBoundary>
                      );
                    case 'about':
                      return (
                        <ErrorBoundary key="about" scope="section" moduleName="About" currentLang={currentLang}>
                          <About currentLang={currentLang} />
                        </ErrorBoundary>
                      );
                    case 'cv':
                      return (
                        <ErrorBoundary
                          key="cv"
                          scope="section"
                          moduleName="Curriculum Vitae"
                          currentLang={currentLang}
                        >
                          <CVSection
                            currentLang={currentLang}
                            onOpenFullDossier={() => setIsCVDossierOpen(true)}
                            onShowToast={showToast}
                          />
                        </ErrorBoundary>
                      );
                    case 'portfolio':
                      return (
                        <ErrorBoundary
                          key="portfolio"
                          scope="section"
                          moduleName="Portfolio Gallery"
                          currentLang={currentLang}
                        >
                          <Portfolio
                            currentLang={currentLang}
                            onOpenLightbox={handleOpenLightbox}
                            onShowToast={showToast}
                          />
                        </ErrorBoundary>
                      );
                    case 'mission':
                      return (
                        <ErrorBoundary key="mission" scope="section" moduleName="Mission" currentLang={currentLang}>
                          <Mission currentLang={currentLang} />
                        </ErrorBoundary>
                      );
                    case 'services':
                      return (
                        <ErrorBoundary key="services" scope="section" moduleName="Services" currentLang={currentLang}>
                          <Services
                            currentLang={currentLang}
                            onSelectService={handleSelectServiceForBooking}
                          />
                        </ErrorBoundary>
                      );
                    case 'contact':
                      return (
                        <ErrorBoundary
                          key="contact"
                          scope="section"
                          moduleName="Contact & Booking"
                          currentLang={currentLang}
                        >
                          <Contact
                            currentLang={currentLang}
                            onShowToast={showToast}
                            preselectedGenre={preselectedBooking}
                          />
                        </ErrorBoundary>
                      );
                    default:
                      return null;
                  }
                })}
            </>
          )}
        </main>
      )}

      {isClientPortalOpen && !isClientIsolated && (
        <div className="portal-modal-overlay" role="dialog" aria-modal="true">
          <div className="portal-modal-dialog">
            <ErrorBoundary
              scope="modal"
              moduleName="Client Portal Modal"
              currentLang={currentLang}
              onReset={() => setIsClientPortalOpen(false)}
            >
              {renderClientPortalInstance(false, portalLaunchKey)}
            </ErrorBoundary>
          </div>
        </div>
      )}

      {isCVDossierOpen && (
        <ErrorBoundary
          scope="modal"
          moduleName="CV Dossier Modal"
          currentLang={currentLang}
          onReset={() => setIsCVDossierOpen(false)}
        >
          <Suspense fallback={null}>
            <CVDossierModal
              currentLang={currentLang}
              onClose={() => {
                setIsCVDossierOpen(false);
                clearCVHash();
              }}
              onShowToast={showToast}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {isAdminStudioOpen && (
        <ErrorBoundary
          scope="modal"
          moduleName="Luxe Studio OS"
          currentLang={currentLang}
          onReset={() => setIsAdminStudioOpen(false)}
        >
          <Suspense fallback={null}>
            <AdminStudioModal
              currentLang={currentLang}
              initialTab={adminInitialTab}
              onToggleLang={toggleLanguage}
              onShowToast={showToast}
              onOpenClientSession={handleOpenClientSessionFromAdmin}
              onClose={() => {
                setIsAdminStudioOpen(false);
                resetAdminRouteToRoot();
              }}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {!isAdminStudioOpen && !isClientIsolated && (
        <ErrorBoundary scope="section" moduleName="Footer" currentLang={currentLang}>
          <Footer
            currentLang={currentLang}
            onOpenCVDossier={() => setIsCVDossierOpen(true)}
            onOpenClientPortal={() => setIsClientPortalOpen(true)}
          />
        </ErrorBoundary>
      )}

      <BackToTopLens
        currentLang={currentLang}
        hidden={
          isAdminStudioOpen ||
          isClientPortalOpen ||
          isCVDossierOpen ||
          Boolean(lightboxSeries)
        }
      />

      {!isAdminStudioOpen && lightboxSeries && (
        <ErrorBoundary
          scope="modal"
          moduleName="Cinema Lightbox & Wall Art"
          currentLang={currentLang}
          onReset={handleCloseLightbox}
        >
          <Suspense fallback={null}>
            <CinemaLightbox
              currentLang={currentLang}
              series={lightboxSeries}
              currentIndex={lightboxIndex}
              initialMode={lightboxInitialMode}
              onClose={handleCloseLightbox}
              onSelectPhoto={setLightboxIndex}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {!isAdminStudioOpen && (
        <Suspense fallback={null}>
          <PrintableCVSheet currentLang={currentLang} />
        </Suspense>
      )}

      {toastMessage && (
        <div className="toast-notice" role="alert">
          {toastMessage}
        </div>
      )}
    </>
  );
};

export default App;
