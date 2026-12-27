import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, Euro, FileText, ShieldCheck, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import Breadcrumb from "@/components/Breadcrumb";
import SeoBreadcrumb from "@/components/SeoBreadcrumb";
import LeadForm from "@/components/LeadForm";
import LeadMagnetForm from "@/components/LeadMagnetForm";
import CTA from "@/components/CTA";

const SITE = "https://supremenergies.com";
const CANONICAL = `${SITE}/aides-renovation-2026`;

/**
 * Page de référence « Aides à la rénovation énergétique ».
 * Règles en vigueur depuis le 11 décembre 2026 (fin de MaPrimeRénov' par geste), lues le
 * 27 décembre 2026 sur ecologie.gouv.fr, france-renov.gouv.fr et service-public.gouv.fr.
 * L'adresse garde « 2026 » pour ne pas casser les liens existants.
 */
const AidesRenovation2026 = () => {
  const title = "Aides Rénovation Énergétique 2027 | Primes CEE & MaPrimeRénov'";
  const description =
    "Aides à la rénovation énergétique 2027 : primes CEE et Coup de pouce chauffage, MaPrimeRénov' rénovation d'ampleur, éco-PTZ jusqu'à 50 000 €, TVA 5,5 %. Barème de ressources et simulateur gratuit.";

  const faqs = [
    {
      q: "MaPrimeRénov' existe-t-elle encore en 2027 ?",
      a: "Oui, mais plus « par geste ». Depuis le 11 décembre 2026, il n'est plus possible de déposer un dossier MaPrimeRénov' pour un équipement installé seul, pompe à chaleur comprise. MaPrimeRénov' finance la rénovation d'ampleur : logement classé E, F ou G, gain d'au moins deux classes énergétiques, prise en charge de 10 à 80 % d'une dépense plafonnée à 30 000 ou 40 000 € HT selon le gain.",
    },
    {
      q: "Quelle aide pour une pompe à chaleur en 2027 ?",
      a: "La prime CEE « Coup de pouce chauffage », quand la pompe à chaleur air/eau ou géothermique remplace une chaudière au charbon, au fioul ou au gaz. Son montant est fixé par le fournisseur d'énergie selon vos revenus, votre logement et l'appareil. Le modèle doit figurer sur la liste des pompes à chaleur agréées par l'État. S'y ajoutent l'éco-PTZ et la TVA à 5,5 %.",
    },
    {
      q: "Peut-on cumuler les aides ?",
      a: "Une prime CEE se cumule avec l'éco-PTZ et la TVA à 5,5 %. En revanche, une pompe à chaleur qui a fait l'objet d'une demande d'aide auprès de l'Anah ne peut pas recevoir la prime CEE bonifiée, sauf si l'Anah a refusé le dossier ou si la demande a été retirée.",
    },
    {
      q: "Quel est le barème de ressources par catégorie ?",
      a: "Les ménages sont classés en 4 catégories : Bleu (très modestes), Jaune (modestes), Violet (intermédiaires), Rose (supérieurs). En Île-de-France, une personne seule est en catégorie Bleu jusqu'à 24 031 € de revenu fiscal de référence, Jaune jusqu'à 29 253 €, Violet jusqu'à 40 851 €. Les plafonds sont plus bas hors Île-de-France. Ce sont ceux en vigueur depuis le 1er janvier 2026 : ceux de 2027 n'étaient pas publiés au 27 décembre 2026.",
    },
    {
      q: "L'éco-PTZ, c'est combien et pour qui ?",
      a: "L'éco-prêt à taux zéro finance des travaux de rénovation énergétique sans intérêts et sans condition de ressources : 15 000 € pour une action seule (7 000 € pour les fenêtres), 25 000 € pour deux travaux, 30 000 € pour trois ou plus, et jusqu'à 50 000 € pour une rénovation globale.",
    },
    {
      q: "Quels travaux bénéficient de la TVA à 5,5 % ?",
      a: "Les travaux d'amélioration énergétique réalisés par une entreprise dans un logement achevé depuis plus de 2 ans : isolation, pompe à chaleur, ventilation. Les chaudières au gaz ou au fioul en sont exclues. Les pompes à chaleur air/air y ont droit si elles sont au moins A++ en mono-split ou A+ en multi-split, jusqu'à 12 kW.",
    },
    {
      q: "Comment faire sa demande sans se tromper ?",
      a: "Pour une prime CEE : faites établir un devis, puis faites votre demande de prime avant de le signer, sinon elle est perdue. Pour une rénovation d'ampleur : prenez rendez-vous avec France Rénov', choisissez votre Accompagnateur Rénov' et attendez l'accord de l'Anah avant de commencer les travaux. SupremEnergies s'occupe du dossier de prime CEE avec vous.",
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

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "Obtenir la prime CEE pour une pompe à chaleur en 4 étapes",
    description:
      "Les étapes à suivre depuis le 11 décembre 2026 pour financer une pompe à chaleur avec la prime CEE Coup de pouce chauffage.",
    step: [
      { "@type": "HowToStep", name: "Demander un devis", text: "Faites établir un devis par une entreprise qualifiée, avec un modèle de pompe à chaleur figurant sur la liste agréée par l'État." },
      { "@type": "HowToStep", name: "Demander la prime CEE", text: "Faites votre demande de prime avant de signer le devis : après, elle est perdue." },
      { "@type": "HowToStep", name: "Signer et réaliser les travaux", text: "Signez le devis une fois la prime enregistrée, puis faites réaliser les travaux." },
      { "@type": "HowToStep", name: "Transmettre la facture", text: "Envoyez la facture et l'attestation sur l'honneur pour le versement ou la déduction de la prime." },
    ],
  };

  return (
    <div>
      <SeoBreadcrumb
        items={[
          { name: "Accueil", url: "/" },
          { name: "Aides rénovation 2027", url: CANONICAL },
        ]}
      />
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={CANONICAL} />
        <link rel="alternate" hrefLang="fr-FR" href={CANONICAL} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={CANONICAL} />
        <meta property="og:type" content="article" />
        <meta property="og:locale" content="fr_FR" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(howToSchema)}</script>
      </Helmet>

      {/* Hero */}
      <section className="bg-gradient-to-br from-supreme-primary to-supreme-primary/80 text-white py-14 md:py-20">
        <div className="container-custom">
          <Breadcrumb items={[{ label: "Aides rénovation 2027" }]} />
          <div className="grid lg:grid-cols-5 gap-10 items-start mt-4">
            <div className="lg:col-span-3">
              <h1 className="text-3xl md:text-5xl font-bold mb-4">
                Aides rénovation énergétique 2027 : le guide complet
              </h1>
              <p className="text-lg md:text-xl text-white/95 mb-6">
                Primes CEE, MaPrimeRénov' rénovation d'ampleur, éco-PTZ, TVA à 5,5 % :
                <strong> ce qui est aidé depuis le 11 décembre 2026</strong>, pour qui, et comment
                faire votre demande.
              </p>
              <ul className="grid sm:grid-cols-2 gap-3 mb-8">
                <li className="flex items-start gap-2 text-white">
                  <CheckCircle2 className="flex-shrink-0 mt-0.5" size={20} />
                  <span>Prime CEE <strong>Coup de pouce chauffage</strong> pour la pompe à chaleur</span>
                </li>
                <li className="flex items-start gap-2 text-white">
                  <CheckCircle2 className="flex-shrink-0 mt-0.5" size={20} />
                  <span>Rénovation d'ampleur : jusqu'à <strong>80 % de 40 000 € HT</strong></span>
                </li>
                <li className="flex items-start gap-2 text-white">
                  <CheckCircle2 className="flex-shrink-0 mt-0.5" size={20} />
                  <span>Éco-PTZ jusqu'à <strong>50 000 € sans intérêts</strong></span>
                </li>
                <li className="flex items-start gap-2 text-white">
                  <CheckCircle2 className="flex-shrink-0 mt-0.5" size={20} />
                  <span><strong>TVA à 5,5 %</strong> sur les travaux</span>
                </li>
              </ul>
              <div className="flex flex-wrap gap-3">
                <Button asChild className="bg-supreme-accent hover:bg-supreme-accent/90 text-supreme-dark px-6 py-6 text-lg">
                  <Link to="/simulateur-aides" className="flex items-center gap-2">
                    Voir mes aides possibles <ArrowRight size={18} />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="lg:col-span-2">
              <LeadForm
                source="pillar-aides-2026"
                title="Faites étudier vos aides"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Vue d'ensemble */}
      <section className="py-14 bg-white">
        <div className="container-custom max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">Les aides à connaître en 2027</h2>
          <div className="grid md:grid-cols-2 gap-5">
            {[
              {
                icon: ShieldCheck,
                title: "Primes CEE et Coup de pouce chauffage",
                text: "Financées par les fournisseurs d'énergie. Depuis le 11 décembre 2026, c'est l'aide principale pour une pompe à chaleur air/eau ou géothermique qui remplace une chaudière au charbon, au fioul ou au gaz. Le modèle doit être agréé par l'État.",
              },
              {
                icon: Euro,
                title: "MaPrimeRénov' rénovation d'ampleur",
                text: "Pour les logements classés E, F ou G qui gagnent au moins deux classes. Prise en charge de 80 % (Bleu), 60 % (Jaune), 45 % (Violet) ou 10 % (Rose) d'une dépense plafonnée à 30 000 ou 40 000 € HT. Accompagnateur Rénov' obligatoire.",
              },
              {
                icon: Euro,
                title: "Offre intégrée PAC",
                text: "Réservée aux propriétaires d'une maison aux revenus modestes ou très modestes qui remplacent un chauffage au gaz ou au fioul par une pompe à chaleur. Le reste à charge est mensualisé sur 3 à 5 ans.",
              },
              {
                icon: FileText,
                title: "Éco-PTZ",
                text: "Prêt sans intérêts, sans condition de ressources, pour financer le reste à charge : 15 000 € pour une action seule, jusqu'à 50 000 € pour une rénovation globale.",
              },
              {
                icon: Calculator,
                title: "TVA réduite à 5,5 %",
                text: "Pour les travaux d'amélioration énergétique réalisés par une entreprise dans un logement achevé depuis plus de 2 ans. Elle s'applique directement sur la facture.",
              },
              {
                icon: ShieldCheck,
                title: "Aides locales (région, département, ville)",
                text: "Certaines collectivités ajoutent leur propre aide. France Rénov' recense celles qui existent à votre adresse.",
              },
            ].map(({ icon: Icon, title: t, text }) => (
              <div key={t} className="p-6 bg-supreme-light rounded-xl border border-gray-100">
                <Icon className="text-supreme-primary mb-3" size={28} />
                <h3 className="font-bold text-lg mb-2 text-gray-900">{t}</h3>
                <p className="text-gray-700 text-sm leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Barème de ressources */}
      <section className="py-14 bg-gray-50">
        <div className="container-custom max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">
            Barème de ressources : à quelle catégorie appartenez-vous ?
          </h2>
          <p className="text-gray-700 mb-6">
            Votre catégorie dépend de votre <strong>revenu fiscal de référence</strong>{" "}
            et de la composition de votre foyer. Elle joue sur vos primes CEE et sur le taux de
            MaPrimeRénov' rénovation d'ampleur. Voici les plafonds en vigueur depuis le 1er janvier 2026
            pour l'Île-de-France ; ceux de 2027 n'étaient pas publiés au 27 décembre 2026 :
          </p>
          <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
            <table className="w-full text-sm">
              <thead className="bg-supreme-primary text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Personnes au foyer</th>
                  <th className="px-4 py-3 text-left">Bleu (très modeste)</th>
                  <th className="px-4 py-3 text-left">Jaune (modeste)</th>
                  <th className="px-4 py-3 text-left">Violet (intermédiaire)</th>
                  <th className="px-4 py-3 text-left">Rose (supérieur)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {[
                  ["1", "24 031 €", "29 253 €", "40 851 €", "> 40 851 €"],
                  ["2", "35 270 €", "42 933 €", "60 051 €", "> 60 051 €"],
                  ["3", "42 357 €", "51 564 €", "71 846 €", "> 71 846 €"],
                  ["4", "49 455 €", "60 208 €", "84 562 €", "> 84 562 €"],
                  ["5", "56 580 €", "68 877 €", "96 817 €", "> 96 817 €"],
                ].map(([n, b, j, v, r]) => (
                  <tr key={n}>
                    <td className="px-4 py-3 font-semibold">{n}</td>
                    <td className="px-4 py-3">{b}</td>
                    <td className="px-4 py-3">{j}</td>
                    <td className="px-4 py-3">{v}</td>
                    <td className="px-4 py-3">{r}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Source : barème France Rénov', consulté le 27 décembre 2026. Plafonds différents hors
            Île-de-France.
          </p>
        </div>
      </section>

      {/* Aides par type de travaux */}
      <section className="py-14 bg-white">
        <div className="container-custom max-w-5xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-6">
            Quelle aide pour chaque type de travaux ?
          </h2>
          <div className="space-y-4">
            {[
              {
                title: "Pompe à chaleur air/eau",
                aid: "Prime CEE « Coup de pouce chauffage » en remplacement d'une chaudière au charbon, au fioul ou au gaz ; montant selon le fournisseur d'énergie",
                link: "/services/pompe-a-chaleur",
              },
              {
                title: "Isolation des combles perdus",
                aid: "Primes CEE sous conditions, ou MaPrimeRénov' dans une rénovation d'ampleur",
                link: "/services/isolation-thermique",
              },
              {
                title: "Isolation des murs par l'extérieur (ITE)",
                aid: "Primes CEE sous conditions, ou MaPrimeRénov' dans une rénovation d'ampleur",
                link: "/services/isolation-thermique",
              },
              {
                title: "Panneaux solaires photovoltaïques (autoconsommation)",
                aid: "Hors MaPrimeRénov' et primes CEE ; aides propres au solaire à vérifier au moment du devis",
                link: "/services/panneaux-solaires",
              },
              {
                title: "Rénovation globale (rénovation d'ampleur)",
                aid: "MaPrimeRénov' : jusqu'à 80 % de 40 000 € HT, selon vos revenus et le gain de classes",
                link: "/services/renovation-globale",
              },
            ].map((row) => (
              <Link
                key={row.title}
                to={row.link}
                className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-5 border border-gray-200 rounded-lg hover:border-supreme-primary hover:bg-supreme-light transition-colors"
              >
                <div>
                  <h3 className="font-bold text-gray-900">{row.title}</h3>
                  <p className="text-gray-700 text-sm mt-1">{row.aid}</p>
                </div>
                <ArrowRight className="text-supreme-primary flex-shrink-0" size={20} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Lead magnet PDF */}
      <section className="py-14 bg-white">
        <div className="container-custom max-w-3xl">
          <LeadMagnetForm source="pillar_aides2026_end" />
        </div>
      </section>

      {/* FAQ */}
      <section className="py-14 bg-gray-50">
        <div className="container-custom max-w-3xl">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center">
            FAQ — Aides rénovation 2027
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((f, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left font-semibold">{f.q}</AccordionTrigger>
                <AccordionContent className="text-gray-700">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <CTA
        title="Voyez vos aides possibles en 2 minutes"
        subtitle="Simulateur gratuit, d'après les règles en vigueur depuis le 11 décembre 2026. Sans engagement."
      />
    </div>
  );
};

export default AidesRenovation2026;
