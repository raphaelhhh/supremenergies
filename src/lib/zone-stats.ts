import raw from "../data/zone-stats.json";

/**
 * Chiffres publics propres à chaque ville (voir scripts/fetch-zone-stats.mjs) :
 * population légale INSEE et diagnostics de performance énergétique (DPE) de l'ADEME.
 * Les textes ci-dessous sont calculés à partir de ces chiffres : rien n'est rédigé à la main.
 */
type RawZone = (typeof raw.zones)[keyof typeof raw.zones];

export interface ZoneStats {
  population: number;
  dpeTotal: number;
  houses: number;
  pctEfg: number;
  pctFg: number;
  pctBefore1975: number;
  pctElectricity: number;
  pctHeatNetwork: number;
  pctHouses: number;
  pctHousesGas: number;
  pctHousesOil: number;
  pctHousesEfg: number;
}

const pct = (part: number, total: number) => (total > 0 ? Math.round((part / total) * 100) : 0);

/** 96376 -> « 96 376 » (espaces insécables). */
export const formatNumber = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "\u202f");

const frenchDate = (iso: string) => iso.split("-").reverse().join("/");

export function getZoneStats(slug: string): ZoneStats | null {
  const zone: RawZone | undefined = (raw.zones as Record<string, RawZone>)[slug];
  // En dessous de ces volumes, les pourcentages ne veulent plus rien dire.
  if (!zone || zone.dpe.total < 500 || zone.dpe.houses < 100) return null;
  const d = zone.dpe;
  return {
    population: zone.population,
    dpeTotal: d.total,
    houses: d.houses,
    pctEfg: pct(d.efg, d.total),
    pctFg: pct(d.fg, d.total),
    pctBefore1975: pct(d.before1975, d.total),
    pctElectricity: pct(d.electricity, d.total),
    pctHeatNetwork: pct(d.heatNetwork, d.total),
    pctHouses: pct(d.houses, d.total),
    pctHousesGas: pct(d.housesGas, d.houses),
    pctHousesOil: pct(d.housesOil, d.houses),
    pctHousesEfg: pct(d.housesEfg, d.houses),
  };
}

const oilPart = (s: ZoneStats) => (s.pctHousesOil >= 3 ? `, ${s.pctHousesOil}\u00a0% au fioul` : "");

/** Phrases de la page ville. */
export function zoneHighlights(name: string, s: ZoneStats): string[] {
  const lines = [
    `À ${name}, ${formatNumber(s.dpeTotal)} logements ont fait l'objet d'un diagnostic de performance énergétique depuis juillet 2021. ${s.pctEfg}\u00a0% sont classés E, F ou G, dont ${s.pctFg}\u00a0% en F ou G.`,
    s.pctBefore1975 >= 50
      ? `${s.pctBefore1975}\u00a0% de ces logements ont été construits avant 1975, avant la première réglementation thermique : l'isolation est souvent le premier point à étudier.`
      : `${s.pctBefore1975}\u00a0% de ces logements ont été construits avant 1975 : le parc de ${name} est plus récent que la moyenne des villes où nous intervenons.`,
    `Les maisons représentent ${s.pctHouses}\u00a0% des diagnostics (${formatNumber(s.houses)} maisons). ${s.pctHousesGas}\u00a0% d'entre elles sont chauffées au gaz${oilPart(s)} : c'est le cas type du remplacement d'une chaudière par une pompe à chaleur air/eau.`,
  ];
  if (s.pctHeatNetwork >= 20) {
    lines.push(
      `${s.pctHeatNetwork}\u00a0% des logements diagnostiqués sont raccordés à un réseau de chaleur urbain. Pour eux, le chauffage se décide au niveau de l'immeuble, pas du logement.`,
    );
  } else if (s.pctElectricity >= 40) {
    lines.push(
      `${s.pctElectricity}\u00a0% des logements diagnostiqués sont chauffés à l'électricité : l'isolation est alors le levier principal pour réduire la facture.`,
    );
  }
  return lines;
}

/** Phrase de la page service × ville. */
export function serviceCityHighlight(serviceSlug: string, name: string, s: ZoneStats): string {
  switch (serviceSlug) {
    case "pompe-a-chaleur":
      return `À ${name}, sur ${formatNumber(s.houses)} maisons diagnostiquées depuis juillet 2021, ${s.pctHousesGas}\u00a0% sont chauffées au gaz${oilPart(s)} et ${s.pctHousesEfg}\u00a0% sont classées E, F ou G.`;
    case "isolation-thermique":
      return `À ${name}, ${s.pctBefore1975}\u00a0% des logements diagnostiqués depuis juillet 2021 ont été construits avant 1975, avant la première réglementation thermique, et ${s.pctEfg}\u00a0% sont classés E, F ou G.`;
    case "panneaux-solaires":
      return `À ${name}, les maisons représentent ${s.pctHouses}\u00a0% des logements diagnostiqués depuis juillet 2021 (${formatNumber(s.houses)} maisons), et ${s.pctElectricity}\u00a0% des logements sont chauffés à l'électricité.`;
    default:
      return `À ${name}, ${s.pctFg}\u00a0% des logements diagnostiqués depuis juillet 2021 sont classés F ou G, et ${s.pctEfg}\u00a0% sont classés E, F ou G.`;
  }
}

export const zoneStatsSource = `Sources : INSEE (population légale) ; ADEME, diagnostics de performance énergétique réalisés depuis juillet 2021, données du ${frenchDate(raw.dpeDataUpdatedAt)}. Ces chiffres portent sur les logements diagnostiqués (vente, location, construction neuve), pas sur tous les logements de la commune.`;
