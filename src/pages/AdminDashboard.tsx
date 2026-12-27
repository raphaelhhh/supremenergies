import { useCallback, useEffect, useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LeadsPanel from "@/components/admin/LeadsPanel";
import { AudiencePanel, ContentPanel, OverviewPanel, SimulationsPanel, SitePanel } from "@/components/admin/panels";
import type { AdminData, SiteChange, SiteDeploy } from "@/components/admin/types";
import { useLiveActivity, type LiveFetcher } from "@/components/admin/live";
import { lastDays, parisDay, type AudienceRow } from "@/lib/admin-stats";
import { MessageCircle } from "lucide-react";

/** Rouvre, dans l'application Claude du Mac, la discussion où le site est suivi et modifié. */
const CLAUDE_DISCUSSION_URL = "claude://claude.ai/epitaxy/local_4ba2b0b2-e946-4f61-a795-da36c4f4a871";

const REPO_API = "https://api.github.com/repos/raphaelhhh/supremenergies";
const PERIODS = [7, 30, 90];

type GithubCommit = { sha: string; commit: { message: string; author: { name: string; date: string } } };
type GithubRuns = { workflow_runs?: { status: string; conclusion: string | null; updated_at: string; html_url: string }[] };

async function github<J, T>(path: string, pick: (json: J) => T): Promise<T | null> {
  try {
    const res = await fetch(`${REPO_API}${path}`, { headers: { Accept: "application/vnd.github+json" } });
    return res.ok ? pick((await res.json()) as J) : null;
  } catch {
    return null;
  }
}

/**
 * Compteurs d'audience depuis une date. La base ne rend que 1 000 lignes par lecture :
 * on lit donc page par page, dans un ordre fixe, pour ne rien perdre.
 * null : ce compte n'a pas le droit de lecture (ou il n'y a encore aucun compteur).
 */
async function loadAudience(since: string, until?: string): Promise<AudienceRow[] | null> {
  const rows: AudienceRow[] = [];
  for (let from = 0; from < 100000; from += 1000) {
    let query = supabase.from("site_audience_daily").select("day,page_path,event,total").gte("day", since);
    if (until) query = query.lte("day", until);
    const { data, error } = await query
      .order("day", { ascending: false })
      .order("page_path")
      .order("event")
      .range(from, from + 999);
    if (error) return null;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  return rows.length ? rows : null;
}

/** Lecture légère pour le bloc « En direct » : compteurs du jour et demandes des dernières 36 heures. */
const liveFetcher: LiveFetcher = async () => {
  const today = parisDay(new Date());
  const [audience, leads] = await Promise.all([
    loadAudience(today, today),
    supabase
      .from("leads")
      .select("id,first_name,created_at,source,postal_code")
      .gte("created_at", new Date(Date.now() - 36 * 3600000).toISOString())
      .order("created_at", { ascending: false })
      .limit(200),
  ]);
  if (leads.error) throw new Error(leads.error.message);
  return { audience, leads: leads.data ?? [] };
};

async function loadData(): Promise<AdminData> {
  // 180 jours : la plus longue période affichée (90 jours) et celle d'avant, pour la comparaison.
  const since = lastDays(180)[0];
  const [leads, simulations, audience, posts, testimonials, changes, deploy] = await Promise.all([
    supabase.from("leads").select("*").order("created_at", { ascending: false }).limit(1000),
    supabase.from("simulations").select("*").order("created_at", { ascending: false }).limit(500),
    loadAudience(since),
    supabase.from("blog_posts").select("id,title,slug,published_at").eq("published", true).order("published_at", { ascending: false }),
    supabase.from("testimonials").select("id,name,city,service,rating").eq("published", true).order("display_order"),
    github<GithubCommit[], SiteChange[]>("/commits?per_page=12", (json) =>
      json.map((c) => ({
        id: c.sha,
        message: c.commit.message.split("\n")[0],
        date: c.commit.author.date,
        author: c.commit.author.name,
      })),
    ),
    github<GithubRuns, SiteDeploy | null>("/actions/workflows/mise-en-ligne.yml/runs?per_page=1&branch=main", (json) => {
      const run = json.workflow_runs?.[0];
      return run ? { status: run.status, conclusion: run.conclusion, date: run.updated_at, url: run.html_url } : null;
    }),
  ]);
  if (leads.error) throw new Error(leads.error.message);
  return {
    leads: leads.data ?? [],
    simulations: simulations.data ?? [],
    audience,
    posts: posts.data ?? [],
    testimonials: testimonials.data ?? [],
    changes,
    deploy,
  };
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const demo = import.meta.env.DEV && new URLSearchParams(location.search).has("demo");
  const [state, setState] = useState<"loading" | "denied" | "error" | "ready">("loading");
  const [data, setData] = useState<AdminData | null>(null);
  const [period, setPeriod] = useState(30);
  const [tab, setTab] = useState(location.pathname.endsWith("/leads") ? "leads" : "overview");
  const days = useMemo(() => lastDays(period), [period]);

  const refresh = useCallback(async () => {
    setState("loading");
    try {
      // Condition écrite en entier pour que le build de production retire ce bloc.
      if (import.meta.env.DEV && demo) {
        setData((await import("@/lib/admin-demo")).demoData());
        return setState("ready");
      }
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return navigate("/auth?next=/admin", { replace: true });
      const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", session.user.id);
      if (!roles?.some((r) => r.role === "admin")) return setState("denied");
      setData(await loadData());
      setState("ready");
    } catch (error) {
      console.error(error);
      setState("error");
    }
  }, [demo, navigate]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Bloc « En direct » : relit les compteurs du jour toutes les 20 secondes une fois la page prête.
  const [fetcher, setFetcher] = useState<LiveFetcher | null>(null);
  useEffect(() => {
    if (state !== "ready") return;
    if (import.meta.env.DEV && demo) {
      void import("@/lib/admin-demo").then((m) => setFetcher(() => m.demoLiveFetcher()));
      return;
    }
    setFetcher(() => liveFetcher);
  }, [state, demo]);
  // Une nouvelle demande dans le fil : on recharge les listes sans vider l'écran.
  const reloadQuietly = useCallback(() => {
    if (import.meta.env.DEV && demo) return;
    void loadData().then(setData).catch((error) => console.error(error));
  }, [demo]);
  const live = useLiveActivity(fetcher, import.meta.env.DEV && demo ? 4000 : 20000, reloadQuietly);

  const signOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth", { replace: true });
  };

  const head = (
    <Helmet>
      <title>Tableau de bord | SupremEnergies</title>
      <meta name="robots" content="noindex,nofollow" />
    </Helmet>
  );

  if (state === "loading") return <div className="container pt-28 pb-16 text-center text-muted-foreground">{head}Chargement…</div>;

  if (state === "denied" || state === "error") {
    return (
      <div className="container pt-28 pb-16 max-w-xl mx-auto text-center space-y-4">
        {head}
        <h1 className="text-2xl font-bold">{state === "denied" ? "Accès refusé" : "Chargement impossible"}</h1>
        <p className="text-muted-foreground">
          {state === "denied"
            ? "Votre compte n'a pas le rôle administrateur. Demandez à un administrateur existant de vous l'attribuer."
            : "Les données n'ont pas pu être lues. Réessayez dans un instant."}
        </p>
        <div className="flex justify-center gap-2">
          {state === "error" && <Button onClick={() => void refresh()}>Réessayer</Button>}
          <Button variant="outline" onClick={signOut}>Se déconnecter</Button>
        </div>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="container pt-24 pb-10 max-w-7xl">
      {head}
      {demo && (
        <p className="mb-6 rounded-md border border-supreme-accent bg-supreme-accent/10 px-4 py-2 text-sm font-medium">
          Aperçu de mise en page : toutes les données affichées sont fictives.
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-supreme-dark">Tableau de bord</h1>
          <p className="text-muted-foreground text-sm">Demandes, visites et état du site supremenergies.com</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-md border" role="group" aria-label="Période">
            {PERIODS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                aria-pressed={period === p}
                className={`px-3 py-2 text-sm first:rounded-l-md last:rounded-r-md ${period === p ? "bg-supreme-primary text-white" : "hover:bg-muted"}`}
              >
                {p} jours
              </button>
            ))}
          </div>
          <Button variant="outline" onClick={() => void refresh()}>Actualiser</Button>
          <Button asChild className="bg-supreme-primary text-white hover:bg-supreme-primary/90">
            <a href={CLAUDE_DISCUSSION_URL} title="Ouvre la discussion du site dans l'application Claude de ce Mac">
              <MessageCircle className="mr-2 h-4 w-4" aria-hidden="true" />
              Parler à Claude
            </a>
          </Button>
          <Button variant="ghost" onClick={signOut}>Déconnexion</Button>
        </div>
      </div>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="mb-6 h-auto flex-wrap justify-start">
          <TabsTrigger value="overview">Vue d'ensemble</TabsTrigger>
          <TabsTrigger value="leads">Leads ({data.leads.length})</TabsTrigger>
          <TabsTrigger value="simulations">Simulations ({data.simulations.length})</TabsTrigger>
          <TabsTrigger value="audience">Visites</TabsTrigger>
          <TabsTrigger value="content">Contenu</TabsTrigger>
          <TabsTrigger value="site">Site et outils</TabsTrigger>
        </TabsList>
        <TabsContent value="overview"><OverviewPanel data={data} days={days} live={live} /></TabsContent>
        <TabsContent value="leads"><LeadsPanel leads={data.leads} /></TabsContent>
        <TabsContent value="simulations"><SimulationsPanel data={data} /></TabsContent>
        <TabsContent value="audience"><AudiencePanel data={data} days={days} /></TabsContent>
        <TabsContent value="content"><ContentPanel data={data} /></TabsContent>
        <TabsContent value="site"><SitePanel data={data} /></TabsContent>
      </Tabs>
    </div>
  );
}
