// Corrections éditoriales appliquées aux articles du blog à l'affichage.
//
// Les articles sont stockés dans la base, où ils ne se modifient pas depuis ce dépôt.
// Quand une règle change (par exemple la fin de MaPrimeRénov' par geste le 11 décembre 2026),
// on corrige ici le titre, la description et les passages concernés : le fichier
// src/data/blog-corrections.json dit, article par article, quoi remplacer.
// Les mêmes corrections servent aux pages, aux listes d'articles et au pré-rendu.
import data from "../data/blog-corrections.json";

export type Correction = {
  /** Nouveau titre (H1, listes, balise title). */
  title?: string;
  metaDescription?: string;
  excerpt?: string;
  /** Date de la correction, AAAA-MM-JJ : devient la date de mise à jour de l'article. */
  updatedAt?: string;
  /** Remplace tout ce qui précède le premier H2. */
  intro?: string;
  /** Titre exact d'un H2 → remplace toute sa partie, jusqu'au H2 suivant (le nouveau HTML porte son propre H2). */
  sections?: Record<string, string>;
  /** Titre exact d'un H3 → remplace ce bloc, jusqu'au titre ou au bloc suivant. */
  blocks?: Record<string, string>;
  /** Début du texte d'un paragraphe ou d'une puce → remplace l'élément entier ("" le supprime). */
  elements?: Record<string, string>;
  /** Titre exact d'un H2 ou H3 → nouveau titre. */
  rename?: Record<string, string>;
  /** Expressions à remplacer partout dans l'article, dans l'ordre. */
  phrases?: [string, string][];
};

const corrections = data as unknown as Record<string, Correction>;

/** Texte lisible d'un fragment HTML, pour comparer sans se soucier des balises ni des espaces. */
export function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

const escapeHtml = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

type Heading = { level: number; text: string; start: number; end: number; innerStart: number; innerEnd: number };

function headings(html: string): Heading[] {
  const found: Heading[] = [];
  for (const m of html.matchAll(/<h([23])\b[^>]*>([\s\S]*?)<\/h\1>/g)) {
    const start = m.index ?? 0;
    const innerStart = start + m[0].indexOf(">") + 1;
    found.push({ level: Number(m[1]), text: plainText(m[2]), start, end: start + m[0].length, innerStart, innerEnd: innerStart + m[2].length });
  }
  return found;
}

/**
 * Applique une correction au contenu HTML d'un article.
 * `missed` liste ce qui n'a pas été trouvé : l'article d'origine a changé, la correction est à revoir.
 */
export function correctContent(html: string, correction: Correction): { html: string; missed: string[] } {
  const missed: string[] = [];
  let out = html;

  if (correction.intro !== undefined) {
    const first = headings(out).find((h) => h.level === 2);
    if (first) out = correction.intro + "\n\n" + out.slice(first.start);
    else missed.push("intro");
  }

  for (const [title, replacement] of Object.entries(correction.sections ?? {})) {
    const all = headings(out);
    const at = all.findIndex((h) => h.level === 2 && h.text === title);
    const next = at === -1 ? undefined : all.slice(at + 1).find((h) => h.level === 2);
    // Sans H2 suivant on ne sait pas où la partie s'arrête : on ne touche à rien.
    if (at === -1 || !next) missed.push(`section « ${title} »`);
    else out = out.slice(0, all[at].start) + replacement + "\n\n" + out.slice(next.start);
  }

  for (const [title, replacement] of Object.entries(correction.blocks ?? {})) {
    const all = headings(out);
    const at = all.findIndex((h) => h.level === 3 && h.text === title);
    if (at === -1) {
      missed.push(`bloc « ${title} »`);
      continue;
    }
    const after = out.slice(all[at].end);
    const stop = after.search(/<h[23]\b|<div\b/);
    const end = stop === -1 ? out.length : all[at].end + stop;
    out = out.slice(0, all[at].start) + replacement + "\n\n" + out.slice(end);
  }

  for (const [prefix, replacement] of Object.entries(correction.elements ?? {})) {
    let done = false;
    out = out.replace(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g, (whole, _tag: string, inner: string) => {
      if (done || !plainText(inner).startsWith(prefix)) return whole;
      done = true;
      return replacement;
    });
    if (!done) missed.push(`élément « ${prefix} »`);
  }

  for (const [title, renamed] of Object.entries(correction.rename ?? {})) {
    const heading = headings(out).find((h) => h.text === title);
    if (!heading) missed.push(`titre « ${title} »`);
    else out = out.slice(0, heading.innerStart) + escapeHtml(renamed) + out.slice(heading.innerEnd);
  }

  for (const [from, to] of correction.phrases ?? []) {
    if (!out.includes(from)) missed.push(`expression « ${from} »`);
    else out = out.split(from).join(to);
  }

  return { html: out, missed };
}

/** La correction prévue pour un article, s'il y en a une. */
export function correctionFor(slug: string | null | undefined): Correction | undefined {
  return slug ? corrections[slug] : undefined;
}

type CorrectablePost = {
  slug: string;
  title?: string | null;
  excerpt?: string | null;
  meta_description?: string | null;
  content?: string | null;
  updated_at?: string | null;
};

/**
 * Les anciens articles envoyaient « Demander un devis gratuit » vers un formulaire Google.
 * Toutes les demandes de devis passent par le formulaire du site (voir AGENTS.md).
 */
export function internalQuoteLinks(html: string): string {
  return html.replace(/href="https:\/\/docs\.google\.com\/forms\/[^"]*"(\s+target="_blank")?(\s+rel="[^"]*")?/g, 'href="/devis-gratuit"');
}

/** Un article tel qu'il doit être affiché : titre, description et passages corrigés. */
export function correctPost<T extends CorrectablePost>(post: T): T {
  const correction = correctionFor(post.slug);
  if (!correction) {
    if (typeof post.content !== "string") return post;
    const content = internalQuoteLinks(post.content);
    return content === post.content ? post : { ...post, content };
  }
  const corrected: T = { ...post };
  if (correction.title && "title" in post) corrected.title = correction.title;
  if (correction.excerpt && "excerpt" in post) corrected.excerpt = correction.excerpt;
  if (correction.metaDescription && "meta_description" in post) corrected.meta_description = correction.metaDescription;
  if (correction.updatedAt && "updated_at" in post) corrected.updated_at = `${correction.updatedAt}T12:00:00+00:00`;
  if (typeof post.content === "string") corrected.content = internalQuoteLinks(correctContent(post.content, correction).html);
  return corrected;
}

/** Applique les corrections à une liste d'articles (titres et extraits des listes). */
export function correctPosts<T extends CorrectablePost>(posts: T[]): T[] {
  return posts.map(correctPost);
}
