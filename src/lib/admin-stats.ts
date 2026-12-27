/**
 * Calculs du tableau de bord privé (/admin). Fonctions pures, testées dans scripts/.
 * Les compteurs d'audience sont anonymes et ne sont jamais rapprochés des leads.
 */
export type DayPoint = { day: string; value: number };
export type AudienceRow = { day: string; page_path: string; event: string; total: number };

export const AUDIENCE_LABELS: Record<string, string> = {
  page_view: "Pages consultées",
  quote_click: "Clics « devis »",
  phone_click: "Clics téléphone",
  email_click: "Clics e-mail",
  form_submit: "Formulaires envoyés",
  review_click: "Clics avis Google",
  navigation_click: "Liens internes",
};

/** Jour au format AAAA-MM-JJ, heure de Paris. */
export const parisDay = (date: string | Date) =>
  new Date(date).toLocaleDateString("fr-CA", { timeZone: "Europe/Paris" });

/** Les `count` derniers jours (heure de Paris), du plus ancien au plus récent. */
export function lastDays(count: number, today: Date = new Date()): string[] {
  const [y, m, d] = parisDay(today).split("-").map(Number);
  const noon = Date.UTC(y, m - 1, d, 12);
  return Array.from({ length: count }, (_, i) =>
    new Date(noon - (count - 1 - i) * 86400000).toISOString().slice(0, 10),
  );
}

/** Nombre d'éléments par jour, à partir de leur date de création. */
export function countPerDay(days: string[], dates: string[]): DayPoint[] {
  const totals = new Map<string, number>();
  for (const date of dates) {
    const day = parisDay(date);
    totals.set(day, (totals.get(day) ?? 0) + 1);
  }
  return days.map((day) => ({ day, value: totals.get(day) ?? 0 }));
}

/** Total quotidien d'une interaction d'audience. */
export function audiencePerDay(days: string[], rows: AudienceRow[], event: string): DayPoint[] {
  const totals = new Map<string, number>();
  for (const row of rows) {
    if (row.event === event) totals.set(row.day, (totals.get(row.day) ?? 0) + row.total);
  }
  return days.map((day) => ({ day, value: totals.get(day) ?? 0 }));
}

/** Total de chaque interaction sur la période. */
export function audienceTotals(days: string[], rows: AudienceRow[]): Record<string, number> {
  const inPeriod = new Set(days);
  const totals: Record<string, number> = {};
  for (const row of rows) {
    if (inPeriod.has(row.day)) totals[row.event] = (totals[row.event] ?? 0) + row.total;
  }
  return totals;
}

export type PageStat = { path: string; views: number; quoteClicks: number; phoneClicks: number };

/** Pages les plus consultées sur la période. */
export function topPages(days: string[], rows: AudienceRow[], limit = 15): PageStat[] {
  const inPeriod = new Set(days);
  const pages = new Map<string, PageStat>();
  for (const row of rows) {
    if (!inPeriod.has(row.day)) continue;
    const stat = pages.get(row.page_path) ?? { path: row.page_path, views: 0, quoteClicks: 0, phoneClicks: 0 };
    if (row.event === "page_view") stat.views += row.total;
    if (row.event === "quote_click") stat.quoteClicks += row.total;
    if (row.event === "phone_click") stat.phoneClicks += row.total;
    pages.set(row.page_path, stat);
  }
  return [...pages.values()]
    .filter((p) => p.views > 0)
    .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
    .slice(0, limit);
}

/** Répartition par libellé, du plus fréquent au moins fréquent. */
export function countBy<T>(items: T[], label: (item: T) => string | null | undefined): [string, number][] {
  const totals = new Map<string, number>();
  for (const item of items) {
    const key = label(item) || "Non renseigné";
    totals.set(key, (totals.get(key) ?? 0) + 1);
  }
  return [...totals.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export const sum = (points: DayPoint[]) => points.reduce((total, p) => total + p.value, 0);

/** Ce qui s'est ajouté aux compteurs entre deux lectures (jamais négatif). */
export function audienceDelta(previous: AudienceRow[], current: AudienceRow[]): AudienceRow[] {
  const key = (r: AudienceRow) => `${r.day}|${r.page_path}|${r.event}`;
  const before = new Map(previous.map((r) => [key(r), r.total]));
  return current
    .map((r) => ({ ...r, total: r.total - (before.get(key(r)) ?? 0) }))
    .filter((r) => r.total > 0);
}

/** Les jours qui précèdent immédiatement la période, en même nombre, du plus ancien au plus récent. */
export function previousDays(days: string[]): string[] {
  if (!days.length) return [];
  const [y, m, d] = days[0].split("-").map(Number);
  const first = Date.UTC(y, m - 1, d, 12);
  return days.map((_, i) => new Date(first - (days.length - i) * 86400000).toISOString().slice(0, 10));
}

/** Évolution en pourcentage entre deux périodes ; null quand la période d'avant est vide. */
export function change(current: number, previous: number): number | null {
  return previous > 0 ? Math.round(((current - previous) / previous) * 100) : null;
}
