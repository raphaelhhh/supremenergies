import { formatNumber, getZoneStats, zoneHighlights, zoneStatsSource } from "@/lib/zone-stats";

/** Bloc « le logement en chiffres » d'une page ville : données publiques INSEE et ADEME. */
const ZoneHousingStats = ({ slug, name }: { slug: string; name: string }) => {
  const stats = getZoneStats(slug);
  if (!stats) return null;

  const tiles = [
    { value: formatNumber(stats.population), label: "habitants" },
    { value: `${stats.pctEfg}\u00a0%`, label: "des logements diagnostiqués classés E, F ou G" },
    { value: `${stats.pctBefore1975}\u00a0%`, label: "construits avant 1975" },
    { value: `${stats.pctHousesGas}\u00a0%`, label: "des maisons diagnostiquées chauffées au gaz" },
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="container-custom max-w-4xl">
        <h2 className="text-2xl md:text-3xl font-bold mb-8">Le logement à {name} en chiffres</h2>
        <dl className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {tiles.map((tile) => (
            <div key={tile.label} className="bg-white rounded-lg border border-gray-100 p-5">
              <dd className="text-3xl font-bold text-supreme-primary leading-none mb-2">{tile.value}</dd>
              <dt className="text-sm text-gray-600 leading-snug">{tile.label}</dt>
            </div>
          ))}
        </dl>
        <div className="space-y-4 text-gray-700 leading-relaxed text-lg">
          {zoneHighlights(name, stats).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
        <p className="mt-6 text-sm text-gray-500">{zoneStatsSource}</p>
      </div>
    </section>
  );
};

export default ZoneHousingStats;
