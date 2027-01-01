import { Helmet } from "react-helmet-async";
import { useGoogleRating, formatRating } from "@/hooks/useGoogleRating";
import Hero from "@/components/Hero";
import SectionHeader from "@/components/SectionHeader";
import ServiceCard from "@/components/ServiceCard";
import FeatureBox from "@/components/FeatureBox";
import CTA from "@/components/CTA";
import InternalLinksHub from "@/components/InternalLinksHub";
import LeadMagnetForm from "@/components/LeadMagnetForm";
import { Home, ThermometerSun, Droplets, Building, Clock, Award, Users, Shield, Star, FileText, MapPin, Phone, ArrowRight, Briefcase } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import heroImage from "@/assets/energy-label.png";
import photoProfessionnels from "./serrer-main-collegues-sourire-pour-reunion-dans-accord-bureau-vous-remercier-pour-affaires-collaboration-hommes-serrer-main-pour-travail-equipe-dans-projet-heureux-fusion-entreprise-pour-conception_590464-403903.avif";
import photoCartePac from "./gettyimages-2214842911-612x612.jpg";
import photoCarteEauChaude from "./chauffe-eau-electrique-blanc-mince-moderne-mur-beton_241146-2250.avif";
import photoCarteIsolation from "./gettyimages-2210519115-612x612.jpg";
import atlanticLogo from "@/assets/brands/atlantic.svg";
import chappeeLogo from "@/assets/brands/chappee.svg";
import airwellLogo from "@/assets/brands/airwell.svg";
import domusaLogo from "@/assets/brands/domusa.png";
import knaufLogo from "@/assets/brands/knauf.svg";
import rockwoolLogo from "@/assets/brands/rockwool.svg";
import ursaLogo from "@/assets/brands/ursa.svg";
import { heatPumpCoverage } from "@/data/pompe-a-chaleur";
import { heatPumpQuotePath } from "@/lib/heat-pump-journey";

const homeTitle = "Pompe à chaleur et rénovation énergétique | SupremEnergies";
const homeDescription = "Pompe à chaleur installée partout en France par nos équipes, isolation et solaire en Île-de-France. Étude des aides sous conditions. Devis gratuit.";

const faqItems = [
  {
    question: "Quelle pompe à chaleur choisir ?",
    answer: "Le choix dépend de l'isolation, de votre chauffage actuel et des besoins de votre maison. Une pompe à chaleur air/eau peut alimenter des radiateurs ou un plancher chauffant ; une PAC air/air chauffe et peut rafraîchir les pièces. Nos équipes étudient le logement pour proposer un équipement et une puissance adaptés."
  },
  {
    question: "Quelles aides pour la rénovation énergétique en 2027 ?",
    answer: "MaPrimeRénov', les primes CEE, l'éco-prêt à taux zéro et la TVA réduite peuvent contribuer au financement de travaux éligibles. Les aides à la rénovation énergétique en 2027 dépendent notamment de vos revenus, du logement, des travaux et des conditions en vigueur. Vérifiez votre éligibilité avant de vous engager : les aides ne sont ni automatiques ni garanties."
  },
  {
    question: "Intervenez-vous en Île-de-France ?",
    answer: "Oui, l'Île-de-France reste notre zone principale pour la rénovation énergétique. Pour les pompes à chaleur, nos propres équipes réalisent les installations partout en France. Indiquez votre commune dans votre demande pour organiser l'étude de votre projet."
  },
  {
    question: "Combien coûte l'isolation des combles ?",
    answer: "Le prix dépend de la surface, de l'accès aux combles, de la technique et des matériaux. Un devis détaillé permet de connaître le budget des travaux. Les aides éventuelles et le reste à charge doivent être étudiés séparément selon votre situation."
  }
];

const brandGroups = [
  {
    label: "Pompes à chaleur et climatisation",
    brands: [
      { name: "Atlantic", logo: atlanticLogo, width: 210, height: 40, className: "h-7" },
      { name: "Chappée", logo: chappeeLogo, width: 167, height: 38, className: "h-7" },
      { name: "Airwell", logo: airwellLogo, width: 157, height: 38, className: "h-7" },
      { name: "Domusa Teknik", logo: domusaLogo, width: 229, height: 68, className: "h-9" },
    ],
  },
  {
    label: "Isolation",
    brands: [
      { name: "Knauf", logo: knaufLogo, width: 189, height: 121, className: "h-12" },
      { name: "Rockwool", logo: rockwoolLogo, width: 837, height: 153, className: "h-6" },
      { name: "URSA", logo: ursaLogo, width: 40, height: 28, className: "h-14" },
    ],
  },
];

const Index = () => {
  const { rating, totalReviews } = useGoogleRating();
  const services = [
    {
      title: "Pompe à chaleur",
      description: "Pompe à chaleur air/eau pour remplacer votre chaudière, ou air/air pour chauffer et rafraîchir. Installation partout en France par nos équipes, après étude du logement.",
      icon: <Home size={32} />,
      link: "/services/pompe-a-chaleur",
      imageUrl: photoCartePac
    },
    {
      title: "Eau chaude sanitaire",
      description: "Chauffe-eau thermodynamiques et systèmes solaires combinés pour produire votre eau chaude.",
      icon: <Droplets size={32} />,
      link: "/services#eau-chaude",
      imageUrl: photoCarteEauChaude
    },
    {
      title: "Isolation thermique",
      description: "Isolation des combles, des murs et des planchers, et remplacement des fenêtres, en Île-de-France.",
      icon: <ThermometerSun size={32} />,
      link: "/services/isolation-thermique",
      imageUrl: photoCarteIsolation
    }
  ];

  const features = [
    {
      title: "Un devis détaillé",
      description: "Équipement, travaux prévus et budget : tout figure sur votre devis, gratuit et sans engagement.",
      icon: <FileText size={36} />
    },
    {
      title: "Une installation adaptée",
      description: "Nous étudions votre logement et votre chauffage actuel avant de vous proposer une solution.",
      icon: <Shield size={36} />
    },
    {
      title: "Un seul interlocuteur",
      description: "Un interlocuteur unique suit votre projet, du devis à la mise en service.",
      icon: <Users size={36} />
    },
    {
      title: "Vos dossiers d'aides",
      description: "Nous montons avec vous les dossiers MaPrimeRénov' et CEE. Les aides dépendent de votre situation et ne sont jamais garanties d'avance.",
      icon: <Award size={36} />
    }
  ];

  const processSteps = [
    { title: "Vous nous décrivez votre projet", description: "Votre commune, votre logement et votre chauffage actuel : nous partons de votre situation.", step: "01" },
    { title: "Nous étudions votre logement", description: "Isolation, besoins de chauffage et configuration, pour choisir une solution adaptée.", step: "02" },
    { title: "Vous recevez un devis détaillé", description: "Équipement, travaux prévus et budget, avec le point sur les aides possibles.", step: "03" },
    { title: "Nos équipes réalisent les travaux", description: "Installation, mise en service et explication du fonctionnement.", step: "04" }
  ];

  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": "https://supremenergies.com/#localbusiness",
    "name": "SupremEnergies",
    "alternateName": "Suprem Energies",
    "description": homeDescription,
    "url": "https://supremenergies.com",
    "telephone": "+33186046889",
    "email": "contact@supremenergies.com",
    "image": "https://supremenergies.com/og-image.jpg",
    "logo": "https://supremenergies.com/favicon.png",
    "priceRange": "€€",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "55 rue Cartier Bresson",
      "addressLocality": "Pantin",
      "postalCode": "93500",
      "addressRegion": "Île-de-France",
      "addressCountry": "FR"
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": 48.9020924,
      "longitude": 2.4012571
    },
    "areaServed": [
      { "@type": "AdministrativeArea", "name": "Île-de-France" },
      { "@type": "City", "name": "Paris" },
      { "@type": "City", "name": "Pantin" },
      { "@type": "AdministrativeArea", "name": "Seine-Saint-Denis" },
      { "@type": "AdministrativeArea", "name": "Hauts-de-Seine" },
      { "@type": "AdministrativeArea", "name": "Val-de-Marne" },
      {
        "@type": "GeoCircle",
        "geoMidpoint": { "@type": "GeoCoordinates", "latitude": 48.8566, "longitude": 2.3522 },
        "geoRadius": "100000"
      }
    ],
    "openingHoursSpecification": {
      "@type": "OpeningHoursSpecification",
      "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      "opens": "09:00",
      "closes": "19:00"
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Services de rénovation énergétique",
      "itemListElement": [
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Installation de pompe à chaleur", "url": "https://supremenergies.com/services/pompe-a-chaleur", "areaServed": heatPumpCoverage.areaServed } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Isolation thermique" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Panneaux solaires" } },
        { "@type": "Offer", "itemOffered": { "@type": "Service", "name": "Rénovation globale" } }
      ]
    },
    "sameAs": [
      "https://www.google.com/maps/place/?q=place_id:ChIJ9z-FH6XlRkARdJA1ALkFU38"
    ]
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqItems.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer
      }
    }))
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": "https://supremenergies.com/#website",
    "url": "https://supremenergies.com/",
    "name": "SupremEnergies",
    "inLanguage": "fr-FR",
    "publisher": { "@id": "https://supremenergies.com/#localbusiness" },
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://supremenergies.com/blog?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <div>
      <Helmet>
        <title>{homeTitle}</title>
        <meta name="description" content={homeDescription} />
        <link rel="canonical" href="https://supremenergies.com/" />
        <meta property="og:title" content={homeTitle} />
        <meta property="og:description" content={homeDescription} />
        <meta property="og:url" content="https://supremenergies.com/" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://supremenergies.com/og-image.jpg" />
        <meta property="og:locale" content="fr_FR" />
        <meta property="og:site_name" content="SupremEnergies" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={homeTitle} />
        <meta name="twitter:description" content={homeDescription} />
        <meta name="twitter:image" content="https://supremenergies.com/og-image.jpg" />
        <meta name="twitter:site" content="@supremenergies" />
        <script type="application/ld+json">{JSON.stringify(organizationSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(websiteSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
      </Helmet>


      <Hero 
        title="Votre projet de pompe à chaleur commence ici"
        subtitle="Un chauffage adapté à votre logement, installé par nos équipes partout en France. Décrivez votre projet : nous étudions votre installation et les aides possibles, sous conditions."
        features={["Devis gratuit et sans engagement", "Installation par nos équipes", "Étude des aides selon votre situation"]}
        reassurance="Devis gratuit · Sans engagement"
        buttonText="Demander mon devis pompe à chaleur"
        buttonLink={heatPumpQuotePath("accueil")}
        secondaryButtonText="Estimer mes aides"
        secondaryButtonLink="/simulateur-aides?project=pompe-a-chaleur"
        imageSrc={heroImage}
        imageAlt="Étiquette énergie d'un logement, de A à G"
      />

      {/* Trust strip */}
      <section className="border-y border-border bg-card">
        <div className="container-custom py-6 grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-5 md:gap-6 text-center">
          <a href="https://www.google.com/maps/place/?q=place_id:ChIJ9z-FH6XlRkARdJA1ALkFU38" target="_blank" rel="noopener noreferrer" className="group">
            <p className="font-display text-lg sm:text-2xl text-foreground">{totalReviews} avis Google</p>
            <p className="text-sm text-muted-foreground group-hover:underline">Lire les avis clients</p>
          </a>
          <div>
            <p className="font-display text-lg sm:text-2xl text-foreground">Devis gratuit</p>
            <p className="text-sm text-muted-foreground">Sans engagement</p>
          </div>
          <div>
            <p className="font-display text-lg sm:text-2xl text-foreground">1 interlocuteur</p>
            <p className="text-sm text-muted-foreground">Du devis à la mise en service</p>
          </div>
          <div>
            <p className="font-display text-lg sm:text-2xl text-foreground">Partout en France</p>
            <p className="text-sm text-muted-foreground">Pour l'installation de pompe à chaleur</p>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="section-padding">
        <div className="container-custom">
          <SectionHeader 
            title="Nos travaux de rénovation énergétique" 
            subtitle="Pompe à chaleur, eau chaude sanitaire et isolation : chaque projet commence par l'étude de votre logement."
            highlightedWord="rénovation"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <ServiceCard
                key={index}
                title={service.title}
                description={service.description}
                icon={service.icon}
                link={service.link}
                imageUrl={service.imageUrl}
              />
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button asChild className="h-auto min-h-11 whitespace-normal bg-supreme-accent text-supreme-dark hover:bg-supreme-accent/90">
              <Link to={heatPumpQuotePath("accueil_services")}>Demander un devis pompe à chaleur <ArrowRight size={16} /></Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/services">Voir toutes nos solutions</Link>
            </Button>
          </div>

          <div className="mx-auto mt-12 max-w-3xl rounded-lg border border-border bg-card p-6 text-center">
            <h3 className="text-lg font-semibold text-foreground">Les marques que nous installons</h3>
            <div className="mt-6 space-y-8">
              {brandGroups.map((group) => (
                <div key={group.label}>
                  <p className="text-sm text-muted-foreground">{group.label}</p>
                  <ul className="mt-4 flex flex-wrap items-center justify-center gap-x-10 gap-y-5">
                    {group.brands.map((brand) => (
                      <li key={brand.name}>
                        <img
                          src={brand.logo}
                          alt={brand.name}
                          width={brand.width}
                          height={brand.height}
                          loading="lazy"
                          decoding="async"
                          className={`w-auto ${brand.className}`}
                        />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted-foreground">Le matériel proposé dépend de l'étude de votre logement et figure sur votre devis.</p>
          </div>
        </div>
      </section>

      <section className="section-padding bg-supreme-light" aria-labelledby="home-aides-title">
        <div className="container-custom max-w-4xl">
          <h2 id="home-aides-title" className="mb-5 text-2xl font-bold md:text-3xl">Quelles aides pour votre rénovation énergétique en 2027 ?</h2>
          <p className="mb-4 leading-relaxed text-muted-foreground">Vous préparez l’installation d’une pompe à chaleur ou une isolation ? MaPrimeRénov’, les primes CEE, l’éco-prêt à taux zéro et la TVA réduite peuvent être étudiés selon votre logement, vos revenus et les travaux envisagés.</p>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground">Le montant dépend des conditions en vigueur et de l’examen de votre dossier. Une estimation n’est pas une attribution d’aide : vérifiez les critères avant de signer ou de commencer les travaux.</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild><Link to="/aides-renovation-2026">Comprendre les aides rénovation 2027</Link></Button>
            <Button asChild variant="outline"><Link to="/simulateur-aides">Estimer mes aides</Link></Button>
          </div>
        </div>
      </section>

      {/* Lead magnet PDF */}
      <section className="py-12 bg-gradient-to-b from-supreme-light/30 to-white">
        <div className="container-custom max-w-2xl">
          <LeadMagnetForm source="home_lead_magnet" />
        </div>
      </section>



      {/* Features Section */}
      <section className="section-padding bg-gray-50">
        <div className="container-custom">
          <SectionHeader 
            title="Ce qui est compris dans votre projet" 
            subtitle="Pour une pompe à chaleur comme pour une isolation, voici ce que nous faisons sur chaque chantier."
            highlightedWord="votre projet"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {features.map((feature, index) => (
              <FeatureBox
                key={index}
                title={feature.title}
                description={feature.description}
                icon={feature.icon}
              />
            ))}
          </div>
        </div>
      </section>

      {/* About Us Preview Section */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                <span className="text-supreme-primary">SupremEnergies</span>, entreprise de rénovation énergétique à Pantin
              </h2>
              <p className="text-lg mb-6 text-gray-700">
                Nous installons des pompes à chaleur partout en France et réalisons des travaux d'isolation et de solaire en Île-de-France, pour les particuliers comme pour les professionnels.
              </p>
              <p className="text-lg mb-6 text-gray-700">
                Chaque projet commence par l'étude de votre logement : isolation, chauffage actuel et besoins. Vous recevez ensuite un devis détaillé, et nous faisons le point sur les aides possibles avant que vous ne vous engagiez.
              </p>

              <ul className="mb-8 space-y-3 text-gray-700">
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-supreme-primary" aria-hidden="true" />
                  <span>55 rue Cartier-Bresson, 93500 Pantin</span>
                </li>
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-supreme-primary" aria-hidden="true" />
                  <a href="tel:0186046889" className="font-medium text-supreme-primary underline underline-offset-4">01 86 04 68 89</a>
                </li>
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-supreme-primary" aria-hidden="true" />
                  <span>Du lundi au vendredi, de 9 h à 19 h</span>
                </li>
              </ul>
              
              <Button asChild className="bg-supreme-secondary hover:bg-supreme-secondary/90">
                <Link to="/about">En savoir plus sur nous</Link>
              </Button>
            </div>
            <div className="order-1 md:order-2 rounded-lg overflow-hidden shadow-xl">
              <img 
                src={photoProfessionnels}
                alt=""
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Process Section */}
      <section className="section-padding bg-gray-50">
        <div className="container-custom">
          <SectionHeader 
            title="Comment se déroule votre projet" 
            subtitle="Quatre étapes claires, sans surprise, avec un seul interlocuteur du premier appel à la mise en service."
            highlightedWord="projet"
          />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8">
            {processSteps.map((process, index) => (
              <div key={index} className="bg-white p-6 md:p-8 rounded-lg shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
                <div className="mb-4 text-4xl font-bold leading-none text-supreme-gold" aria-hidden="true">
                  {process.step}
                </div>
                <h3 className="text-xl font-semibold mb-3 relative z-10">{process.title}</h3>
                <p className="text-gray-600 relative z-10">{process.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews Section — real Google reviews only */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="max-w-3xl mx-auto text-center rounded-2xl border border-border bg-card p-10 shadow-sm">
            <p className="text-sm uppercase tracking-widest text-muted-foreground mb-3">Avis clients</p>
            <div className="flex justify-center items-center gap-1 text-supreme-accent mb-2" aria-label="Note 5 sur 5">
              {[0,1,2,3,4].map((i) => <Star key={i} className="h-7 w-7 fill-current" />)}
            </div>
            <p className="text-2xl font-bold text-foreground mb-6">{formatRating(rating)} <span className="text-base font-normal text-muted-foreground">· {totalReviews} avis vérifiés sur Google</span></p>
            <h2 className="text-3xl md:text-4xl mb-4">Ce que nos clients disent de nous</h2>
            <p className="text-lg text-muted-foreground mb-8">
              Plutôt que des témoignages choisis par nos soins, consultez directement les {totalReviews} avis laissés par nos clients sur notre fiche Google.
            </p>
            <Button asChild size="lg">
              <a href="https://www.google.com/maps/place/?q=place_id:ChIJ9z-FH6XlRkARdJA1ALkFU38" target="_blank" rel="noopener noreferrer">Lire les avis sur Google</a>
            </Button>
          </div>
        </div>
      </section>

      {/* B2B Section */}
      <section className="section-padding bg-supreme-light">
        <div className="container-custom">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1 rounded-lg overflow-hidden shadow-xl">
              <img 
                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1170&q=80" 
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
            <div className="order-1 md:order-2">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Immeubles loués et <span className="text-supreme-primary">locaux tertiaires</span>
              </h2>
              <p className="text-lg mb-6 text-gray-700">
                Vous possédez un immeuble loué, ou vous gérez des locaux tertiaires chauffés au gaz ou au fioul : établissement de santé, bureaux, commerces ? Nous étudions le remplacement des chaudières par des pompes à chaleur, logement par logement ou pour l'ensemble du bâtiment.
              </p>
              <p className="text-lg mb-8 text-gray-700">
                Les primes CEE peuvent financer une partie des travaux, sous conditions d'éligibilité. Nous faisons le point avec vous avant tout engagement.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex items-center space-x-3">
                  <Building className="h-10 w-10 text-supreme-secondary p-2 bg-supreme-secondary/10 rounded-full" />
                  <span className="font-medium">Immeubles locatifs</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Briefcase className="h-10 w-10 text-supreme-secondary p-2 bg-supreme-secondary/10 rounded-full" />
                  <span className="font-medium">Santé, bureaux, commerces</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Award className="h-10 w-10 text-supreme-secondary p-2 bg-supreme-secondary/10 rounded-full" />
                  <span className="font-medium">Primes CEE étudiées</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="h-10 w-10 text-supreme-secondary p-2 bg-supreme-secondary/10 rounded-full" />
                  <span className="font-medium">Un seul interlocuteur</span>
                </div>
              </div>
              <Button asChild className="bg-supreme-secondary hover:bg-supreme-secondary/90">
                <Link to="/services#business">Nos solutions pour les professionnels</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="section-padding bg-gray-50">
        <div className="container-custom">
          <SectionHeader 
            title="Questions fréquentes" 
            subtitle="Pompe à chaleur, aides 2027, zone d'intervention et isolation"
            highlightedWord="fréquentes"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {faqItems.map((item, index) => (
              <div key={index} className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
                <h3 className="text-lg font-semibold mb-3 text-supreme-primary">{item.question}</h3>
                <p className="text-gray-600">{item.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <InternalLinksHub
        title="Explorez nos solutions de rénovation énergétique"
        subtitle="Services, simulateur d'aides 2027, guides experts et avis clients vérifiés : tout pour réussir vos travaux d'économies d'énergie."
        links={[
          { to: "/services/pompe-a-chaleur", label: "Pompe à chaleur air/eau et air/air", desc: "Remplacement chaudière fioul ou gaz" },
          { to: "/services/isolation-thermique", label: "Isolation des combles, murs et planchers", desc: "Solutions d'isolation adaptées à votre logement" },
          { to: "/services/panneaux-solaires", label: "Panneaux photovoltaïques en autoconsommation", desc: "Solaire résidentiel 3 à 9 kWc, prime EDF OA" },
          { to: "/services/renovation-globale", label: "Rénovation énergétique globale", desc: "Coordonner isolation et chauffage selon vos besoins" },
          { to: "/aides-renovation-2026", label: "Aides rénovation énergétique 2027", desc: "Primes CEE, MaPrimeRénov' et financements sous conditions" },
          { to: "/simulateur-aides", label: "Voir mes aides à la rénovation 2027", desc: "Simulateur primes CEE, MaPrimeRénov' et éco-PTZ" },
          { to: "/temoignages", label: "Avis clients sur nos chantiers de rénovation", desc: "Témoignages vérifiés de particuliers" },
        ]}
      />

      {/* CTA Section */}
      <CTA />
    </div>
  );
};

export default Index;
