import { useEffect, useState } from "react";
import { FileText, MousePointerClick, Phone, Eye, UserPlus } from "lucide-react";
import { AUDIENCE_LABELS } from "@/lib/admin-stats";
import { recentViews, type LiveItem, type LiveState } from "./live";
import { sourceLabel } from "./types";

const time = (at: number) => new Date(at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
const todayTotal = (state: LiveState, event: string) =>
  (state.today ?? []).reduce((total, row) => (row.event === event ? total + row.total : total), 0);

const EVENT_TEXT: Record<string, string> = {
  page_view: "Page consultée",
  quote_click: "Clic « devis »",
  phone_click: "Clic téléphone",
  email_click: "Clic e-mail",
  form_submit: "Formulaire envoyé",
  review_click: "Clic avis Google",
};

const ItemLine = ({ item }: { item: LiveItem }) => {
  if (item.kind === "lead") {
    return (
      <li className="flex flex-wrap items-center gap-x-3 gap-y-1 bg-supreme-accent/15 px-4 py-2.5 text-sm font-medium">
        <span className="w-20 tabular-nums text-muted-foreground">{time(item.at)}</span>
        <UserPlus className="h-4 w-4 text-supreme-primary" aria-hidden="true" />
        <span>
          Nouvelle demande : {item.lead.first_name ?? "sans nom"}
          {item.lead.postal_code ? ` (${item.lead.postal_code})` : ""} · {sourceLabel(item.lead.source)}
        </span>
      </li>
    );
  }
  const Icon = item.event === "phone_click" ? Phone : item.event === "page_view" ? Eye : item.event === "form_submit" ? FileText : MousePointerClick;
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-sm">
      <span className="w-20 tabular-nums text-muted-foreground">{time(item.at)}</span>
      <Icon className="h-4 w-4 text-supreme-primary" aria-hidden="true" />
      <span>
        {EVENT_TEXT[item.event] ?? AUDIENCE_LABELS[item.event] ?? item.event}
        {item.count > 1 ? ` ×${item.count}` : ""} ·{" "}
        <a className="text-supreme-primary underline" href={item.page} target="_blank" rel="noreferrer">{item.page}</a>
      </span>
    </li>
  );
};

const Figure = ({ value, label }: { value: string; label: string }) => (
  <div className="rounded-lg bg-supreme-primary/5 px-4 py-3">
    <div className="text-2xl font-bold leading-none text-supreme-dark tabular-nums">{value}</div>
    <div className="mt-1.5 text-xs text-muted-foreground">{label}</div>
  </div>
);

/** Activité du site pendant que la page est ouverte : compteurs du jour relus toutes les 20 secondes. */
const LivePanel = ({ state }: { state: LiveState }) => {
  const [showAll, setShowAll] = useState(false);
  // Fait vieillir « les 5 dernières minutes » même quand rien de nouveau n'arrive.
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(tick);
  }, []);

  const number = (n: number) => n.toLocaleString("fr-FR");
  // Les liens internes sont trop nombreux pour le fil : on garde les pages, les clics utiles et les demandes.
  const items = state.items.filter((i) => i.kind === "lead" || i.event !== "navigation_click");
  const shown = showAll ? items : items.slice(0, 6);
  const audience = state.today !== null;

  return (
    <section className="rounded-lg border bg-card" aria-label="Activité en direct">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-3">
        <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
          {!state.failed && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-supreme-accent opacity-75" />}
          <span className={`relative inline-flex h-2.5 w-2.5 rounded-full ${state.failed ? "bg-muted-foreground" : "bg-supreme-accent"}`} />
        </span>
        <h2 className="text-lg font-semibold">En direct</h2>
        <span className="text-xs text-muted-foreground" aria-live="polite">
          {state.failed
            ? "Lecture interrompue, nouvel essai dans quelques secondes"
            : state.updatedAt
              ? `Mis à jour à ${time(state.updatedAt)} · relecture toutes les 20 secondes`
              : "Première lecture…"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4 lg:grid-cols-5">
        <Figure value={audience ? number(recentViews(state.items, Math.max(now, state.updatedAt ?? 0))) : "—"} label="Pages consultées, 5 dernières minutes" />
        <Figure value={audience ? number(todayTotal(state, "page_view")) : "—"} label="Pages consultées aujourd'hui" />
        <Figure value={audience ? number(todayTotal(state, "quote_click")) : "—"} label="Clics « devis » aujourd'hui" />
        <Figure value={audience ? number(todayTotal(state, "phone_click")) : "—"} label="Clics téléphone aujourd'hui" />
        <Figure value={number(state.leadsToday)} label="Demandes reçues aujourd'hui" />
      </div>

      <ul className="divide-y border-t">
        {shown.map((item) => <ItemLine key={item.id} item={item} />)}
        {items.length === 0 && (
          <li className="px-4 py-4 text-sm text-muted-foreground">
            Rien de nouveau depuis l'ouverture de cette page. Les pages consultées et les demandes s'afficheront ici dès qu'elles arrivent.
          </li>
        )}
      </ul>
      {items.length > 6 && (
        <div className="border-t px-4 py-2">
          <button type="button" onClick={() => setShowAll(!showAll)} className="text-sm font-medium text-supreme-primary underline">
            {showAll ? "Réduire" : `Voir les ${items.length} lignes`}
          </button>
        </div>
      )}
      <p className="border-t px-4 py-3 text-xs text-muted-foreground">
        Le fil montre des pages consultées, pas des personnes, et seulement pour les visiteurs qui ont accepté la mesure
        d'audience. Il se remplit tant que cette page reste ouverte, avec 10 à 30 secondes de décalage.
      </p>
    </section>
  );
};

export default LivePanel;
