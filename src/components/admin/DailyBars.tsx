import { sum, type DayPoint } from "@/lib/admin-stats";

const dayLabel = (day: string) =>
  new Date(`${day}T12:00:00Z`).toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "UTC" });

/** Histogramme d'une seule série, un bâton par jour. Survol : date et valeur. */
const DailyBars = ({ title, unit, points }: { title: string; unit: string; points: DayPoint[] }) => {
  const max = Math.max(1, ...points.map((p) => p.value));
  const marks = [points[0], points[Math.floor(points.length / 2)], points[points.length - 1]].filter(Boolean);

  return (
    <figure className="border rounded-lg bg-card p-5">
      <figcaption className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
        <span className="font-semibold">{title}</span>
        <span className="text-sm text-muted-foreground">
          {sum(points).toLocaleString("fr-FR")} {unit} sur la période · maximum {max.toLocaleString("fr-FR")} par jour
        </span>
      </figcaption>
      <div className="flex items-end gap-[2px] h-36 border-b border-border" aria-hidden="true">
        {points.map((p) => (
          <div key={p.day} className="group relative flex h-full flex-1 items-end">
            <div
              className={`w-full rounded-t-[4px] ${p.value ? "bg-supreme-primary group-hover:bg-supreme-accent" : "bg-supreme-primary/15"}`}
              style={{ height: p.value ? `${Math.max(3, (p.value / max) * 100)}%` : "2px" }}
            />
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 whitespace-nowrap rounded bg-supreme-dark px-2 py-1 text-xs text-white group-hover:block">
              {dayLabel(p.day)} : {p.value} {unit}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground" aria-hidden="true">
        {marks.map((p) => (
          <span key={p.day}>{dayLabel(p.day)}</span>
        ))}
      </div>
      <table className="sr-only">
        <caption>{title}</caption>
        <tbody>
          {points.map((p) => (
            <tr key={p.day}>
              <th scope="row">{dayLabel(p.day)}</th>
              <td>{p.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

export default DailyBars;
