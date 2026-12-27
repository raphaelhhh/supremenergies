import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Breadcrumb from "@/components/Breadcrumb";
import LeadMagnetForm from "@/components/LeadMagnetForm";
import RelatedZones from "@/components/RelatedZones";
import {
  CheckCircle2,
  ArrowRight,
  Phone,
  TrendingDown,
  Award,
  Wrench,
  Euro,
  Zap,
  ShieldCheck,
} from "lucide-react";

const CANONICAL = "https://supremenergies.com/pompe-a-chaleur-2026";

const faqs = [
  {
    q: "Quel est le prix d'une pompe à chaleur air/eau en 2027 ?",
    a: "Le prix d'une PAC air/eau pour une maison de 100 m² varie entre 11 000 € et 16 000 € pose comprise. La prime CEE « Coup de pouce chauffage » vient en déduction : son montant dépend de vos revenus, du logement et de l'appareil.",
  },
  {
    q: "Quelles aides pour installer une pompe à chaleur en 2027 ?",
    a: "Depuis le 11 décembre 2026, MaPrimeRénov' ne finance plus une pompe à chaleur installée seule. L'aide passe par la prime CEE « Coup de pouce chauffage » (remplacement d'une chaudière au charbon, au fioul ou au gaz, modèle agréé par l'État), complétée par l'éco-PTZ jusqu'à 15 000 € pour une action seule et la TVA à 5,5 %. Dans une rénovation d'ampleur, la pompe à chaleur peut être financée par MaPrimeRénov'.",
  },
  {
    q: "PAC air/air ou air/eau : laquelle choisir ?",
    a: "La PAC air/eau remplace une chaudière sur un circuit existant (radiateurs ou plancher chauffant) et donne droit à la prime CEE « Coup de pouce chauffage ». La PAC air/air (climatisation réversible) chauffe et rafraîchit : elle n'ouvre pas droit au Coup de pouce chauffage, mais à d'autres primes CEE sous conditions et, pour les modèles les plus performants, à la TVA à 5,5 %.",
  },
  {
    q: "Quelle performance exiger d'une pompe à chaleur ?",
    a: "Pour la prime CEE, l'efficacité énergétique saisonnière (Etas) doit atteindre au moins 111 % en moyenne ou haute température, et 126 % en basse température. Depuis le 1er septembre 2026, le modèle doit aussi figurer sur la liste des pompes à chaleur agréées par l'État, consultable sur bonus-pac.ademe.fr.",
  },
  {
    q: "Combien d'économies avec une pompe à chaleur ?",
    a: "Selon une étude de l'ADEME menée sur 100 maisons (2025), une pompe à chaleur air/eau bien réglée divise en moyenne la facture de chauffage par deux lorsqu'elle remplace une chaudière, et par trois dans les meilleurs cas. Le résultat dépend du logement, des radiateurs et des réglages.",
  },
  {
    q: "Combien de temps dure l'installation ?",
    a: "Comptez 2 à 3 jours pour la pose d'une PAC air/eau en remplacement de chaudière, en gardant le circuit existant. 1 jour de plus si plancher chauffant à raccorder.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

const productSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Installation de pompe à chaleur",
  serviceType: "Installation pompe à chaleur air/eau",
  provider: {
    "@type": "LocalBusiness",
    name: "SupremEnergies",
    telephone: "+33186046889",
    url: "https://supremenergies.com",
  },
  areaServed: { "@type": "Country", name: "France" },
};

const PompeAChaleur2026 = () => (
  <div>
    <Helmet>
      <title>Pompe à chaleur 2027 : prix, aides & installation</title>
      <meta
        name="description"
        content="Guide pompe à chaleur 2027 : prix, prime CEE Coup de pouce chauffage depuis la fin de MaPrimeRénov' par geste, performance, comparatif air/eau et air/air. Devis gratuit sous 48h."
      />
      <link rel="canonical" href={CANONICAL} />
      <meta name="robots" content="index, follow" />
      <meta property="og:title" content="Pompe à chaleur 2027 : prix, aides, performance et installation" />
      <meta property="og:description" content="Tout savoir sur la pompe à chaleur en 2027 : aides en vigueur, économies mesurées, technologies, devis gratuit." />
      <meta property="og:url" content={CANONICAL} />
      <meta property="og:type" content="article" />
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
    </Helmet>

    <Breadcrumb items={[{ label: "Pompe à chaleur 2027" }]} />

    {/* Hero */}
    <section className="bg-gradient-to-br from-supreme-light via-white to-supreme-light/40 py-12 md:py-16">
      <div className="container-custom">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-supreme-primary/10 text-supreme-primary px-3 py-1 rounded-full text-sm font-semibold mb-4">
            <Award className="h-4 w-4" /> Guide complet 2027
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
            Pompe à chaleur 2027 : <span className="text-supreme-primary">prix, aides et installation</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-700 mb-6">
            Tout ce qu'il faut savoir pour choisir, financer et installer votre pompe à chaleur
            en 2027 : aides en vigueur, performance, comparatif air/eau et air/air, économies mesurées.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" className="bg-supreme-primary hover:bg-supreme-primary/90">
              <Link to="/devis-gratuit">
                Devis gratuit en 48h <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="tel:0186046889">
                <Phone className="h-5 w-5 mr-2" /> 01 86 04 68 89
              </a>
            </Button>
          </div>
        </div>
      </div>
    </section>

    {/* TOC + body */}
    <section className="py-12 md:py-16">
      <div className="container-custom max-w-4xl">
        <div className="bg-supreme-light/40 border border-gray-200 rounded-xl p-5 mb-10">
          <h2 className="font-semibold mb-3 text-supreme-dark">Au sommaire</h2>
          <ol className="grid sm:grid-cols-2 gap-y-2 gap-x-6 text-sm text-supreme-primary">
            <li><a href="#prix" className="hover:underline">1. Prix d'une PAC en 2027</a></li>
            <li><a href="#aides" className="hover:underline">2. Aides en vigueur</a></li>
            <li><a href="#cop" className="hover:underline">3. Performance</a></li>
            <li><a href="#comparatif" className="hover:underline">4. Air/eau vs Air/air</a></li>
            <li><a href="#installation" className="hover:underline">5. Installation pas à pas</a></li>
            <li><a href="#economies" className="hover:underline">6. Économies mesurées</a></li>
            <li><a href="#faq" className="hover:underline">7. FAQ</a></li>
          </ol>
        </div>

        <article className="prose prose-lg max-w-none prose-headings:text-supreme-dark prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h3:text-xl prose-strong:text-supreme-dark prose-a:text-supreme-primary">
          <p>
            Les aides à la pompe à chaleur (PAC) ont changé le 11 décembre 2026 : <strong>MaPrimeRénov' « par geste » a fermé</strong>{" "}
            et la prime CEE « Coup de pouce chauffage » a pris le relais. Encore faut-il choisir
            la bonne technologie, un modèle agréé et le bon installateur.
          </p>

          <h2 id="prix">1. Prix d'une pompe à chaleur en 2027</h2>
          <p>
            Voici des fourchettes indicatives, pose comprise. Le prix exact dépend du logement et se fixe
            après étude :
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200">
              <thead className="bg-supreme-light/60">
                <tr>
                  <th className="text-left p-3">Type de PAC</th>
                  <th className="text-left p-3">Surface adaptée</th>
                  <th className="text-left p-3">Prix moyen (pose comprise)</th>
                  <th className="text-left p-3">Aide principale</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-3">PAC air/eau</td>
                  <td className="p-3">80 – 200 m²</td>
                  <td className="p-3">11 000 – 16 000 €</td>
                  <td className="p-3 font-semibold text-supreme-primary">Prime CEE Coup de pouce chauffage</td>
                </tr>
                <tr className="border-t">
                  <td className="p-3">PAC air/air (climatisation réversible)</td>
                  <td className="p-3">50 – 150 m²</td>
                  <td className="p-3">4 000 – 9 000 €</td>
                  <td className="p-3">Primes CEE sous conditions</td>
                </tr>
                <tr className="border-t">
                  <td className="p-3">PAC géothermique (sol/eau)</td>
                  <td className="p-3">100 – 250 m²</td>
                  <td className="p-3">18 000 – 28 000 €</td>
                  <td className="p-3">Prime CEE Coup de pouce chauffage</td>
                </tr>
                <tr className="border-t">
                  <td className="p-3">PAC hybride (PAC + chaudière)</td>
                  <td className="p-3">100 – 200 m²</td>
                  <td className="p-3">9 000 – 13 000 €</td>
                  <td className="p-3">Pas de Coup de pouce chauffage</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h2 id="aides">2. Aides en vigueur en 2027</h2>
          <p>
            Depuis le 11 décembre 2026, une pompe à chaleur installée seule n'est plus financée par MaPrimeRénov'.
            Voici ce qui s'applique :
          </p>
          <ul>
            <li><strong>Prime CEE « Coup de pouce chauffage »</strong> : pour remplacer une chaudière au charbon, au fioul ou au gaz par une PAC air/eau ou géothermique. Montant fixé par le fournisseur d'énergie selon vos revenus, votre logement et l'appareil.</li>
            <li><strong>Modèle agréé obligatoire</strong> : la pompe à chaleur doit figurer sur la liste agréée par l'État (bonus-pac.ademe.fr).</li>
            <li><strong>Offre intégrée PAC</strong> : pour les propriétaires d'une maison aux revenus modestes ou très modestes, avec un reste à charge mensualisé sur 3 à 5 ans.</li>
            <li><strong>Éco-PTZ</strong> : jusqu'à 15 000 € sans intérêts pour une action seule.</li>
            <li><strong>TVA à 5,5 %</strong> sur l'équipement et la pose, dans un logement achevé depuis plus de 2 ans.</li>
            <li><strong>MaPrimeRénov' rénovation d'ampleur</strong> : si la pompe à chaleur s'inscrit dans un projet complet (logement classé E, F ou G, gain d'au moins deux classes).</li>
          </ul>
          <p>
            Notre <Link to="/simulateur-aides">simulateur d'aides</Link> vous indique en 2 minutes les aides
            qui s'appliquent à votre projet, selon vos revenus et votre logement.
          </p>

          <div className="my-8 not-prose">
            <LeadMagnetForm
              source="pillar_pac2026_mid"
              title="Recevez le guide des aides 2027 par e-mail"
              subtitle="Primes CEE, MaPrimeRénov' rénovation d'ampleur, éco-PTZ, plafonds de ressources et démarches. PDF gratuit."
            />
          </div>

          <h2 id="cop">3. Performance : COP, SCOP et Etas</h2>
          <p>
            Le <strong>COP</strong> (coefficient de performance) mesure la chaleur restituée pour 1 kWh d'électricité consommé.
            Le <strong>SCOP</strong> en est la moyenne sur une saison de chauffe, et l'<strong>Etas</strong> (efficacité
            énergétique saisonnière) est l'indicateur retenu pour les primes CEE.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200">
              <thead className="bg-supreme-light/60">
                <tr>
                  <th className="text-left p-3">Repère</th>
                  <th className="text-left p-3">Valeur</th>
                  <th className="text-left p-3">Source</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t"><td className="p-3">Etas minimale pour la prime CEE, moyenne ou haute température</td><td className="p-3 font-semibold text-supreme-primary">≥ 111 %</td><td className="p-3">Fiche CEE BAR-TH-171</td></tr>
                <tr className="border-t"><td className="p-3">Etas minimale pour la prime CEE, basse température</td><td className="p-3 font-semibold text-supreme-primary">≥ 126 %</td><td className="p-3">Fiche CEE BAR-TH-171</td></tr>
                <tr className="border-t"><td className="p-3">COP moyen mesuré en conditions réelles</td><td className="p-3 font-semibold text-supreme-primary">2,9</td><td className="p-3">Étude ADEME sur 100 maisons (2025)</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            Un COP de 2,9 signifie que pour 1 kWh d'électricité consommé, la PAC restitue 2,9 kWh de chaleur.
            Selon l'ADEME, les installations les mieux réglées dépassent 4 : <strong>le réglage et les radiateurs comptent
            autant que l'appareil</strong>.
          </p>

          <h2 id="comparatif">4. Air/eau vs Air/air : que choisir ?</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200">
              <thead className="bg-supreme-light/60">
                <tr>
                  <th className="text-left p-3">Critère</th>
                  <th className="text-left p-3">PAC air/eau</th>
                  <th className="text-left p-3">PAC air/air</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t"><td className="p-3 font-semibold">Prime CEE Coup de pouce chauffage</td><td className="p-3">✅ En remplacement d'une chaudière au charbon, au fioul ou au gaz</td><td className="p-3">❌ Non (autres primes CEE sous conditions)</td></tr>
                <tr className="border-t"><td className="p-3 font-semibold">TVA à 5,5 %</td><td className="p-3">✅ Oui</td><td className="p-3">⚠️ Selon la classe énergétique</td></tr>
                <tr className="border-t"><td className="p-3 font-semibold">Eau chaude sanitaire</td><td className="p-3">✅ Souvent intégrée</td><td className="p-3">❌ Non</td></tr>
                <tr className="border-t"><td className="p-3 font-semibold">Climatisation été</td><td className="p-3">⚠️ Selon modèle</td><td className="p-3">✅ Oui (réversible)</td></tr>
                <tr className="border-t"><td className="p-3 font-semibold">Compatible radiateurs existants</td><td className="p-3">✅ Oui</td><td className="p-3">❌ Non (splits intérieurs)</td></tr>
                <tr className="border-t"><td className="p-3 font-semibold">Coût installation</td><td className="p-3">11 000 – 16 000 €</td><td className="p-3">4 000 – 9 000 €</td></tr>
                <tr className="border-t"><td className="p-3 font-semibold">Idéal pour</td><td className="p-3">Remplacer chaudière fioul/gaz</td><td className="p-3">Remplacer convecteurs électriques</td></tr>
              </tbody>
            </table>
          </div>

          <h2 id="installation">5. Installation : étapes clés</h2>
          <ol>
            <li><strong>Étude gratuite du logement</strong> : dimensionnement selon ses déperditions.</li>
            <li><strong>Devis détaillé</strong> et demande de prime CEE, faite avant la signature.</li>
            <li><strong>Signature</strong> du devis, une fois la prime enregistrée.</li>
            <li><strong>Pose</strong> de l'unité extérieure + module hydraulique (2 à 3 jours).</li>
            <li><strong>Mise en service</strong>, équilibrage, formation utilisateur.</li>
            <li><strong>Prime CEE</strong> déduite du devis ou versée après les travaux, selon l'offre retenue.</li>
          </ol>

          <h2 id="economies">6. Économies : ce que mesure l'ADEME</h2>
          <div className="grid sm:grid-cols-3 gap-4 not-prose my-6">
            {[
              { icon: <TrendingDown className="h-6 w-6 text-supreme-primary" />, t: "÷ 2", s: "Facture de chauffage, en moyenne, avec une PAC bien réglée" },
              { icon: <Zap className="h-6 w-6 text-supreme-primary" />, t: "2,9", s: "COP moyen mesuré sur 100 maisons" },
              { icon: <Euro className="h-6 w-6 text-supreme-primary" />, t: "6 à 8 ans", s: "Retour sur investissement sans aide" },
            ].map((b) => (
              <div key={b.t} className="border border-gray-200 rounded-xl p-5 bg-white">
                <div className="mb-2">{b.icon}</div>
                <div className="text-2xl font-bold text-supreme-dark">{b.t}</div>
                <div className="text-sm text-gray-600 mt-1">{b.s}</div>
              </div>
            ))}
          </div>
          <p className="text-sm">
            Source : ADEME, étude de terrain sur 100 maisons équipées d'une pompe à chaleur air/eau (octobre 2025).
            Les résultats varient selon le logement, les radiateurs et les réglages.
          </p>
          <p>
            Voir aussi : <Link to="/services/pompe-a-chaleur">notre service Pompe à chaleur</Link> ·
            <Link to="/aides-renovation-2026"> Guide complet des aides 2027</Link> ·
            <Link to="/simulateur-aides"> Simulateur d'aides</Link>.
          </p>

          <h2 id="faq">7. Questions fréquentes</h2>
          {faqs.map((f) => (
            <div key={f.q}>
              <h3>{f.q}</h3>
              <p>{f.a}</p>
            </div>
          ))}
        </article>

        <div className="mt-12 grid md:grid-cols-3 gap-4 not-prose">
          {[
            { icon: <Wrench className="h-6 w-6" />, t: "Devis gratuit sous 48h" },
            { icon: <ShieldCheck className="h-6 w-6" />, t: "Garantie décennale" },
            { icon: <CheckCircle2 className="h-6 w-6" />, t: "Étude de vos aides" },
          ].map((b) => (
            <div key={b.t} className="flex items-center gap-3 bg-supreme-light/40 border border-gray-200 rounded-xl p-4">
              <div className="text-supreme-primary">{b.icon}</div>
              <div className="font-semibold">{b.t}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 bg-supreme-light rounded-2xl p-8 text-center">
          <h3 className="text-2xl font-bold mb-2">Prêt à installer votre pompe à chaleur ?</h3>
          <p className="text-gray-700 mb-5">Devis personnalisé sous 48h, 100 % gratuit et sans engagement.</p>
          <Button asChild size="lg" className="bg-supreme-primary hover:bg-supreme-primary/90">
            <Link to="/devis-gratuit">
              Demander mon devis <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>

    <RelatedZones
      serviceSlug="pompe-a-chaleur"
      serviceName="Pompe à chaleur"
      title="Installation de pompe à chaleur près de chez vous"
      subtitle="SupremEnergies installe des PAC dans toute l'Île-de-France et les Hauts-de-France."
      limit={12}
    />
  </div>
);

export default PompeAChaleur2026;
