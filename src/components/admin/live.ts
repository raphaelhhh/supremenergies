import { useEffect, useRef, useState } from "react";
import { audienceDelta, parisDay, type AudienceRow } from "@/lib/admin-stats";

/** Une demande vue par le fil en direct (sans coordonnées : elles restent dans l'onglet Leads). */
export type LiveLead = { id: string; first_name: string | null; created_at: string; source: string; postal_code: string | null };
export type LiveSnapshot = { audience: AudienceRow[] | null; leads: LiveLead[] };
export type LiveFetcher = () => Promise<LiveSnapshot>;

export type LiveItem =
  | { id: string; at: number; kind: "audience"; event: string; page: string; count: number }
  | { id: string; at: number; kind: "lead"; lead: LiveLead };

export type LiveState = {
  /** Compteurs du jour ; null si la lecture n'est pas ouverte à ce compte. */
  today: AudienceRow[] | null;
  /** Ce qui est arrivé depuis l'ouverture de la page, du plus récent au plus ancien. */
  items: LiveItem[];
  leadsToday: number;
  /** Heure de la dernière lecture réussie. */
  updatedAt: number | null;
  /** Vrai si la dernière lecture a échoué. */
  failed: boolean;
};

const MAX_ITEMS = 60;

/**
 * Relit les compteurs anonymes du jour à intervalle régulier et en déduit ce qui vient de
 * s'ajouter. Aucune donnée nouvelle n'est collectée : ce sont les mêmes totaux quotidiens,
 * lus plus souvent. La lecture s'arrête quand l'onglet du navigateur est masqué.
 */
export function useLiveActivity(fetcher: LiveFetcher | null, intervalMs: number, onNewLead?: () => void): LiveState {
  const [state, setState] = useState<LiveState>({ today: null, items: [], leadsToday: 0, updatedAt: null, failed: false });
  const previous = useRef<{ day: string; audience: AudienceRow[]; leadIds: Set<string> } | null>(null);
  const newLead = useRef(onNewLead);
  newLead.current = onNewLead;

  useEffect(() => {
    if (!fetcher) return;
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    let busy = false;

    const read = async () => {
      if (stopped || busy) return;
      busy = true;
      clearTimeout(timer);
      if (document.visibilityState === "visible") {
        try {
          const snapshot = await fetcher();
          if (stopped) { busy = false; return; }
          const now = Date.now();
          const day = parisDay(new Date(now));
          const audience = (snapshot.audience ?? []).filter((r) => r.day === day);
          const leads = snapshot.leads.filter((l) => parisDay(l.created_at) === day);
          const before = previous.current && previous.current.day === day ? previous.current : null;
          const added: LiveItem[] = [];
          if (before) {
            for (const row of audienceDelta(before.audience, audience)) {
              added.push({ id: `${now}-${row.page_path}-${row.event}`, at: now, kind: "audience", event: row.event, page: row.page_path, count: row.total });
            }
            for (const lead of leads) {
              if (!before.leadIds.has(lead.id)) added.push({ id: `lead-${lead.id}`, at: now, kind: "lead", lead });
            }
          }
          previous.current = { day, audience, leadIds: new Set(leads.map((l) => l.id)) };
          setState((s) => ({
            today: snapshot.audience ? audience : null,
            items: [...added, ...s.items].slice(0, MAX_ITEMS),
            leadsToday: leads.length,
            updatedAt: now,
            failed: false,
          }));
          if (added.some((i) => i.kind === "lead")) newLead.current?.();
        } catch {
          if (!stopped) setState((s) => ({ ...s, failed: true }));
        }
      }
      busy = false;
      if (!stopped) timer = setTimeout(() => void read(), intervalMs);
    };

    void read();
    const visible = () => {
      if (document.visibilityState === "visible") void read();
    };
    document.addEventListener("visibilitychange", visible);
    return () => {
      stopped = true;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", visible);
    };
  }, [fetcher, intervalMs]);

  return state;
}

/** Pages consultées au cours des dernières minutes, d'après le fil. */
export function recentViews(items: LiveItem[], now: number, minutes = 5): number {
  return items.reduce(
    (total, item) => (item.kind === "audience" && item.event === "page_view" && now - item.at <= minutes * 60000 ? total + item.count : total),
    0,
  );
}
