import consolidation from "@/data/blog-consolidation.json";

/** Adresses d'articles fusionnés dans un autre article (voir src/data/blog-consolidation.json). */
const mergedSlugs = new Set(Object.keys(consolidation.redirects).map((path) => path.replace("/blog/", "")));

/** Retire d'une liste les articles fusionnés : seul l'article gardé pour chaque sujet est affiché. */
export function withoutMergedPosts<T extends { slug: string }>(posts: T[] | null | undefined): T[] {
  return (posts ?? []).filter((post) => !mergedSlugs.has(post.slug));
}
