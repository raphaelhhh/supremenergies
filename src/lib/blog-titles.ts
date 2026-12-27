// Titres et extraits corrigés des articles, pour les listes (blog, pied de page, articles liés).
//
// Fichier volontairement léger : il est chargé sur toutes les pages. Les passages corrigés,
// bien plus lourds, restent dans blog-corrections.json et ne sont chargés qu'à l'ouverture
// d'un article. Un test vérifie que les deux fichiers disent la même chose.
import titles from "../data/blog-titles.json";

const corrected = titles as Record<string, { title?: string; excerpt?: string }>;

type Listed = { slug: string; title?: string | null; excerpt?: string | null };

/** Une liste d'articles avec les titres et extraits à jour. */
export function withCorrectedTitles<T extends Listed>(posts: T[]): T[] {
  return posts.map((post) => {
    const fix = corrected[post.slug];
    if (!fix) return post;
    const next: T = { ...post };
    if (fix.title && "title" in post) next.title = fix.title;
    if (fix.excerpt && "excerpt" in post) next.excerpt = fix.excerpt;
    return next;
  });
}
