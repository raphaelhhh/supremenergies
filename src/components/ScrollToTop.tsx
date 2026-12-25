import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/**
 * Remonte en haut de page à chaque changement de page.
 * Sans cela, un lien du pied de page ouvre la nouvelle page déjà défilée tout en bas.
 * Le bouton « retour » du navigateur et les liens vers une ancre (#...) ne sont pas concernés.
 */
const ScrollToTop = () => {
  const { pathname, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    if (navigationType === "POP" || hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash, navigationType]);

  return null;
};

export default ScrollToTop;
