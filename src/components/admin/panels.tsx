import { ArrowDownRight, ArrowUpRight, CheckCircle2, ExternalLink, Loader2, Star, TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  AUDIENCE_LABELS,
  audiencePerDay,
  audienceTotals,
  change,
  countBy,
  countPerDay,
  parisDay,
  previousDays,
  topPages,
} from "@/lib/admin-stats";
import { withoutMergedPosts } from "@/lib/blog-consolidation";
import DailyBars from "./DailyBars";
import LivePanel from "./LivePanel";
import type { LiveState } from "./live";
import { ProfileBadge } from "./LeadsPanel";
import { leadPhone, sourceLabel, type AdminData } from "./types";

const number = (n: number) => n.toLocaleString("fr-FR");
const dateTime = (d: string) => new Date(d).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });

/** Évolution par rapport à la période d'avant. `undefined` : rien à comparer, on n'affiche rien. */
const Trend = ({ value }: { value: number | null | undefined }) => {
  if (value === undefined) return null;
  if (value === null) return <div className="text-xs text-muted-foreground mt-1">Rien sur la période d'avant</div>;
  const Icon = value < 0 ? ArrowDownRight : ArrowUpRight;
  return (
    <div
      className={`mt-1 flex items-center gap-1 whitespace-nowrap text-xs font-medium ${value < 0 ? "text-destructive" : "text-supreme-primary"}`}
      title="Par rapport à la période d'avant, de même durée"
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {value > 0 ? "+" : ""}{value} %
    </div>
  );
};

const Tile = ({ label, value, hint, trend }: { label: string; value: string; hint?: string; trend?: number | null }) => (
  <div className="border rounded-lg p-4 bg-card">
    <div className="text-3xl font-bold text-supreme-dark leading-none">{value}</div>
    <div className="text-sm text-muted-foreground mt-2">{label}</div>
    {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
    <Trend value={trend} />
  </div>
);

/** Répartition en barres horizontales, du plus fréquent au moins fréquent. */
const Breakdown = ({ title, rows, empty }: { title: string; rows: [string, number][]; empty: string }) => {
  const max = Math.max(1, ...rows.map(([, count]) => count));
  const total = rows.reduce((sum, [, count]) => sum + count, 0);
  return (
    <section className="border rounded-lg bg-card p-5">
      <h2 className="font-semibold mb-4">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="space-y-2.5">
          {rows.map(([name, count]) => (
            <li key={name} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 text-sm">
              <span className="truncate" title={name}>{name}</span>
              <span className="h-2 rounded-r-[4px] bg-supreme-primary" style={{ width: `${(count / max) * 100}%`, minWidth: 2 }} />
              <span className="tabular-nums text-muted-foreground">{number(count)} · {Math.round((count / total) * 100)} %</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

const AudienceUnavailable = () => (
  <p className="border rounded-lg bg-muted/40 p-4 text-sm text-muted-foreground">
    Les compteurs de visites ne sont pas lisibles depuis ce tableau de bord pour l'instant : un réglage de la base de
    données est nécessaire. Ils restent enregistrés et exportés vers le Google Sheet.
  </p>
);

const AudienceScope = () => (
  <p className="text-xs text-muted-foreground">
    Visites et clics : uniquement les visiteurs qui ont accepté la mesure d'audience. Ce sont des nombres
    d'interactions, pas de personnes.
  </p>
);

type PanelProps = { data: AdminData; days: string[] };

export const OverviewPanel = ({ data, days, live }: PanelProps & { live: LiveState }) => {
  const inPeriod = new Set(days);
  const before = new Set(previousDays(days));
  const leads = data.leads.filter((l) => inPeriod.has(parisDay(l.created_at)));
  const simulations = data.simulations.filter((s) => inPeriod.has(parisDay(s.created_at)));
  const leadsBefore = data.leads.filter((l) => before.has(parisDay(l.created_at))).length;
  const simulationsBefore = data.simulations.filter((s) => before.has(parisDay(s.created_at))).length;
  const today = days[days.length - 1];
  const totals = data.audience ? audienceTotals(days, data.audience) : null;
  const totalsBefore = data.audience ? audienceTotals([...before], data.audience) : null;
  const audienceValue = (event: string) => (totals ? number(totals[event] ?? 0) : "—");
  const audienceTrend = (event: string) => (totals && totalsBefore ? change(totals[event] ?? 0, totalsBefore[event] ?? 0) : undefined);

  return (
    <div className="space-y-6">
      <LivePanel state={live} />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Tile label="Demandes reçues" value={number(leads.length)} hint={`dont ${leads.filter((l) => parisDay(l.created_at) === today).length} aujourd'hui`} trend={change(leads.length, leadsBefore)} />
        <Tile label="Simulations d'aides" value={number(simulations.length)} trend={change(simulations.length, simulationsBefore)} />
        <Tile label="Pages consultées" value={audienceValue("page_view")} trend={audienceTrend("page_view")} />
        <Tile label="Clics « devis »" value={audienceValue("quote_click")} trend={audienceTrend("quote_click")} />
        <Tile label="Clics téléphone" value={audienceValue("phone_click")} trend={audienceTrend("phone_click")} />
        <Tile label="Formulaires envoyés" value={audienceValue("form_submit")} trend={audienceTrend("form_submit")} />
      </div>
      <p className="text-xs text-muted-foreground -mt-3">
        Les pourcentages comparent avec les {days.length} jours qui précèdent la période affichée.
      </p>

      <div className="grid lg:grid-cols-2 gap-6">
        <DailyBars title="Demandes reçues par jour" unit="demandes" points={countPerDay(days, data.leads.map((l) => l.created_at))} />
        {data.audience ? (
          <DailyBars title="Pages consultées par jour" unit="pages" points={audiencePerDay(days, data.audience, "page_view")} />
        ) : (
          <AudienceUnavailable />
        )}
      </div>
      <AudienceScope />

      <div className="grid lg:grid-cols-2 gap-6">
        <Breakdown
          title="D'où viennent les demandes"
          rows={countBy(leads, (l) => sourceLabel(l.source))}
          empty="Aucune demande sur la période"
        />
        <Breakdown
          title="Pages où les demandes ont été faites"
          rows={countBy(leads, (l) => l.page_path).slice(0, 8)}
          empty="Aucune demande sur la période"
        />
      </div>

      <section>
        <h2 className="text-lg font-semibold mb-3">Dernières demandes</h2>
        <ul className="border rounded-lg divide-y bg-card">
          {data.leads.slice(0, 6).map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm">
              <span className="w-32 text-muted-foreground">{dateTime(l.created_at)}</span>
              <span className="font-medium">{l.first_name ?? "Sans nom"}</span>
              {leadPhone(l) && <a className="text-supreme-primary underline" href={`tel:${leadPhone(l)}`}>{leadPhone(l)}</a>}
              <span className="text-muted-foreground">{l.postal_code}</span>
              <Badge variant="secondary" className="ml-auto">{l.source}</Badge>
            </li>
          ))}
          {data.leads.length === 0 && <li className="px-4 py-6 text-center text-muted-foreground">Aucune demande</li>}
        </ul>
      </section>
    </div>
  );
};

export const SimulationsPanel = ({ data }: { data: AdminData }) => (
  <div className="border rounded-lg overflow-x-auto">
    <table className="w-full text-sm">
      <thead className="bg-muted/50 text-left">
        <tr>
          {["Date", "CP", "Foyer", "Profil", "Logement", "Travaux", "Aide estimée", "Contact"].map((h) => (
            <th key={h} className="px-3 py-2 font-semibold">{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.simulations.map((s) => (
          <tr key={s.id} className="border-t hover:bg-muted/30">
            <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">{dateTime(s.created_at)}</td>
            <td className="px-3 py-2">{s.postal_code ?? "—"}</td>
            <td className="px-3 py-2">{s.household_size ? `${s.household_size} pers.` : "—"}</td>
            <td className="px-3 py-2"><ProfileBadge cat={s.income_category} /></td>
            <td className="px-3 py-2">{s.housing_type ?? "—"}</td>
            <td className="px-3 py-2 text-xs text-muted-foreground max-w-[280px]">{s.work_types?.join(", ") || "—"}</td>
            <td className="px-3 py-2 whitespace-nowrap font-medium">{s.estimated_aid ? `${number(s.estimated_aid)} €` : "—"}</td>
            <td className="px-3 py-2 text-xs">
              <div>{s.email}</div>
              {s.phone && <a className="text-supreme-primary underline" href={`tel:${s.phone}`}>{s.phone}</a>}
            </td>
          </tr>
        ))}
        {data.simulations.length === 0 && (
          <tr><td colSpan={8} className="px-3 py-8 text-center text-muted-foreground">Aucune simulation</td></tr>
        )}
      </tbody>
    </table>
  </div>
);

export const AudiencePanel = ({ data, days }: PanelProps) => {
  if (!data.audience) return <AudienceUnavailable />;
  const totals = audienceTotals(days, data.audience);
  const pages = topPages(days, data.audience, 20);
  const maxViews = Math.max(1, ...pages.map((p) => p.views));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {Object.entries(AUDIENCE_LABELS).map(([event, label]) => (
          <Tile key={event} label={label} value={number(totals[event] ?? 0)} />
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <DailyBars title="Pages consultées par jour" unit="pages" points={audiencePerDay(days, data.audience, "page_view")} />
        <DailyBars title="Clics « devis » par jour" unit="clics" points={audiencePerDay(days, data.audience, "quote_click")} />
      </div>
      <section>
        <h2 className="text-lg font-semibold mb-3">Pages les plus consultées</h2>
        <div className="border rounded-lg overflow-x-auto bg-card">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left">
              <tr>
                <th className="px-3 py-2 font-semibold">Page</th>
                <th className="px-3 py-2 font-semibold w-1/3">Consultations</th>
                <th className="px-3 py-2 font-semibold text-right">Clics devis</th>
                <th className="px-3 py-2 font-semibold text-right">Clics téléphone</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p.path} className="border-t">
                  <td className="px-3 py-2">
                    <a className="text-supreme-primary underline" href={p.path} target="_blank" rel="noreferrer">{p.path}</a>
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex items-center gap-2">
                      <div className="h-2 rounded-r-[4px] bg-supreme-primary" style={{ width: `${(p.views / maxViews) * 100}%`, minWidth: 2 }} />
                      <span className="tabular-nums">{number(p.views)}</span>
                    </div>
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">{number(p.quoteClicks)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{number(p.phoneClicks)}</td>
                </tr>
              ))}
              {pages.length === 0 && (
                <tr><td colSpan={4} className="px-3 py-8 text-center text-muted-foreground">Aucune consultation enregistrée sur la période</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
      <AudienceScope />
    </div>
  );
};

export const ContentPanel = ({ data }: { data: AdminData }) => {
  const kept = withoutMergedPosts(data.posts);
  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <section>
        <h2 className="text-lg font-semibold mb-1">Articles du blog</h2>
        <p className="text-sm text-muted-foreground mb-3">
          {kept.length} articles affichés · {data.posts.length - kept.length} anciens articles renvoient vers eux
        </p>
        <ul className="border rounded-lg divide-y bg-card max-h-[560px] overflow-y-auto">
          {kept.map((p) => (
            <li key={p.id} className="px-4 py-3 text-sm">
              <a className="font-medium text-supreme-primary hover:underline" href={`/blog/${p.slug}`} target="_blank" rel="noreferrer">{p.title}</a>
              <div className="text-xs text-muted-foreground">{new Date(p.published_at).toLocaleDateString("fr-FR")}</div>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-semibold mb-1">Témoignages en base</h2>
        <p className="text-sm text-muted-foreground mb-3">{data.testimonials.length} publiés</p>
        <ul className="border rounded-lg divide-y bg-card">
          {data.testimonials.map((t) => (
            <li key={t.id} className="flex items-center gap-3 px-4 py-3 text-sm">
              <span className="font-medium">{t.name}</span>
              <span className="text-muted-foreground">{t.city} · {t.service}</span>
              <span className="ml-auto inline-flex items-center gap-1 tabular-nums">
                {t.rating} <Star className="h-3.5 w-3.5 text-supreme-gold" aria-label="étoiles" />
              </span>
            </li>
          ))}
          {data.testimonials.length === 0 && <li className="px-4 py-6 text-center text-muted-foreground">Aucun témoignage en base</li>}
        </ul>
      </section>
    </div>
  );
};

const LINKS: { group: string; items: [string, string, string][] }[] = [
  {
    group: "Référencement et audience",
    items: [
      ["Google Search Console", "https://search.google.com/search-console?resource_id=sc-domain%3Asupremenergies.com", "Requêtes Google, pages indexées"],
      ["Google Analytics", "https://analytics.google.com/", "Provenance des visiteurs"],
      ["Fiche Google Business", "https://business.google.com/", "Avis et fiche d'établissement"],
    ],
  },
  {
    group: "Publicité",
    items: [
      ["Google Ads", "https://ads.google.com/", "Campagnes Google"],
      ["Meta Ads", "https://adsmanager.facebook.com/", "Campagnes Facebook et Instagram"],
    ],
  },
  {
    group: "Données et site",
    items: [
      ["Google Sheet des leads", "https://docs.google.com/spreadsheets/d/1D5d72iZhcDNpw22zkvXdL0Pinw_11mJ20tO1gEPDYlI", "Suivi de l'équipe : statuts et commentaires"],
      ["Base de données", "https://lovable.dev/projects/2f3ca1bb-572c-47d7-bffb-664bd094fdc4", "Tables, comptes et fonctions (Lovable Cloud)"],
      ["Historique du site", "https://github.com/raphaelhhh/supremenergies/commits/main", "Toutes les modifications, une par une"],
    ],
  },
];

const DeployStatus = ({ deploy }: { deploy: AdminData["deploy"] }) => {
  if (!deploy) return <span className="text-muted-foreground">État indisponible pour le moment</span>;
  const when = dateTime(deploy.date);
  if (deploy.status !== "completed") {
    return <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Mise en ligne en cours (lancée le {when})</span>;
  }
  if (deploy.conclusion === "success") {
    return <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-supreme-primary" /> Dernière mise en ligne réussie le {when}</span>;
  }
  return (
    <span className="inline-flex items-center gap-2 font-medium">
      <TriangleAlert className="h-4 w-4 text-destructive" /> La dernière mise en ligne a échoué le {when} : la version précédente reste en ligne
    </span>
  );
};

export const SitePanel = ({ data }: { data: AdminData }) => (
  <div className="grid lg:grid-cols-2 gap-8">
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">État du site</h2>
      <div className="border rounded-lg bg-card p-4 text-sm">
        <DeployStatus deploy={data.deploy} />
      </div>
      <h3 className="font-semibold pt-2">Dernières modifications</h3>
      {data.changes ? (
        <ul className="border rounded-lg divide-y bg-card">
          {data.changes.map((c) => (
            <li key={c.id} className="px-4 py-3 text-sm">
              <div className="font-medium">{c.message}</div>
              <div className="text-xs text-muted-foreground">{dateTime(c.date)} · {c.author}</div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">Historique indisponible pour le moment.</p>
      )}
      <p className="border-l-4 border-supreme-gold bg-supreme-primary/5 p-4 text-sm rounded-r-lg">
        Pour modifier le site, demandez-le à Claude : la modification est testée, puis mise en ligne automatiquement en
        une à deux minutes.
      </p>
    </section>
    <section className="space-y-5">
      <h2 className="text-lg font-semibold">Vos outils</h2>
      {LINKS.map(({ group, items }) => (
        <div key={group}>
          <h3 className="text-sm font-semibold text-muted-foreground mb-2">{group}</h3>
          <ul className="border rounded-lg divide-y bg-card">
            {items.map(([name, url, hint]) => (
              <li key={name}>
                <a href={url} target="_blank" rel="noreferrer" className="flex items-center gap-3 px-4 py-3 text-sm hover:bg-muted/40">
                  <span className="font-medium text-supreme-primary">{name}</span>
                  <span className="text-muted-foreground">{hint}</span>
                  <ExternalLink className="ml-auto h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  </div>
);
