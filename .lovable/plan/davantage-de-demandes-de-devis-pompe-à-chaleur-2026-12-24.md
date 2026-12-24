# Davantage de demandes de devis pompe à chaleur

## Objectif
Rendre l’accueil, la page pompe à chaleur et le formulaire plus clairs et convaincants, sans relancer de publicité ni promettre un nombre de demandes.

## Constats vérifiés
- L’accueil propose un devis général et un accès à la page pompe à chaleur.
- Le formulaire comprend quatre étapes : travaux, logement, coordonnées et récapitulatif. La présélection pompe à chaleur et la reprise du contexte de simulation existent déjà.
- L’accueil annonce une réponse sous 24 h ; le formulaire annonce 48 h et contient aussi des promesses de délai pour le devis.
- Le formulaire affiche « +1000 projets » et des garanties dont les justificatifs ne sont pas fournis dans cette demande.
- La page pompe à chaleur utilise une photo illustrative et présente déjà les solutions, le déroulement, les aides et une FAQ.

## 1. Clarifier l’accueil
- Raccourcir le texte d’introduction pour mettre en avant le projet de chauffage, les installations nationales et les équipes SupremEnergies.
- Distinguer deux intentions : demander un devis pompe à chaleur et estimer les aides. Garder les autres services accessibles sans les mettre en concurrence avec le bouton principal.
- Orienter le devis pompe à chaleur vers le formulaire interne avec une présélection modifiable.
- Conserver le style bleu et orange et l’image d’étiquette énergie ; éviter une refonte générale ou une nouvelle barre de statistiques.

## 2. Renforcer la page pompe à chaleur
- Mettre les bénéfices concrets et le bouton de devis avant les explications détaillées : étude du logement, équipement adapté, installation par les équipes de l’entreprise.
- Ajouter les avis Google actualisés près de la décision, sans inventer d’avis ni de résultats.
- Rendre les accès « devis » et « aides » distincts et faciles à utiliser sur téléphone ; si un accès fixe est ajouté, vérifier qu’il ne masque ni contenu ni bandeau cookies.
- Garder les informations utiles au référencement et les réserves sur les aides et les économies.
- Remplacer la photo en haut de la page pompe à chaleur par une courte vidéo illustrative en boucle, conformément à votre choix. Prévoir un mouvement discret, sans son ni texte intégré, qui laisse le titre et les boutons parfaitement lisibles. Aucun visuel ne sera présenté comme un chantier réel sans preuve.
- Prévoir une image de remplacement si la vidéo ne se charge pas, un bouton pause accessible et une image fixe pour les personnes qui limitent les animations. Optimiser le poids de la vidéo pour ne pas ralentir l’accès au devis sur téléphone.

## 3. Simplifier le formulaire sans perdre les informations
- Conserver les quatre étapes et les champs utiles à l’équipe ; ne pas ajouter de formulaire concurrent.
- Donner un nom clair à chaque étape et préciser les champs facultatifs.
- Vérifier les coordonnées avant de passer au récapitulatif, avec des erreurs placées près des champs concernés et un retour facile pour corriger.
- Conserver la sélection des travaux et les réponses lors des retours entre étapes, ainsi que la reprise validée du simulateur.
- Remplacer les promesses de délai contradictoires par une explication factuelle du rappel et de l’étude, sans inventer un nouvel engagement commercial.
- Retirer les chiffres et garanties non justifiés dans ces trois écrans ; conserver uniquement les preuves vérifiables.
- Expliquer après l’envoi que la demande a été reçue et quelle sera la suite, sans promettre un e-mail actuellement non confirmé.
- Garder la prospection facultative et indépendante de la demande de devis.

## 4. Vérifications
- Tester l’accueil → devis PAC, la page PAC → devis et la modification de la présélection.
- Tester les quatre étapes, les erreurs de coordonnées, les retours et le récapitulatif sur ordinateur et téléphone, ainsi qu’au clavier.
- Vérifier la lecture de la vidéo, la pause, l’image de remplacement, le respect de la réduction des animations et la lisibilité des boutons sur ordinateur et téléphone.
- Ajouter des tests ciblés pour les règles de validation et la présélection si elles sont modifiées.
- Vérifier une soumission de test clairement identifiée dans Lovable Cloud et dans le Sheet avec statut « Nouveau », puis supprimer uniquement les données de ce test.
- Vérifier que les réponses utiles et le contexte du parcours restent transmis, et que les traceurs restent soumis au consentement.
- Contrôler les erreurs de compilation et le rendu avant de proposer la publication.

## Détails techniques
- Modifications ciblées dans `src/pages/Index.tsx`, `src/pages/services/PompeAChaleur.tsx`, `src/pages/DevisGratuit.tsx` et, si nécessaire, `src/components/Hero.tsx` sans changer les autres usages.
- Réutiliser les données d’offre, le parcours partagé et `useGoogleRating` plutôt que dupliquer les informations.
- Conserver `/devis-gratuit`, les URLs canoniques, le stockage existant des leads et leur export vers le Sheet. Aucune nouvelle table ni modification des campagnes publicitaires.
- Employer les couleurs sémantiques de la palette existante pour les parties modifiées.
- Préparer la vidéo illustrative avec les outils média Lovable après approbation du plan ; conserver le média optimisé sur Lovable Assets avec son fichier de référence dans le projet.

## Hors périmètre et éléments à fournir
- Aucune activation ni modification des campagnes Google ou Meta.
- La configuration du domaine d’envoi et les données juridiques manquantes ne sont pas résolues par cette amélioration visuelle.
- Les cas clients attendent de vraies photos et des informations de chantier fournies par l’entreprise ; aucun chantier fictif ne sera ajouté.
- Pas de changement automatique des aides vers 2027 : une actualisation réglementaire nécessitera la vérification des sources officielles.

## Résultat attendu
Un parcours plus lisible, des appels au devis mieux hiérarchisés et des demandes toujours transmises à l’équipe. L’effet sur le nombre de demandes devra être mesuré après publication ; il n’est pas garanti.
