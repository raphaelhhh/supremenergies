import { Helmet } from "react-helmet-async";
import Hero from "@/components/Hero";
import CTA from "@/components/CTA";
import Breadcrumb from "@/components/Breadcrumb";
import RelatedArticles from "@/components/RelatedArticles";
import SeoBreadcrumb from "@/components/SeoBreadcrumb";
import RelatedServices from "@/components/RelatedServices";
import RelatedZones from "@/components/RelatedZones";
import { Building, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import renovationGlobaleHero from "@/assets/renovation-globale-maison.jpg";

const faqItems = [
  { question: "Qu'est-ce que la rénovation globale ?", answer: "La rénovation globale consiste à traiter simultanément tous les postes de déperdition énergétique d'un logement : isolation (combles, murs, fenêtres), chauffage, ventilation. Cette approche intégrée garantit une performance optimale et des économies maximales." },
  { question: "Quelles aides pour une rénovation globale en 2027 ?", answer: "MaPrimeRénov' rénovation d'ampleur prend en charge 80 % (Bleu), 60 % (Jaune), 45 % (Violet) ou 10 % (Rose) d'une dépense plafonnée à 30 000 € HT pour deux classes gagnées et 40 000 € HT pour trois classes ou plus. Le logement doit être classé E, F ou G avant travaux. S'y ajoutent l'éco-PTZ jusqu'à 50 000 € et la TVA à 5,5 %." },
  { question: "Combien de temps durent les travaux ?", answer: "Une rénovation globale dure généralement 4 à 12 semaines selon l'ampleur des travaux. Nous coordonnons tous les corps de métier pour minimiser les nuisances et respecter les délais." },
  { question: "Mon logement est-il éligible ?", answer: "MaPrimeRénov' rénovation d'ampleur s'adresse aux logements d'au moins 15 ans classés E, F ou G avant travaux. Contactez-nous pour une étude gratuite." }
];

const RenovationGlobale = () => {
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": "Rénovation Énergétique Globale",
    "provider": {
      "@type": "LocalBusiness",
      "name": "SupremEnergies",
      "telephone": "01 86 04 68 89",
      "address": { "@type": "PostalAddress", "streetAddress": "55 rue Cartier Bresson", "addressLocality": "Pantin", "postalCode": "93500", "addressCountry": "FR" }
    },
    "areaServed": "Île-de-France",
    "description": "Rénovation énergétique globale : isolation + chauffage + ventilation en un seul chantier. Aides bonifiées.",
    "serviceType": "Rénovation énergétique globale"
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": { "@type": "Answer", "text": item.answer }
    }))
  };

  return (
    <div>
      <SeoBreadcrumb items={[
        { name: "Accueil", url: "/" },
        { name: "Services", url: "/services" },
        { name: "Rénovation globale", url: "/services/renovation-globale" },
      ]} />
      <Helmet>
        <title>Rénovation Globale en Île-de-France | SupremEnergies</title>
        <meta name="description" content="Rénovation énergétique globale en Île-de-France. Isolation + chauffage + ventilation en un seul chantier. MaPrimeRénov' rénovation d'ampleur sous conditions. Devis gratuit." />
        <link rel="canonical" href="https://supremenergies.com/services/renovation-globale" />
        <meta property="og:title" content="Rénovation Globale en Île-de-France | SupremEnergies" />
        <meta property="og:description" content="Rénovation globale : isolation + chauffage + ventilation en un seul chantier. Devis gratuit." />
        <meta property="og:url" content="https://supremenergies.com/services/renovation-globale" />
        <meta property="og:type" content="website" />
        <script type="application/ld+json">{JSON.stringify(serviceSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>

      <Hero
        title="Rénovation Énergétique Globale"
        subtitle="Traitez tous les postes de déperdition en un seul chantier pour réduire durablement vos factures."
        buttonText="Demander un diagnostic gratuit"
        buttonLink="/contact"
        imageSrc={renovationGlobaleHero}
        imageAlt="Maison rénovée énergétiquement avec isolation extérieure et panneaux solaires"
      />

      <Breadcrumb items={[{ label: "Services", href: "/services" }, { label: "Rénovation Globale" }]} />

      <section className="section-padding">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-12 items-start">
            <div>
              <h2 className="text-3xl font-bold mb-6 text-supreme-primary">Pourquoi une rénovation globale ?</h2>
              <p className="text-lg mb-4 text-gray-700">
                Plutôt que des travaux ponctuels et dispersés, la rénovation globale propose une approche intégrée où isolation, chauffage et ventilation sont traités simultanément pour des résultats optimaux.
              </p>
              <p className="text-lg mb-6 text-gray-700">
                C'est la solution recommandée par l'État pour les logements énergivores (DPE E, F ou G), avec des aides financières bonifiées pouvant couvrir jusqu'à 90% du coût des travaux.
              </p>

              <h3 className="text-xl font-semibold mb-4">Les avantages de la rénovation globale</h3>
              <ul className="space-y-3 mb-8">
                {[
                  { title: "Performance maximale", desc: "Les travaux se complètent et s'optimisent mutuellement." },
                  { title: "Aides bonifiées", desc: "MaPrimeRénov' rénovation d'ampleur : jusqu'à 80 % de 40 000 € HT, selon vos revenus et le gain énergétique." },
                  { title: "Un seul chantier coordonné", desc: "Moins de dérangement, des délais optimisés, un seul interlocuteur." },
                  { title: "Valorisation immobilière", desc: "Gain de 2 à 4 classes DPE. Indispensable avec l'interdiction de louer les passoires thermiques." },
                  { title: "Confort toute l'année", desc: "Plus de courants d'air, plus de murs froids, une température homogène été comme hiver." }
                ].map((item, i) => (
                  <li key={i} className="flex items-start">
                    <CheckCircle2 className="h-6 w-6 text-supreme-primary mr-2 flex-shrink-0 mt-0.5" />
                    <div>
                      <span className="font-medium">{item.title}</span>
                      <p className="text-gray-600">{item.desc}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-4">Notre accompagnement</h3>
              <div className="space-y-4 mb-8">
                {[
                  { step: "01", title: "Audit énergétique", desc: "Diagnostic complet de votre logement pour identifier les travaux prioritaires et calculer les gains." },
                  { step: "02", title: "Plan de travaux", desc: "Proposition d'un programme de travaux optimisé avec estimation des économies et des aides." },
                  { step: "03", title: "Montage des dossiers d'aides", desc: "Nous gérons toutes les démarches administratives pour maximiser vos aides financières." },
                  { step: "04", title: "Réalisation des travaux", desc: "Coordination de tous les corps de métier pour un chantier fluide et dans les délais." },
                  { step: "05", title: "Suivi post-travaux", desc: "Vérification des performances, réglage des équipements et accompagnement sur la durée." }
                ].map((item, i) => (
                  <div key={i} className="bg-gray-50 p-4 rounded-lg border border-gray-100 flex gap-4">
                    <span className="text-2xl font-bold text-supreme-primary/30">{item.step}</span>
                    <div>
                      <h4 className="font-semibold">{item.title}</h4>
                      <p className="text-gray-600 text-sm">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <h3 className="text-xl font-semibold mb-4">Aides financières cumulables</h3>
              <ul className="space-y-2 mb-8">
                {[
                  "MaPrimeRénov' rénovation d'ampleur : 10 à 80 % d'une dépense plafonnée à 30 000 ou 40 000 € HT",
                  "Accompagnement obligatoire par Mon Accompagnateur Rénov'",
                  "Éco-PTZ : jusqu'à 50 000 € à taux zéro",
                  "TVA à 5,5% sur tous les travaux",
                  "Aides locales (région, département, commune)"
                ].map((aide, i) => (
                  <li key={i} className="flex items-start">
                    <CheckCircle2 className="h-5 w-5 text-supreme-secondary mr-2 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{aide}</span>
                  </li>
                ))}
              </ul>

              <Button asChild className="bg-supreme-primary hover:bg-supreme-primary/90 w-full">
                <Link to="/contact" className="flex items-center justify-center gap-2">
                  Demander un diagnostic gratuit <ArrowRight size={18} />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="section-padding bg-gray-50">
        <div className="container-custom">
          <h2 className="text-3xl font-bold mb-8 text-supreme-primary text-center">Questions fréquentes sur la rénovation globale</h2>
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {faqItems.map((item, i) => (
              <div key={i} className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold mb-3 text-supreme-primary">{item.question}</h3>
                <p className="text-gray-600">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RelatedArticles
        keywords={["rénovation", "MaPrimeRénov", "DPE", "passoire thermique", "audit"]}
        title="Pour aller plus loin sur la rénovation globale"
      />

      <RelatedServices excludeSlug="renovation-globale" title="Découvrez aussi" />

      <RelatedZones serviceSlug="renovation-globale" serviceName="Rénovation globale" />

      <CTA title="Prêt à rénover votre logement ?" subtitle="Contactez-nous pour un audit énergétique gratuit et découvrez les aides auxquelles vous avez droit." />
    </div>
  );
};

export default RenovationGlobale;
