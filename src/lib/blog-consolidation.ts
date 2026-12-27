import consolidation from "@/data/blog-consolidation.json";
import { withCorrectedTitles } from "./blog-titles";

/** Adresses d'articles fusionnés dans un autre article (voir src/data/blog-consolidation.json). */
const mergedSlugs = new Set(Object.keys(consolidation.redirects).map((path) => path.replace("/blog/", "")));

/**
 * Retire d'une liste les articles fusionnés : seul l'article gardé pour chaque sujet est affiché.
 * Les articles gardés sortent avec leur titre et leur extrait corrigés (src/lib/blog-titles.ts),
 * pour que toutes les listes du site montrent le même titre que la page de l'article.
 */
export function withoutMergedPosts<T extends { slug: string }>(posts: T[] | null | undefined): T[] {
  return withCorrectedTitles((posts ?? []).filter((post) => !mergedSlugs.has(post.slug)));
}
