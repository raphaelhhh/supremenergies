import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PROFILE_INFO } from "@/lib/aides2026";
import { countBy } from "@/lib/admin-stats";
import { leadIncome, leadPhone, type Lead } from "./types";

export const ProfileBadge = ({ cat }: { cat?: string | null }) => {
  if (cat === "bleu" || cat === "jaune" || cat === "violet" || cat === "rose") {
    const info = PROFILE_INFO[cat];
    return <Badge className={`${info.color} border-transparent text-white`}>Profil {info.label}</Badge>;
  }
  return <Badge className="bg-muted text-muted-foreground border-transparent">Profil inconnu</Badge>;
};

/** Message d'un lead : trois lignes au plus, le reste se déplie à la demande. */
const DetailsCell = ({ text }: { text: string }) => {
  const [open, setOpen] = useState(false);
  const long = text.length > 110;
  return (
    <div className="break-words">
      <p className={open || !long ? "whitespace-pre-line" : "line-clamp-3"}>{text}</p>
      {long && (
        <button type="button" onClick={() => setOpen(!open)} className="mt-1 font-medium text-supreme-primary underline">
          {open ? "Réduire" : "Voir tout"}
        </button>
      )}
    </div>
  );
};

const csvCell = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const LeadsPanel = ({ leads }: { leads: Lead[] }) => {
  const [search, setSearch] = useState("");
  const [source, setSource] = useState("");
  const sources = useMemo(() => countBy(leads, (l) => l.source), [leads]);

  const filtered = leads.filter((l) => {
    if (source && l.source !== source) return false;
    if (!search) return true;
    const haystack = `${l.email ?? ""} ${leadPhone(l)} ${l.first_name ?? ""} ${l.source} ${l.postal_code ?? ""}`;
    return haystack.toLowerCase().includes(search.toLowerCase());
  });

  const exportCsv = () => {
    const rows = [
      ["Date", "Nom", "Téléphone", "Email", "CP", "Source", "Page", "Message"],
      ...filtered.map((l) => [
        new Date(l.created_at).toISOString(),
        l.first_name,
        leadPhone(l),
        l.email,
        l.postal_code,
        l.source,
        l.page_path,
        (l.message ?? "").replace(/\n/g, " "),
      ]),
    ];
    const blob = new Blob([rows.map((r) => r.map(csvCell).join(",")).join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 mb-4">
        <input
          type="search"
          placeholder="Nom, téléphone, email ou code postal"
          aria-label="Rechercher un lead"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full md:w-96 px-3 py-2 border rounded-md bg-background"
        />
        <select
          value={source}
          onChange={(e) => setSource(e.target.value)}
          aria-label="Filtrer par source"
          className="px-3 py-2 border rounded-md bg-background"
        >
          <option value="">Toutes les sources ({leads.length})</option>
          {sources.map(([name, count]) => (
            <option key={name} value={name}>
              {name} ({count})
            </option>
          ))}
        </select>
        <Button variant="outline" onClick={exportCsv} className="ml-auto">
          Exporter ({filtered.length})
        </Button>
      </div>

      <div className="border rounded-lg overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left">
            <tr>
              {["Date", "Nom", "Téléphone", "Email", "CP", "Source", "Profil", "Détails", "Relance"].map((h) => (
                <th key={h} className="px-2 py-2 font-semibold">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((l) => (
              <tr key={l.id} className="border-t hover:bg-muted/30">
                <td className="px-2 py-2 whitespace-nowrap text-muted-foreground">
                  {new Date(l.created_at).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
                </td>
                <td className="px-2 py-2 font-medium">{l.first_name ?? "—"}</td>
                <td className="px-2 py-2 whitespace-nowrap">
                  {leadPhone(l) ? (
                    <a className="text-supreme-primary underline" href={`tel:${leadPhone(l)}`}>{leadPhone(l)}</a>
                  ) : "—"}
                </td>
                <td className="px-2 py-2 min-w-[180px] max-w-[240px] [overflow-wrap:anywhere]">{l.email ?? "—"}</td>
                <td className="px-2 py-2">{l.postal_code ?? "—"}</td>
                <td className="px-2 py-2"><Badge variant="secondary">{l.source}</Badge></td>
                <td className="px-2 py-2"><ProfileBadge cat={leadIncome(l)} /></td>
                <td className="px-2 py-2 text-xs text-muted-foreground w-[240px] min-w-[200px] max-w-[240px]">
                  <DetailsCell text={l.message ?? l.page_path ?? "—"} />
                </td>
                <td className="px-2 py-2 text-xs">
                  {l.followup_sent_at ? (
                    <Badge>envoyée</Badge>
                  ) : l.followup_due_at ? (
                    <span className="text-muted-foreground">
                      {new Date(l.followup_due_at) <= new Date() ? "à envoyer" : new Date(l.followup_due_at).toLocaleDateString("fr-FR")}
                    </span>
                  ) : "—"}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="px-3 py-8 text-center text-muted-foreground">Aucun lead</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LeadsPanel;
