// Récupère, pour chaque ville du site, des chiffres publics sur le logement :
// - population légale (API Géo, données INSEE) ;
// - diagnostics de performance énergétique réalisés depuis juillet 2021
//   (ADEME, jeu « DPE Logements existants », Licence Ouverte 2.0).
// Résultat : src/data/zone-stats.json. À relancer à la main pour rafraîchir les chiffres :
//   node scripts/fetch-zone-stats.mjs
import { writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const GEO = "https://geo.api.gouv.fr";
const DPE = "https://data.ademe.fr/data-fair/api/v1/datasets/dpe03existant";

const normalize = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { accept: "application/json" } });
    if (res.ok) return res.json();
    if (attempt >= 4) throw new Error(`${res.status} ${url}`);
    await new Promise((r) => setTimeout(r, 1500 * attempt));
  }
}

async function loadZones() {
  const result = await build({
    stdin: { contents: 'export { zones } from "./src/data/zones.ts";', resolveDir: ROOT, loader: "ts" },
    bundle: true, write: false, format: "esm", platform: "node", logLevel: "silent",
  });
  const code = result.outputFiles[0].text;
  const data = await import(`data:text/javascript;base64,${Buffer.from(code, "utf8").toString("base64")}`);
  return Object.values(data.zones);
}

async function findCommune(zone) {
  const dept = (zone.fullName.match(/\((\d{2,3}|2[AB])\)/) || [])[1];
  if (!dept) throw new Error(`département introuvable pour ${zone.slug}`);
  const list = await getJson(
    `${GEO}/communes?nom=${encodeURIComponent(zone.name)}&codeDepartement=${dept}&fields=nom,code,population&limit=10`,
  );
  const exact = list.find((c) => normalize(c.nom) === normalize(zone.name));
  if (!exact) throw new Error(`commune introuvable pour ${zone.slug}`);
  return exact;
}

// Paris est découpé par arrondissement dans la base des diagnostics.
const communeFilter = (insee) =>
  insee === "75056" ? "code_insee_ban:[75101 TO 75120]" : `code_insee_ban:"${insee}"`;

async function counts(field, filter) {
  const data = await getJson(`${DPE}/values_agg?field=${field}&agg_size=30&qs=${encodeURIComponent(filter)}`);
  const byValue = Object.fromEntries(data.aggs.map((a) => [a.value, a.total]));
  return { total: data.total, byValue };
}

const pick = (byValue, ...keys) => keys.reduce((sum, k) => sum + (byValue[k] ?? 0), 0);

async function statsFor(zone) {
  const commune = await findCommune(zone);
  const all = communeFilter(commune.code);
  const houses = `${all} AND type_batiment:"maison"`;
  const [labels, types, energy, periods, houseEnergy, houseLabels] = [
    await counts("etiquette_dpe", all),
    await counts("type_batiment", all),
    await counts("type_energie_principale_chauffage", all),
    await counts("periode_construction", all),
    await counts("type_energie_principale_chauffage", houses),
    await counts("etiquette_dpe", houses),
  ];
  return {
    insee: commune.code,
    population: commune.population,
    dpe: {
      total: labels.total,
      efg: pick(labels.byValue, "E", "F", "G"),
      fg: pick(labels.byValue, "F", "G"),
      before1975: pick(periods.byValue, "avant 1948", "1948-1974"),
      gas: pick(energy.byValue, "Gaz naturel"),
      electricity: pick(energy.byValue, "Électricité"),
      heatNetwork: pick(energy.byValue, "Réseau de Chauffage urbain"),
      oil: pick(energy.byValue, "Fioul domestique"),
      houses: pick(types.byValue, "maison"),
      housesGas: pick(houseEnergy.byValue, "Gaz naturel"),
      housesOil: pick(houseEnergy.byValue, "Fioul domestique"),
      housesElectricity: pick(houseEnergy.byValue, "Électricité"),
      housesEfg: pick(houseLabels.byValue, "E", "F", "G"),
    },
  };
}

const zones = await loadZones();
const meta = await getJson(DPE);
const out = {
  generatedAt: new Date().toISOString().slice(0, 10),
  dpeDataUpdatedAt: String(meta.dataUpdatedAt ?? "").slice(0, 10),
  sources: {
    population: "INSEE, population légale (API Géo)",
    dpe: "ADEME, DPE Logements existants (depuis juillet 2021), Licence Ouverte 2.0",
  },
  zones: {},
};
for (const zone of zones) {
  out.zones[zone.slug] = await statsFor(zone);
  console.log(`[zone-stats] ${zone.slug} : ${out.zones[zone.slug].dpe.total} diagnostics`);
}
writeFileSync(resolve(ROOT, "src/data/zone-stats.json"), `${JSON.stringify(out, null, 2)}\n`);
console.log(`[zone-stats] ${Object.keys(out.zones).length} villes écrites`);
