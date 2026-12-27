// Données FICTIVES pour vérifier la mise en page du tableau de bord en développement
// (/admin?demo). Jamais chargées en production : aucune vraie donnée ici.
import type { AdminData } from "@/components/admin/types";
import { lastDays } from "./admin-stats";

export function demoData(): AdminData {
  let seed = 42;
  const rand = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const days = lastDays(90);
  const at = (day: string) => `${day}T${String(8 + Math.floor(rand() * 11)).padStart(2, "0")}:15:00Z`;
  const sources = ["devis", "simulateur", "lead_magnet", "contact"];
  const profiles = ["bleu", "jaune", "violet", "rose"];
  const pages = ["/", "/services/pompe-a-chaleur", "/devis-gratuit", "/simulateur-aides", "/zones/lille", "/blog", "/contact"];

  const LONG_MESSAGE =
    "Sujet : devis | Message d'exemple volontairement long, pour vérifier que le tableau reste lisible quand un visiteur écrit plusieurs phrases. " +
    "Il contient aussi une adresse très longue https://exemple.fr/une-adresse-sans-espace-qui-pourrait-elargir-la-colonne et se termine ici.";
  const leads: AdminData["leads"] = [];
  const simulations: AdminData["simulations"] = [];
  const audience: NonNullable<AdminData["audience"]> = [];
  days.forEach((day, d) => {
    for (let i = 0; i < Math.floor(rand() * 4); i++) {
      const n = leads.length + 1;
      leads.push({
        id: `lead-${n}`, created_at: at(day), consent: true, email: `exemple${n}@exemple.fr`, first_name: `Exemple ${n}`,
        followup_due_at: null, followup_sent_at: null, message: n % 4 === 0 ? LONG_MESSAGE : null, page_path: pages[n % pages.length],
        postal_code: String(59000 + (n % 40) * 10), source: sources[n % sources.length],
        metadata: { phone: `06 00 00 00 ${String(n % 100).padStart(2, "0")}`, income_category: profiles[n % 4] },
      });
    }
    if (rand() > 0.6) {
      const n = simulations.length + 1;
      simulations.push({
        id: `sim-${n}`, created_at: at(day), email: `simulation${n}@exemple.fr`, phone: null, postal_code: "75011",
        household_size: 1 + (n % 5), income_category: profiles[n % 4], work_types: ["pompe-a-chaleur", "isolation"].slice(0, 1 + (n % 2)),
        housing_type: n % 2 ? "maison" : "appartement", estimated_aid: 1500 + (n % 7) * 900, inputs: null, result: null,
      });
    }
    pages.forEach((page_path, p) => {
      const views = Math.floor((40 + d / 3) * rand() / (p + 1)) + 1;
      audience.push({ day, page_path, event: "page_view", total: views });
      if (rand() > 0.5) audience.push({ day, page_path, event: "quote_click", total: 1 + Math.floor(views / 12) });
      if (rand() > 0.8) audience.push({ day, page_path, event: "phone_click", total: 1 });
    });
  });
  leads.reverse();
  simulations.reverse();

  return {
    leads, simulations, audience,
    posts: Array.from({ length: 6 }, (_, i) => ({ id: `post-${i}`, title: `Article d'exemple ${i + 1}`, slug: `exemple-${i + 1}`, published_at: `${days[80 - i * 9]}T09:00:00Z` })),
    testimonials: [],
    changes: [{ id: "a", message: "Modification d'exemple", date: `${days[89]}T10:00:00Z`, author: "Exemple" }],
    deploy: { status: "completed", conclusion: "success", date: `${days[89]}T10:02:00Z`, url: "#" },
  };
}
