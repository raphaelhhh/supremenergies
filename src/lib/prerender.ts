// Pages « déjà remplies » : à la fabrication du site, scripts/prerender-content.mjs ouvre
// chaque page dans un navigateur et enregistre son contenu dans le fichier HTML servi.
// Les moteurs de recherche lisent ainsi le texte sans exécuter le code de la page.
//
// Côté visiteur, React reconstruit la page à l'identique. Le temps que le code de la page
// arrive, on réaffiche le contenu enregistré au lieu d'un écran vide : pas de clignotement.

type PrerenderWindow = Window & { __PRERENDER__?: boolean };

/** Vrai pendant la fabrication des pages : pas de bandeau cookies, pas de mesure, pas de pub. */
export const isPrerendering = typeof window !== "undefined" && (window as PrerenderWindow).__PRERENDER__ === true;

let initial: { path: string; html: string } | null = null;

/** À appeler avant le démarrage de React : garde le contenu principal déjà présent dans la page. */
export function captureInitialContent(root: HTMLElement) {
  const main = root.querySelector("#main-content");
  const html = main?.innerHTML.trim();
  initial = html ? { path: window.location.pathname, html } : null;
}

/**
 * Contenu enregistré de la page d'arrivée, tant que le visiteur n'en est pas sorti.
 * Dès qu'une autre page est demandée, il est oublié : il ne doit servir qu'une fois.
 */
export function initialContentFor(pathname: string): string | null {
  if (!initial) return null;
  if (initial.path !== pathname) {
    initial = null;
    return null;
  }
  return initial.html;
}
