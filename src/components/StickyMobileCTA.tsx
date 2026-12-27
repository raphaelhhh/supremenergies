import { Phone, FileText } from "lucide-react";
import { Link, useLocation } from "react-router-dom";

const QUOTE_FORM =
  "/devis-gratuit";

/**
 * Barre CTA sticky en bas d'écran sur mobile uniquement.
 * Visible sur toutes les pages sauf admin / formulaire / 404.
 */
const StickyMobileCTA = () => {
  const { pathname } = useLocation();
  const hidden =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/auth") ||
    pathname === "/devis-gratuit";

  if (hidden) return null;

  const handleCall = () => {
    if (typeof window !== "undefined" && (window as unknown as { dataLayer?: unknown[] }).dataLayer) {
      (window as unknown as { dataLayer: unknown[] }).dataLayer.push({
        event: "cta_click",
        cta_type: "phone",
        cta_location: "sticky_mobile",
      });
    }
  };

  const handleQuote = () => {
    if (typeof window !== "undefined" && (window as unknown as { dataLayer?: unknown[] }).dataLayer) {
      (window as unknown as { dataLayer: unknown[] }).dataLayer.push({
        event: "cta_click",
        cta_type: "quote",
        cta_location: "sticky_mobile",
      });
    }
  };

  return (
    <>
    {/* Réserve la hauteur de la barre pour qu'elle ne masque pas la fin du pied de page. */}
    <div aria-hidden="true" className="md:hidden h-12 box-content pb-[env(safe-area-inset-bottom)] bg-supreme-dark" />
    <div
      className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-white border-t shadow-[0_-4px_20px_rgba(0,0,0,0.08)] flex pb-[env(safe-area-inset-bottom)]"
      role="region"
      aria-label="Actions rapides"
    >
      <a
        href="tel:0186046889"
        onClick={handleCall}
        className="flex-1 flex items-center justify-center gap-2 py-3 text-supreme-primary font-semibold border-r border-gray-100"
      >
        <Phone size={18} /> Appeler
      </a>
      <Link
        to={QUOTE_FORM}
        onClick={handleQuote}
        className="flex-1 flex items-center justify-center gap-2 py-3 bg-supreme-accent text-supreme-dark font-semibold"
      >
        <FileText size={18} /> Devis gratuit
      </Link>
    </div>
    </>
  );
};

export default StickyMobileCTA;
