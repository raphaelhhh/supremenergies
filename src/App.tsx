
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import FranceRenovBanner from "./components/FranceRenovBanner";
import Index from "./pages/Index";
import StickyMobileCTA from "./components/StickyMobileCTA";
import ExitIntentPopup from "./components/ExitIntentPopup";
import ScrollCTA from "./components/ScrollCTA";
import CookieBanner from "./components/CookieBanner";
import { lazy, Suspense, useEffect, type ComponentType } from "react";
import { loadGoogleAds } from "./lib/google-ads";
import { loadMetaPixel } from "./lib/meta-pixel";
import { onConsentChange } from "./lib/consent";
import AudienceTracker from "./components/AudienceTracker";
import ScrollToTop from "@/components/ScrollToTop";
import InitialContent from "@/components/InitialContent";
import { isPrerendering } from "@/lib/prerender";
import blogConsolidation from "./data/blog-consolidation.json";

// Chaque page est chargée seulement quand on l'ouvre : la page d'accueil n'embarque plus
// le code de toutes les autres pages. Si un fichier manque après une mise à jour du site
// (onglet resté ouvert), on recharge la page une fois pour récupérer la nouvelle version.
const RELOAD_FLAG = "supremenergies:page-reload";
function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) { // eslint-disable-line @typescript-eslint/no-explicit-any
  return lazy(async () => {
    try {
      const page = await load();
      sessionStorage.removeItem(RELOAD_FLAG);
      return page;
    } catch (error) {
      if (!sessionStorage.getItem(RELOAD_FLAG)) {
        sessionStorage.setItem(RELOAD_FLAG, "1");
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }
      throw error;
    }
  });
}

const About = lazyPage(() => import("./pages/About"));
const Services = lazyPage(() => import("./pages/Services"));
const Blog = lazyPage(() => import("./pages/Blog"));
const BlogCategoryPage = lazyPage(() => import("./pages/BlogCategory"));
const Contact = lazyPage(() => import("./pages/Contact"));
const BlogPost = lazyPage(() => import("./pages/BlogPost"));
const NotFound = lazyPage(() => import("./pages/NotFound"));
const TermsOfService = lazyPage(() => import("./pages/TermsOfService"));
const PrivacyPolicy = lazyPage(() => import("./pages/PrivacyPolicy"));
const LegalNotices = lazyPage(() => import("./pages/LegalNotices"));
const Withdrawal = lazyPage(() => import("./pages/Withdrawal"));
const DataRights = lazyPage(() => import("./pages/DataRights"));
const CookiePolicy = lazyPage(() => import("./pages/CookiePolicy"));
const IsolationThermique = lazyPage(() => import("./pages/services/IsolationThermique"));
const PompeAChaleur = lazyPage(() => import("./pages/services/PompeAChaleur"));
const PanneauxSolaires = lazyPage(() => import("./pages/services/PanneauxSolaires"));
const RenovationGlobale = lazyPage(() => import("./pages/services/RenovationGlobale"));
const ZoneLocale = lazyPage(() => import("./pages/ZoneLocale"));
const ServiceCity = lazyPage(() => import("./pages/ServiceCity"));
const SimulateurAides = lazyPage(() => import("./pages/SimulateurAides"));
const Temoignages = lazyPage(() => import("./pages/Temoignages"));
const DevisGratuit = lazyPage(() => import("./pages/DevisGratuit"));
const RegionHautsDeFrance = lazyPage(() => import("./pages/RegionHautsDeFrance"));
const AidesRenovation2026 = lazyPage(() => import("./pages/AidesRenovation2026"));
const PompeAChaleur2026 = lazyPage(() => import("./pages/PompeAChaleur2026"));
const Auth = lazyPage(() => import("./pages/Auth"));
const AdminDashboard = lazyPage(() => import("./pages/AdminDashboard"));
const OAuthConsent = lazyPage(() => import("./pages/OAuthConsent"));
const PlanDuSite = lazyPage(() => import("./pages/PlanDuSite"));
const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Pendant la fabrication des pages, aucun outil de publicité ne doit se charger.
    if (isPrerendering) return;
    const load = () => { void loadGoogleAds(); void loadMetaPixel(); };
    load();
    return onConsentChange(load);
  }, []);

  return (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          {!isPrerendering && <AudienceTracker />}
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[120] focus:bg-background focus:p-3 focus:text-foreground">Aller au contenu</a>
            <main id="main-content" tabIndex={-1} className="flex-grow">
              <Suspense fallback={<InitialContent fallback={<div className="min-h-screen" aria-busy="true" />} />}>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/about" element={<About />} />
                <Route path="/services" element={<Services />} />
                <Route path="/services/isolation-thermique" element={<IsolationThermique />} />
                <Route path="/services/pompe-a-chaleur" element={<PompeAChaleur />} />
                <Route path="/services/panneaux-solaires" element={<PanneauxSolaires />} />
                <Route path="/services/renovation-globale" element={<RenovationGlobale />} />
                {/* SEO local : pages service × ville (longue traîne) */}
                <Route path="/services/:service/:ville" element={<ServiceCity />} />
                <Route path="/blog" element={<Blog />} />
                <Route path="/blog/categorie/:slug" element={<BlogCategoryPage />} />
                {Object.entries(blogConsolidation.redirects).map(([from, to]) => (
                  <Route key={from} path={from} element={<Navigate to={to} replace />} />
                ))}
                <Route path="/blog/:id" element={<BlogPost />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/zones/:ville" element={<ZoneLocale />} />
                <Route path="/simulateur-aides" element={<SimulateurAides />} />
                <Route path="/temoignages" element={<Temoignages />} />
                <Route path="/devis-gratuit" element={<DevisGratuit />} />
                <Route path="/region/hauts-de-france" element={<RegionHautsDeFrance />} />
                <Route path="/aides-renovation-2026" element={<AidesRenovation2026 />} />
                <Route path="/pompe-a-chaleur-2026" element={<PompeAChaleur2026 />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/conditions-generales" element={<TermsOfService />} />
                <Route path="/politique-confidentialite" element={<PrivacyPolicy />} />
                <Route path="/politique-cookies" element={<CookiePolicy />} />
                <Route path="/retractation" element={<Withdrawal />} />
                <Route path="/exercer-mes-droits" element={<DataRights />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/legal" element={<LegalNotices />} />
                <Route path="/mentions-legales" element={<LegalNotices />} />
                <Route path="/plan-du-site" element={<PlanDuSite />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/.lovable/oauth/consent" element={<OAuthConsent />} />
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/leads" element={<AdminDashboard />} />

                <Route path="*" element={<NotFound />} />

              </Routes>
              </Suspense>
            </main>
            <FranceRenovBanner />
            <Footer />
            <StickyMobileCTA />
            <ScrollCTA />
            {!isPrerendering && <ExitIntentPopup />}
            {!isPrerendering && <CookieBanner />}
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
  );
};

export default App;
