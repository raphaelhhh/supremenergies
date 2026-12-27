import type { Database } from "@/integrations/supabase/types";
import type { AudienceRow } from "@/lib/admin-stats";

type Tables = Database["public"]["Tables"];

export type Lead = Tables["leads"]["Row"];
export type Simulation = Tables["simulations"]["Row"];
export type BlogPost = Pick<Tables["blog_posts"]["Row"], "id" | "title" | "slug" | "published_at">;
export type Testimonial = Pick<Tables["testimonials"]["Row"], "id" | "name" | "city" | "service" | "rating">;

export type SiteChange = { id: string; message: string; date: string; author: string };
export type SiteDeploy = { status: string; conclusion: string | null; date: string; url: string };

export type AdminData = {
  leads: Lead[];
  simulations: Simulation[];
  /** null : la lecture des compteurs n'est pas ouverte à ce compte. */
  audience: AudienceRow[] | null;
  posts: BlogPost[];
  testimonials: Testimonial[];
  changes: SiteChange[] | null;
  deploy: SiteDeploy | null;
};

export const leadPhone = (lead: Lead) => {
  const meta = lead.metadata;
  return meta && typeof meta === "object" && !Array.isArray(meta) && typeof meta.phone === "string" ? meta.phone : "";
};

export const leadIncome = (lead: Lead) => {
  const meta = lead.metadata;
  return meta && typeof meta === "object" && !Array.isArray(meta) && typeof meta.income_category === "string"
    ? meta.income_category
    : null;
};

/** Libellés lisibles des provenances enregistrées avec chaque demande. */
const SOURCE_LABELS: Record<string, string> = {
  devis_multistep: "Formulaire de devis",
  devis_rapide: "Devis rapide",
  simulateur: "Simulateur d'aides",
  contact_form: "Page contact",
  newsletter: "Newsletter",
  home_lead_magnet: "Guide des aides (accueil)",
  lead_magnet_aides2026: "Guide des aides",
};
export const sourceLabel = (source: string) =>
  SOURCE_LABELS[source] ??
  (source.startsWith("blog_")
    ? "Guide des aides (blog)"
    : source.startsWith("service-city-")
      ? "Pages par ville"
      : source.startsWith("pillar")
        ? "Pages guides"
        : source);
