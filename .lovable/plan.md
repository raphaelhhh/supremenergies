# Test Google Ads pompe à chaleur à 10 €/jour

Objectif : mesurer combien coûte une demande de devis pompe à chaleur, avant d'augmenter le budget. À 10 €/jour (environ 300 €/mois), on peut attendre quelques demandes par mois en plus, pas 400. Aucun résultat garanti.

## Étapes

1. Vérifier le compte Google Ads : facturation active (elle ne l'était pas lors du dernier contrôle). Si elle manque, je vous donne le lien pour l'ajouter.
2. Revérifier le suivi des demandes, sur le vrai site :
   - une seule balise Google Ads chargée, et seulement après accord cookies ;
   - seule une vraie demande de devis compte comme conversion (pas le guide ni la newsletter) ;
   - une demande test arrive bien dans le Sheet en statut « Nouveau », puis je la supprime.
   Si un point est encore cassé, je le corrige et je republie avant d'aller plus loin.
3. Reprendre la campagne Google Search déjà préparée : 8 mots-clés pompe à chaleur, 12 titres, 4 descriptions, page pompe à chaleur, toute la France, 10 €/jour en moyenne (Google peut dépenser un peu plus certains jours, sans dépasser environ 304 €/mois).
4. Vous montrer la carte de confirmation finale. La campagne n'est créée et lancée que si vous la validez.
5. Après 2 semaines : bilan clics, demandes, coût par demande, et décision (arrêter, ajuster ou augmenter).

## Détails techniques

- Lecture compte et conversions via google_ads--setup_account et google_ads--search (conversion_action « Demande de devis (site) »).
- Vérification code : un seul gtag/AW, consentement, `track-lead` limité au formulaire devis.
- Test navigateur de /services/pompe-a-chaleur → /devis-gratuit, données de test supprimées ensuite.
- Création via google_ads--create_campaign (search), objectif personnalisé sur l'action de devis.
