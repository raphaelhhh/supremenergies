/** Catalogue des services pour pages locales SEO (service × ville). */
export interface ServiceMeta {
  slug: string;
  name: string;          // ex: "Pompe à chaleur"
  shortName: string;     // ex: "PAC"
  intro: string;         // 1-2 phrases avant injection ville
  keywords: string[];    // pour H1/Title local
  benefits: string[];    // 4 puces
  priceRange: string;    // ex: "8000-18000"
  priceLabel: string;    // ex: "À partir de 8 000 € (avant aides)"
  faqQuestion: string;
  faqAnswer: string;
}

export const serviceCatalog: Record<string, ServiceMeta> = {
  "pompe-a-chaleur": {
    slug: "pompe-a-chaleur",
    name: "Pompe à chaleur",
    shortName: "PAC",
    intro:
      "Installation de pompes à chaleur air/eau, air/air et géothermiques. Réduisez votre facture de chauffage de 50 à 75% et améliorez votre confort toute l'année.",
    keywords: ["installation pompe à chaleur", "PAC air/eau", "PAC air/air"],
    benefits: [
      "Facture de chauffage divisée par deux en moyenne (étude ADEME 2025, PAC air/eau)",
      "Prime CEE « Coup de pouce chauffage » en remplacement d'une chaudière",
      "Installation en 2 à 3 jours",
      "Garantie constructeur 5 ans + main d'œuvre",
    ],
    priceRange: "8000-18000",
    priceLabel: "À partir de 8 000 € (avant aides)",
    faqQuestion: "Quelle pompe à chaleur installer ?",
    faqAnswer:
      "La PAC air/eau remplace une chaudière fioul ou gaz et alimente vos radiateurs. La PAC air/air chauffe et climatise. Notre étude thermique gratuite vous oriente vers la solution optimale.",
  },
  "isolation-thermique": {
    slug: "isolation-thermique",
    name: "Isolation thermique",
    shortName: "Isolation",
    intro:
      "Isolation des combles, murs (ITE/ITI), planchers et fenêtres. Première étape pour réduire vos besoins de chauffage et améliorer votre confort.",
    keywords: ["isolation combles", "isolation extérieure ITE", "isolation murs"],
    benefits: [
      "Des besoins de chauffage réduits",
      "Reste à charge réduit à 1 € (selon revenus, isolation des combles)",
      "Confort été comme hiver",
      "Valorisation immobilière (étiquette DPE)",
    ],
    priceRange: "20-180",
    priceLabel: "20 à 180 €/m² selon technique",
    faqQuestion: "Quelle isolation prioriser dans une maison ?",
    faqAnswer:
      "Cela dépend du logement : toit, murs, planchers bas et fenêtres ne pèsent pas le même poids d'une maison à l'autre. Notre audit gratuit identifie les priorités selon votre logement.",
  },
  "panneaux-solaires": {
    slug: "panneaux-solaires",
    name: "Panneaux solaires",
    shortName: "Photovoltaïque",
    intro:
      "Installation de panneaux solaires photovoltaïques en autoconsommation ou avec revente. Produisez votre propre électricité et réduisez votre facture ; la rentabilité se calcule au cas par cas, selon votre toiture et votre consommation.",
    keywords: ["panneaux photovoltaïques", "autoconsommation solaire", "installation solaire"],
    benefits: [
      "Une partie de votre électricité produite sur place",
      "Prime à l'autoconsommation jusqu'à 1 080 €",
      "Revente du surplus à EDF OA",
      "Garantie 25 ans sur les panneaux",
    ],
    priceRange: "7000-15000",
    priceLabel: "7 000 à 15 000 € pour 3 à 9 kWc",
    faqQuestion: "Quelle puissance solaire installer ?",
    faqAnswer:
      "3 kWc pour un foyer de 2 personnes, 6 kWc pour 3-4 personnes, 9 kWc pour une grande maison. L'orientation et l'inclinaison du toit sont déterminantes : nous réalisons l'étude technique gratuite.",
  },
  "renovation-globale": {
    slug: "renovation-globale",
    name: "Rénovation globale",
    shortName: "Rénovation",
    intro:
      "Bouquet de travaux complet (isolation + chauffage + ventilation) pour atteindre un saut énergétique de 2 classes minimum et bénéficier de MaPrimeRénov' Parcours Accompagné.",
    keywords: ["rénovation énergétique globale", "MaPrimeRénov' parcours accompagné", "audit énergétique"],
    benefits: [
      "MaPrimeRénov' rénovation d'ampleur : jusqu'à 80 % de 40 000 € HT, sous conditions",
      "Audit énergétique offert avant projet",
      "Coordination de tous les corps de métier",
      "Suivi MaPrimeRénov' de A à Z",
    ],
    priceRange: "25000-80000",
    priceLabel: "25 000 à 80 000 € selon ampleur",
    faqQuestion: "Pourquoi opter pour une rénovation globale ?",
    faqAnswer:
      "Elle ouvre droit à MaPrimeRénov' rénovation d'ampleur (jusqu'à 80 % de 40 000 € HT selon vos revenus), un vrai saut de performance énergétique, et un coordinateur unique qui pilote tout le projet.",
  },
};

export const serviceSlugs = Object.keys(serviceCatalog);
