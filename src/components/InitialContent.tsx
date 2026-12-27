import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { initialContentFor } from "@/lib/prerender";

/**
 * Affiche le contenu déjà présent dans la page à l'arrivée du visiteur, le temps que le code
 * ou les données de la page se chargent. Sans contenu enregistré, affiche `fallback`.
 */
const InitialContent = ({ fallback }: { fallback: ReactNode }) => {
  const { pathname } = useLocation();
  const html = initialContentFor(pathname);
  if (!html) return <>{fallback}</>;
  return <div aria-busy="true" dangerouslySetInnerHTML={{ __html: html }} />;
};

export default InitialContent;
