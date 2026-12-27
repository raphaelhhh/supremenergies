// Aides à la rénovation : règles en vigueur depuis le 11 décembre 2026.
// MaPrimeRénov' « par geste » est fermée (flash info CEE du ministère de la Transition
// écologique, 10 décembre 2026) : plus aucun forfait par équipement. Restent les primes CEE
// (Coup de pouce chauffage pour les pompes à chaleur), MaPrimeRénov' rénovation d'ampleur,
// l'éco-PTZ et la TVA à 5,5 %.
// Sources lues le 27 décembre 2026 : ecologie.gouv.fr (Coup de pouce chauffage),
// france-renov.gouv.fr (barème, rénovation d'ampleur, offre intégrée PAC),
// service-public.gouv.fr (F35083). Aucun montant de prime CEE en euros : il dépend du
// fournisseur d'énergie.

export type IncomeProfile = "bleu" | "jaune" | "violet" | "rose";
export type Region = "idf" | "autres";
export type HousingType = "maison" | "appartement";
export type OwnerStatus = "occupant" | "bailleur" | "copro";

// Plafonds de revenu fiscal de référence (RFR) en vigueur depuis le 1er janvier 2026
// (barème France Rénov' ; ceux de 2027 n'étaient pas publiés au 27 décembre 2026)
// Hors Île-de-France
const RFR_AUTRES: Record<number, { bleu: number; jaune: number; violet: number }> = {
  1: { bleu: 17363, jaune: 22259, violet: 31185 },
  2: { bleu: 25393, jaune: 32553, violet: 45842 },
  3: { bleu: 30540, jaune: 39148, violet: 55196 },
  4: { bleu: 35676, jaune: 45735, violet: 64550 },
  5: { bleu: 40835, jaune: 52348, violet: 73907 },
};
// Île-de-France (plafonds plus élevés)
const RFR_IDF: Record<number, { bleu: number; jaune: number; violet: number }> = {
  1: { bleu: 24031, jaune: 29253, violet: 40851 },
  2: { bleu: 35270, jaune: 42933, violet: 60051 },
  3: { bleu: 42357, jaune: 51564, violet: 71846 },
  4: { bleu: 49455, jaune: 60208, violet: 84562 },
  5: { bleu: 56580, jaune: 68877, violet: 96817 },
};

// Incrément par personne supplémentaire au-delà de 5
const RFR_INCR_AUTRES = { bleu: 5151, jaune: 6598, violet: 9357 };
const RFR_INCR_IDF = { bleu: 7116, jaune: 8663, violet: 12257 };

export function detectProfile(rfr: number, householdSize: number, region: Region): IncomeProfile {
  const baseTable = region === "idf" ? RFR_IDF : RFR_AUTRES;
  const incr = region === "idf" ? RFR_INCR_IDF : RFR_INCR_AUTRES;
  const size = Math.max(1, householdSize);
  let plafonds = baseTable[Math.min(size, 5)];
  if (size > 5) {
    const extra = size - 5;
    plafonds = {
      bleu: plafonds.bleu + extra * incr.bleu,
      jaune: plafonds.jaune + extra * incr.jaune,
      violet: plafonds.violet + extra * incr.violet,
    };
  }
  if (rfr <= plafonds.bleu) return "bleu";
  if (rfr <= plafonds.jaune) return "jaune";
  if (rfr <= plafonds.violet) return "violet";
  return "rose";
}

export const PROFILE_INFO: Record<IncomeProfile, { label: string; color: string; description: string }> = {
  bleu: { label: "Bleu", color: "bg-blue-500", description: "Revenus très modestes — jusqu'à 80 % en rénovation d'ampleur" },
  jaune: { label: "Jaune", color: "bg-yellow-500", description: "Revenus modestes — jusqu'à 60 % en rénovation d'ampleur" },
  violet: { label: "Violet", color: "bg-purple-500", description: "Revenus intermédiaires — jusqu'à 45 % en rénovation d'ampleur" },
  rose: { label: "Rose", color: "bg-pink-500", description: "Revenus supérieurs — primes CEE, et 10 % en rénovation d'ampleur" },
};

// MaPrimeRénov' rénovation d'ampleur : taux de prise en charge (sur le HT) et plafonds de dépense.
export const AMPLEUR_RATE: Record<IncomeProfile, number> = { bleu: 0.8, jaune: 0.6, violet: 0.45, rose: 0.1 };
export const AMPLEUR_CAP_2_CLASSES = 30000;
export const AMPLEUR_CAP_3_CLASSES = 40000;

export interface Geste {
  id: string;
  label: string;
  category: "chauffage" | "isolation" | "autre";
  needsSurface?: boolean;
  needsCount?: boolean;
  description?: string;
}

export const GESTES: Geste[] = [
  // Chauffage
  { id: "pac-air-eau", label: "Pompe à chaleur air/eau", category: "chauffage", description: "En remplacement d'une chaudière, sur vos radiateurs ou votre plancher chauffant" },
  { id: "pac-geo", label: "Pompe à chaleur géothermique", category: "chauffage" },
  { id: "cet", label: "Chauffe-eau thermodynamique", category: "chauffage" },
  { id: "ces", label: "Chauffe-eau solaire individuel", category: "chauffage" },
  { id: "poele-granules", label: "Poêle à granulés", category: "chauffage" },
  { id: "raccordement-reseau", label: "Raccordement à un réseau de chaleur", category: "chauffage" },
  // Isolation
  { id: "iso-combles", label: "Isolation combles / rampants de toiture", category: "isolation", needsSurface: true },
  { id: "iso-toiture-terrasse", label: "Isolation toiture-terrasse", category: "isolation", needsSurface: true },
  { id: "iso-murs", label: "Isolation des murs (ITE / ITI)", category: "isolation", needsSurface: true },
  { id: "fenetres", label: "Fenêtres / portes-fenêtres", category: "isolation", needsCount: true },
  // Autres
  { id: "vmc-df", label: "VMC double flux", category: "autre" },
  { id: "audit", label: "Audit énergétique", category: "autre" },
  { id: "depose-cuve-fioul", label: "Dépose de cuve à fioul", category: "autre" },
];

export interface GesteInput {
  id: string;
  surface?: number;
  count?: number;
}

export interface GesteResult {
  id: string;
  label: string;
  /** Toujours 0 : plus de forfait MaPrimeRénov' par geste, et prime CEE non chiffrée ici. */
  mpr: number;
  cee: number;
  /** Aide qui s'applique à ce travail, en quelques mots. */
  aide: string;
  /** Conditions ou précisions. */
  detail: string;
}

export interface SimulationResult {
  profile: IncomeProfile;
  gestes: GesteResult[];
  totalMPR: number;
  totalCEE: number;
  total: number;
  /** Vrai si une pompe à chaleur du projet ouvre droit au Coup de pouce chauffage. */
  coupDePouce: boolean;
  /** Vrai si l'offre intégrée PAC de France Rénov' peut être étudiée. */
  offreIntegree: boolean;
  /** Plafond d'aide MaPrimeRénov' rénovation d'ampleur (taux x 40 000 € HT), si le projet peut en relever. */
  ampleurMax: number | null;
  warnings: string[];
  recommandation?: string;
}

const FOSSIL_BOILERS = ["fioul", "gaz"];
const CEE_SEUL = "Plus de forfait MaPrimeRénov' pour ce travail réalisé seul. Il reste aidé par les primes CEE sous conditions, ou dans une rénovation d'ampleur.";

export function calculateAides(
  profile: IncomeProfile,
  gestes: GesteInput[],
  housingAge: ">15" | "<15",
  ownerStatus: OwnerStatus,
  currentHeating: string = "autre",
  housingType: HousingType = "maison"
): SimulationResult {
  const warnings: string[] = [];
  const results: GesteResult[] = [];
  const replacesFossilBoiler = FOSSIL_BOILERS.includes(currentHeating);
  let coupDePouce = false;

  for (const input of gestes) {
    const def = GESTES.find((g) => g.id === input.id);
    if (!def) continue;
    let aide = "Primes CEE à étudier";
    let detail = CEE_SEUL;

    if (def.id === "pac-air-eau" || def.id === "pac-geo") {
      if (replacesFossilBoiler) {
        coupDePouce = true;
        aide = "Prime CEE « Coup de pouce chauffage »";
        detail = "Montant fixé par le fournisseur d'énergie selon vos revenus, votre logement et la performance de l'appareil. Le modèle doit figurer sur la liste des pompes à chaleur agréées par l'État.";
      } else {
        aide = "Prime CEE à étudier";
        detail = "Le Coup de pouce chauffage est réservé au remplacement d'une chaudière au charbon, au fioul ou au gaz. Une prime CEE reste possible sous conditions.";
      }
    } else if (def.id === "audit") {
      aide = "Compris dans la rénovation d'ampleur";
      detail = "Plus de forfait MaPrimeRénov' pour un audit seul. Dans une rénovation d'ampleur, l'audit est réalisé par Mon Accompagnateur Rénov'.";
    } else if (def.id === "depose-cuve-fioul") {
      aide = "Aide à étudier";
      detail = "Plus de forfait MaPrimeRénov' depuis le 11 décembre 2026. Nous regardons avec vous ce qui peut s'appliquer.";
    }

    results.push({ id: def.id, label: def.label, mpr: 0, cee: 0, aide, detail });
  }

  // Offre intégrée PAC : propriétaires d'une maison, revenus modestes ou très modestes,
  // remplacement d'un chauffage au gaz ou au fioul (France Rénov').
  const offreIntegree =
    coupDePouce && housingType === "maison" && ownerStatus !== "copro" && (profile === "bleu" || profile === "jaune");

  // Rénovation d'ampleur : au moins deux gestes d'isolation, logement d'au moins 15 ans.
  const isolationCount = gestes.filter((g) => GESTES.find((x) => x.id === g.id)?.category === "isolation").length;
  const ampleurPossible = housingAge === ">15" && (isolationCount >= 2 || gestes.length >= 3);
  const ampleurMax = ampleurPossible ? Math.round(AMPLEUR_RATE[profile] * AMPLEUR_CAP_3_CLASSES) : null;

  let recommandation: string | undefined;
  if (ampleurMax !== null) {
    recommandation =
      `Avec plusieurs travaux, votre projet peut relever de MaPrimeRénov' rénovation d'ampleur : ${Math.round(AMPLEUR_RATE[profile] * 100)} % d'une dépense plafonnée à 30 000 € HT (deux classes gagnées) ou 40 000 € HT (trois classes ou plus), soit ${ampleurMax.toLocaleString("fr-FR")} € au plus. ` +
      "Conditions : logement classé E, F ou G, au moins deux gestes d'isolation, gain d'au moins deux classes et accompagnement par Mon Accompagnateur Rénov'.";
  }

  if (housingAge === "<15") {
    warnings.push("MaPrimeRénov' rénovation d'ampleur demande un logement d'au moins 15 ans. Les primes CEE demandent un logement achevé depuis plus de 2 ans.");
  }
  if (offreIntegree) {
    warnings.push("Vous pouvez aussi étudier l'offre intégrée PAC de France Rénov', réservée aux propriétaires d'une maison aux revenus modestes ou très modestes : le reste à charge y est mensualisé sur 3 à 5 ans.");
  }
  warnings.push("Les primes CEE ne sont pas chiffrées ici : leur montant dépend de l'offre du fournisseur d'énergie et des caractéristiques du logement. La demande doit être faite avant de signer le devis.");
  if (ownerStatus === "copro") {
    warnings.push("En copropriété, MaPrimeRénov' Copropriété (aide collective) peut s'appliquer aux travaux votés par l'immeuble : un conseiller vous l'expliquera.");
  }

  return {
    profile,
    gestes: results,
    totalMPR: 0,
    totalCEE: 0,
    total: 0,
    coupDePouce,
    offreIntegree,
    ampleurMax,
    warnings,
    recommandation,
  };
}
