# Livrable — Historique des arrêtés de catastrophe naturelle par commune — /outils/arretes-catastrophe-naturelle

## 0. Fiche d'identité
- Page n° : hors liste du §5 : fiche proposée, validée par ta demande du 15 décembre 2026 · Type : outil · Cluster : C1 (IARD) / C10
- Requête principale : arrêté catastrophe naturelle commune (moyen, est.)
- Requêtes secondaires : liste des arrêtés de catastrophe naturelle, catnat commune, historique catastrophe naturelle commune, commune reconnue en catastrophe naturelle, arrêté catastrophe naturelle sécheresse, délai déclaration sinistre catastrophe naturelle, franchise catastrophe naturelle, délai indemnisation catastrophe naturelle
- Intention : information (assurés, courtiers IARD)
- Volumes : Semrush n'a plus d'unités API sur le compte (vérifié le 15 décembre 2026) : niveaux estimés (« est. »). SERP observée avec un moteur non géolocalisé en France.
- Points bloquants :
  - Cannibalisation : aucune page du site ne traite le sujet (sitemap vérifié le 15 décembre 2026).
  - Les articles L. 125-1 et L. 125-2 du Code des assurances ont été modifiés par la loi n° 2026-1158 du 11 décembre 2026, en vigueur le 13 décembre 2026. Les délais repris ici (publication sous 2 mois, 24 mois, déclaration sous 30 jours, délais de l'assureur) figurent dans la version en vigueur, lue le 15 décembre 2026.
  - Mise en ligne du code sur GitHub Pages et intégration Webflow : en attente de ton accord. Les API publiques (geo.api.gouv.fr, Géorisques) sont appelées depuis le navigateur du visiteur : CORS ouvert, testé depuis ecoledescourtiers.fr.
  - Longueur : environ 1 350 mots, au-delà des 400 à 700 mots prévus pour un outil (§7), à ta demande du 15 décembre 2026.
- À mettre à jour à chaque changement de données : Tableau 1, phrase 5 de l'En bref et exemples chiffrés des H2 1, 3 et 5 : chiffres datés du 15 décembre 2026, à recalculer avec l'outil le jour de la publication.
- Date de rédaction : 15 décembre 2026 · Auteur affiché : Laure, Responsable formation

## 1. Métadonnées
- Title (≤ 60 caractères, espaces compris) : Arrêtés de catastrophe naturelle par commune : historique → 57 caractères
- Meta description (140 à 155 caractères) : Les arrêtés de catastrophe naturelle d'une commune publiés au Journal officiel depuis 1982 : nature, dates, délai de déclaration et export CSV gratuit. → 151 caractères
- Slug : /outils/arretes-catastrophe-naturelle
- H1 : Arrêté de catastrophe naturelle : retrouver l'historique d'une commune
- Texte alternatif de l'image (≤ 125 caractères) : Carte d'une commune avec des zones inondables surlignées, pluviomètre et carnet de notes sur un bureau → 102 caractères

## 2. En bref (encadré en tête, extractible)
- Cet outil liste les arrêtés de catastrophe naturelle d'une commune enregistrés dans la base GASPAR : phénomène, période de l'événement, date de l'arrêté et de sa publication au Journal officiel.
- L'état de catastrophe naturelle est constaté par arrêté interministériel ([article L. 125-1 du Code des assurances](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006792612)).
- L'assuré doit déclarer le sinistre à son assureur dès qu'il en a connaissance et au plus tard 30 jours après la publication de l'arrêté ([article L. 125-2 du Code des assurances](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000055250340)).
- Pour une habitation ou un autre bien non professionnel, la franchise est de 380 € par événement, et de 1 520 € pour les dommages dus à la sécheresse et à la réhydratation des sols ([article A. 125-6 du Code des assurances](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046884298)).
- À Nîmes, la base recense 32 arrêtés, dont 22 pour des inondations et coulées de boue (données consultées le 15 décembre 2026).

Mis à jour le 15 décembre 2026 · Par Laure, Responsable formation

## 3. Plan
- H1 : Arrêté de catastrophe naturelle : retrouver l'historique d'une commune
- En bref
- Bloc outil (Code Embed, voir section 4)
- H2 : Comment retrouver les arrêtés de catastrophe naturelle d'une commune ?
  - Tableau 1 : Exemple : deux communes dans la base GASPAR
- H2 : Que contient un arrêté de catastrophe naturelle ?
- H2 : Quels phénomènes peuvent être reconnus ?
- H2 : Quels contrats couvrent les catastrophes naturelles ?
- H2 : Quel délai pour déclarer un sinistre après l'arrêté ?
- H2 : Quels délais pour l'indemnisation ?
  - Tableau 2 : Les délais, de l'événement à l'indemnisation
- H2 : Quelle franchise reste à la charge de l'assuré ?
- H2 : Pourquoi un courtier IARD consulte-t-il cet historique ?
- H2 : Questions fréquentes
- H2 : Sources officielles

## 4. Corps
### Blocs outil (Code Embed Webflow)
```html
<!-- Bloc 1, dans le bandeau, sous le chapeau : recherche (fond sombre) -->
<div id="edc-catnat-search" data-exemples="Bordeaux,Nîmes,Nice"></div>

<!-- Bloc 2, sous le bandeau : résultats -->
<div id="edc-catnat"></div>

<!-- Paramètres de la page > avant </body> -->
<link rel="stylesheet" href="https://atceducation33-cmd.github.io/edc-outils/outils.css">
<script src="https://atceducation33-cmd.github.io/edc-outils/catnat-core.js" defer></script>
<script src="https://atceducation33-cmd.github.io/edc-outils/catnat.js" defer></script>
<!-- Lien partageable d'un résultat : /outils/arretes-catastrophe-naturelle?commune=<code INSEE> -->
```
Les fichiers sont servis par GitHub Pages depuis le dépôt edc-outils (même principe que l'outil gel des avoirs). Rien n'est publié avant ton accord.

## Comment retrouver les arrêtés de catastrophe naturelle d'une commune ?

Saisissez le nom de la commune ou son code postal, puis choisissez-la dans la liste. L'outil interroge en direct la base GASPAR via l'API Géorisques et affiche tous les arrêtés, du plus récent au plus ancien, avec une synthèse : arrêtés publiés depuis 10 ans, dernier arrêté, phénomène le plus fréquent et délai de déclaration.

**Mode d'emploi en 3 étapes**

1. Tapez le nom de la commune ou un code postal à 5 chiffres.
2. Choisissez la commune : le département s'affiche pour distinguer les homonymes.
3. Lisez la synthèse, filtrez la liste par phénomène, puis exportez-la en CSV, imprimez-la ou copiez le lien du résultat.

**Lire la synthèse.** La carte « Déclaration du sinistre » calcule la fin du délai de 30 jours à partir de la publication du dernier arrêté au Journal officiel. L'histogramme compte les arrêtés par année de l'événement, pas par année de publication : à Nîmes, la sécheresse du 1er avril au 30 juin 2023 a été reconnue par un arrêté du 23 juillet 2024, publié le 3 août 2024.

[Tableau 1 : voir section 5]

## Que contient un arrêté de catastrophe naturelle ?

L'arrêté interministériel constate l'état de catastrophe naturelle. Il fixe les zones et les périodes concernées et la nature des dommages couverts, puis précise pour chaque commune demanderesse la décision motivée des ministres. Il doit être publié au Journal officiel dans les 2 mois qui suivent le dépôt des demandes à la préfecture.

La décision est ensuite notifiée à chaque commune concernée par le représentant de l'État dans le département. Une demande communale déposée plus de 24 mois après le début de l'événement ne peut pas aboutir ; pour la sécheresse, ce délai court à partir du dernier épisode à l'origine de la demande.

## Quels phénomènes peuvent être reconnus ?

Le régime couvre les dommages matériels directs non assurables dont la cause déterminante est l'intensité anormale d'un agent naturel. Pour les mouvements de terrain dus à la sécheresse et à la réhydratation des sols, cette cause peut aussi être une succession anormale d'épisodes de sécheresse d'ampleur significative (article L. 125-1).

Dans la base GASPAR, les arrêtés portent notamment sur les inondations et coulées de boue, la sécheresse, les mouvements et glissements de terrain ou les chocs mécaniques des vagues. À Nîmes, les inondations et coulées de boue représentent 22 arrêtés sur 32 ; à Bordeaux, inondations et sécheresse en comptent 23 chacune.

## Quels contrats couvrent les catastrophes naturelles ?

Tout contrat qui garantit les dommages d'incendie ou d'autres dommages à des biens situés en France, ou les dommages aux corps de véhicules terrestres à moteur, ouvre droit à la garantie catastrophes naturelles. Elle bénéficie à toute personne physique ou morale autre que l'État qui souscrit ce contrat (article L. 125-1 du Code des assurances).

Un véhicule assuré au tiers, sans garantie des dommages au véhicule, n'en bénéficie donc pas. Au rendez-vous, le courtier vérifie quels biens et quels véhicules le client assure en dommages.

## Quel délai pour déclarer un sinistre après l'arrêté ?

L'assuré déclare le sinistre dès qu'il en a connaissance et au plus tard 30 jours après la publication de l'arrêté au Journal officiel. Cette obligation est réputée écrite dans les contrats d'assurance de dommages concernés, quelle que soit leur rédaction. L'outil affiche la date de publication au Journal officiel de chaque arrêté.

Exemple : pour l'arrêté publié le 29 octobre 2026 à Nîmes (inondations et coulées de boue des 19 et 20 octobre 2026), le délai de déclaration s'est achevé le 28 novembre 2026.

## Quels délais pour l'indemnisation ?

L'assureur a 1 mois, après la déclaration ou après la publication de l'arrêté si elle est postérieure, pour indiquer la marche à suivre à l'assuré. Il propose ensuite une indemnité ou une réparation en nature dans le mois qui suit la réception de l'état estimatif ou du rapport d'expertise définitif (article L. 125-2 du Code des assurances).

Une fois la proposition acceptée, l'assureur paie dans les 21 jours ou missionne l'entreprise de réparation dans le mois. Une provision est versée dans les 2 mois qui suivent la remise de l'état estimatif. Passé le délai de paiement, l'indemnité porte intérêt au taux légal, sauf cas fortuit ou de force majeure. L'assureur communique aussi le rapport d'expertise définitif ; pour la sécheresse, il remet un compte rendu de chaque visite ([article L. 125-2 du Code des assurances](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000055250340)).

[Tableau 2 : voir section 5]

## Quelle franchise reste à la charge de l'assuré ?

Pour les biens à usage d'habitation et les autres biens non professionnels, la franchise est de 380 € pour chaque événement. Elle passe à 1 520 € pour les dommages dus aux mouvements de terrain consécutifs à la sécheresse et à la réhydratation des sols (articles A. 125-6 et D. 125-5-3 du Code des assurances).

Cette [franchise](/glossaire/franchise-vetuste) s'applique à chaque événement reconnu par un arrêté ([article A. 125-6](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046884298), biens définis à l'[article D. 125-5-3](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046891330)). Pour les biens d'une entreprise, vérifiez les conditions du contrat.

## Pourquoi un courtier IARD consulte-t-il cet historique ?

Pour préparer un rendez-vous et documenter son conseil. L'historique montre les phénomènes déjà reconnus dans la commune du client, sécheresse, inondations ou mouvements de terrain, et leur fréquence. Il aide à expliquer la garantie catastrophes naturelles d'un contrat de dommages et à rappeler le délai de déclaration après un arrêté.

Après un événement, il permet aussi de vérifier qu'un arrêté couvre la période du sinistre et de dater le délai de déclaration. L'export CSV se joint au dossier client. Ce travail relève du [devoir de conseil](/glossaire/devoir-de-conseil) en assurance [IARD](/glossaire/iard), un thème de la formation continue [DDA](/glossaire/dda).

> Pour aller plus loin : [DDA 3 h IARD des particuliers et des professionnels](/formation/formation-dda-3h-iard-particuliers-professionnels) à 39 € ou [parcours DDA 15 h](/formation/formation-dda-15h-tous-domaines) à 119 €. Toutes les offres : [formation DDA](/formation-dda) et [formations assurance](/formations-assurance).

## Questions fréquentes

[FAQ : voir section 6]

## Sources officielles

- [Article L. 125-1 du Code des assurances](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006792612)
- [Article L. 125-2 du Code des assurances (version en vigueur depuis le 13 décembre 2026)](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000055250340)
- [Article A. 125-6 du Code des assurances (arrêté du 30 décembre 2022)](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046884298)
- [Article D. 125-5-3 du Code des assurances](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046891330)
- [Géorisques, documentation des API](https://www.georisques.gouv.fr/doc-api)
- [data.gouv.fr, Arrêtés de catastrophe naturelle par commune (TACCT)](https://www.data.gouv.fr/datasets/arretes-de-catastrophe-naturelle-par-commune)
- [Observatoire des territoires, nombre d'arrêtés de catastrophe naturelle publiés au JO](https://www.observatoire-des-territoires.gouv.fr/nombre-darretes-de-catastrophes-naturelles-publies-au-jo-0)

## 5. Tableau(x)
**Tableau 1. Exemple : deux communes dans la base GASPAR**

| Commune | Arrêtés recensés | Publiés depuis 10 ans | Dernier arrêté publié au JO | Natures les plus fréquentes |
|---|---|---|---|---|
| Nîmes (30) | 32 | 10 | 29 octobre 2026 (inondations et coulées de boue) | Inondations et coulées de boue (22), sécheresse (7) |
| Bordeaux (33) | 51 | 7 | 14 avril 2026 (sécheresse) | Inondations et coulées de boue (23), sécheresse (23) |

Source : base GASPAR, [API Géorisques](https://www.georisques.gouv.fr/doc-api), consultée le 15 décembre 2026. « Publiés depuis 10 ans » : arrêtés publiés au Journal officiel depuis le 15 décembre 2016.

**Tableau 2. Les délais, de l'événement à l'indemnisation**

| Étape | Délai | Point de départ | Texte |
|---|---|---|---|
| Demande de reconnaissance par la commune | 24 mois au plus | Début de l'événement (dernier épisode pour la sécheresse) | L. 125-1 |
| Publication de l'arrêté au Journal officiel | 2 mois | Dépôt des demandes à la préfecture | L. 125-1 |
| Déclaration du sinistre par l'assuré | 30 jours au plus | Publication de l'arrêté | L. 125-2 |
| Information de l'assuré sur la marche à suivre | 1 mois | Déclaration, ou publication de l'arrêté si elle est postérieure | L. 125-2 |
| Proposition d'indemnité ou de réparation en nature | 1 mois | État estimatif ou rapport d'expertise définitif | L. 125-2 |
| Provision sur l'indemnité | 2 mois | Remise de l'état estimatif, ou publication de l'arrêté si elle est postérieure | L. 125-2 |
| Paiement de l'indemnité | 21 jours | Accord de l'assuré sur la proposition | L. 125-2 |
| Mission confiée à l'entreprise de réparation | 1 mois | Accord de l'assuré sur la proposition | L. 125-2 |

Source : [article L. 125-1](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006792612) et [article L. 125-2](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000055250340) du Code des assurances, versions en vigueur, vérifiées le 15 décembre 2026. Ces délais s'appliquent sans préjudice de clauses plus favorables du contrat.

## 6. FAQ (5 questions)
**Depuis quand les arrêtés sont-ils recensés ?**
La base GASPAR recense les arrêtés de catastrophe naturelle publiés depuis 1982. L'outil affiche tous les arrêtés enregistrés pour la commune, quelle que soit leur date, avec un histogramme par année de l'événement. Les 10 dernières années sont mises en évidence pour repérer les phénomènes récents.

**Une commune peut-elle demander la reconnaissance d'un événement ancien ?**
Pas au-delà de 24 mois : une demande communale déposée plus de 24 mois après le début de l'événement ne peut pas aboutir. Pour la sécheresse, le délai court à partir du dernier épisode à l'origine de la demande (article L. 125-1 du Code des assurances).

**Que signifie une commune sans arrêté ?**
Qu'aucune reconnaissance n'est enregistrée pour cette commune dans la base GASPAR. Cela ne prouve pas l'absence de risque : la commune n'a peut-être jamais déposé de demande, ou n'a pas obtenu de reconnaissance. Pour une commune nouvelle, recherchez aussi les anciennes communes fusionnées.

**Les données sont-elles à jour ?**
L'outil interroge l'API Géorisques à chaque recherche et affiche les arrêtés présents dans la base GASPAR à cet instant. Pour un arrêté très récent, vérifiez sa parution au Journal officiel : cette date fait courir le délai de déclaration de 30 jours.

**Puis-je réutiliser la liste dans un dossier client ?**
Oui. L'export produit un fichier CSV avec la commune, le code INSEE, les dates, la nature et la référence de chaque arrêté. Les contenus de Géorisques sont publiés sous Licence Ouverte 2.0 : citez la source, base GASPAR via Géorisques, et la date de consultation.

## 7. Sources officielles
| # | Texte ou page | URL exacte | Fait appuyé | Vérifié le |
|---|---|---|---|---|
| 1 | Article L. 125-1 du Code des assurances | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006792612 | Contrats ouvrant droit à la garantie (dommages aux biens situés en France, corps de véhicules terrestres à moteur) ; définition des effets des catastrophes naturelles ; arrêté interministériel (zones, périodes, nature des dommages, décision motivée par commune) ; publication au JO sous 2 mois ; demandes communales limitées à 24 mois ; notification aux communes | 15 décembre 2026 |
| 2 | Article L. 125-2 du Code des assurances (version en vigueur depuis le 13 décembre 2026) | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000055250340 | Déclaration au plus tard 30 jours après la publication ; délais de l'assureur (1 mois, 1 mois, 21 jours, 2 mois pour la provision) ; intérêts au taux légal ; rapport d'expertise définitif ; compte rendu des visites pour la sécheresse | 15 décembre 2026 |
| 3 | Article A. 125-6 du Code des assurances (arrêté du 30 décembre 2022) | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046884298 | Franchise de 380 € pour chaque événement pour les biens définis à l'article D. 125-5-3 ; 1 520 € pour les mouvements de terrain dus à la sécheresse et à la réhydratation des sols | 15 décembre 2026 |
| 4 | Article D. 125-5-3 du Code des assurances | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046891330 | Biens concernés : biens à usage d'habitation et autres biens à usage non professionnel | 15 décembre 2026 |
| 5 | Géorisques, documentation des API | https://www.georisques.gouv.fr/doc-api | Source des données (base GASPAR) ; contenus sous licence Etalab 2.0 | 15 décembre 2026 |
| 6 | data.gouv.fr, Arrêtés de catastrophe naturelle par commune (TACCT) | https://www.data.gouv.fr/datasets/arretes-de-catastrophe-naturelle-par-commune | 260 601 lignes, une par arrêté et par commune, issues de GASPAR ; Licence Ouverte 2.0 | 15 décembre 2026 |
| 7 | Observatoire des territoires, nombre d'arrêtés de catastrophe naturelle publiés au JO | https://www.observatoire-des-territoires.gouv.fr/nombre-darretes-de-catastrophes-naturelles-publies-au-jo-0 | Recensement par commune depuis 1982 | 15 décembre 2026 |

## 8. Maillage interne sortant
| Ancre | URL cible | Emplacement (section) | Obligatoire (§5) ? |
|---|---|---|---|
| franchise | /glossaire/franchise-vetuste | H2 « Quelle franchise reste à la charge de l'assuré ? » | proposé (fiche glossaire existante) |
| devoir de conseil | /glossaire/devoir-de-conseil | H2 « Pourquoi un courtier IARD consulte-t-il cet historique ? » | proposé |
| IARD | /glossaire/iard | même section | proposé |
| DDA | /glossaire/dda | même section | proposé (premier sigle) |
| DDA 3 h IARD des particuliers et des professionnels | /formation/formation-dda-3h-iard-particuliers-professionnels | encadré « Pour aller plus loin » | proposé (CTA principal) |
| parcours DDA 15 h | /formation/formation-dda-15h-tous-domaines | encadré « Pour aller plus loin » | proposé (CTA secondaire) |
| formation DDA | /formation-dda | encadré « Pour aller plus loin » | proposé |
| formations assurance | /formations-assurance | encadré « Pour aller plus loin » | proposé |
- Lien POP : aucun
- Liens à ajouter plus tard (pages non publiées) : /outils (hub)
- Liens entrants à créer :
  - depuis /formation/formation-dda-3h-iard-particuliers-professionnels, ancre « outil gratuit : arrêtés de catastrophe naturelle par commune »
  - depuis /glossaire/iard, ancre « historique des arrêtés de catastrophe naturelle d'une commune »
  - depuis /glossaire/franchise-vetuste, ancre « franchise catastrophes naturelles : 380 € et 1 520 € »
  - depuis /glossaire/devoir-de-conseil, ancre « exemple : consulter les arrêtés de catastrophe naturelle de la commune du client »
  - depuis /formations-assurance, ancre « outil arrêtés de catastrophe naturelle »
  - depuis /formation-dda, ancre « historique des catastrophes naturelles par commune »

## 9. CTA
- CTA principal : Module DDA 3 h IARD des particuliers et des professionnels : 39 € → /formation/formation-dda-3h-iard-particuliers-professionnels · prix affiché : 39 € (grille du 8 décembre 2026)
- CTA secondaire : Parcours DDA 15 h : 119 € → /formation/formation-dda-15h-tous-domaines · prix affiché : 119 € (grille du 8 décembre 2026)
- Emplacements : CTA principal dans la carte de la colonne de droite (maquette), sous la liste des arrêtés et en fin de page ; CTA secondaire dans l'encadré « Pour aller plus loin ».

## 10. JSON-LD (prêt à coller dans Webflow)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": "https://www.ecoledescourtiers.fr/outils/arretes-catastrophe-naturelle#article",
      "headline": "Arrêté de catastrophe naturelle : retrouver l'historique d'une commune",
      "description": "Les arrêtés de catastrophe naturelle d'une commune publiés au Journal officiel depuis 1982 : nature, dates, délai de déclaration et export CSV gratuit.",
      "inLanguage": "fr-FR",
      "datePublished": "2026-12-15",
      "dateModified": "2026-12-15",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.ecoledescourtiers.fr/outils/arretes-catastrophe-naturelle"
      },
      "image": "https://www.ecoledescourtiers.fr/[chemin image après upload]",
      "author": {
        "@type": "Person",
        "name": "Laure",
        "jobTitle": "Responsable formation",
        "worksFor": {
          "@id": "https://www.ecoledescourtiers.fr/#organization"
        },
        "url": "https://www.ecoledescourtiers.fr/qui-sommes-nous"
      },
      "publisher": {
        "@id": "https://www.ecoledescourtiers.fr/#organization"
      },
      "about": [
        {
          "@type": "Thing",
          "name": "Catastrophe naturelle"
        },
        {
          "@type": "Thing",
          "name": "Assurance IARD"
        }
      ],
      "citation": [
        "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000006792612",
        "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000055250340",
        "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000046884298",
        "https://www.georisques.gouv.fr/doc-api",
        "https://www.data.gouv.fr/datasets/arretes-de-catastrophe-naturelle-par-commune"
      ]
    },
    {
      "@type": "WebApplication",
      "@id": "https://www.ecoledescourtiers.fr/outils/arretes-catastrophe-naturelle#outil",
      "name": "Historique des arrêtés de catastrophe naturelle par commune",
      "description": "Recherche une commune et affiche ses arrêtés de catastrophe naturelle issus de la base GASPAR (API Géorisques) : synthèse, délai de déclaration, liste filtrable, export CSV.",
      "url": "https://www.ecoledescourtiers.fr/outils/arretes-catastrophe-naturelle",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "inLanguage": "fr-FR",
      "isAccessibleForFree": true,
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "EUR"
      },
      "provider": {
        "@id": "https://www.ecoledescourtiers.fr/#organization"
      }
    },
    {
      "@type": "Organization",
      "@id": "https://www.ecoledescourtiers.fr/#organization",
      "name": "L'École des courtiers",
      "url": "https://www.ecoledescourtiers.fr"
    },
    {
      "@type": "FAQPage",
      "@id": "https://www.ecoledescourtiers.fr/outils/arretes-catastrophe-naturelle#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Depuis quand les arrêtés sont-ils recensés ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "La base GASPAR recense les arrêtés de catastrophe naturelle publiés depuis 1982. L'outil affiche tous les arrêtés enregistrés pour la commune, quelle que soit leur date, avec un histogramme par année de l'événement. Les 10 dernières années sont mises en évidence pour repérer les phénomènes récents."
          }
        },
        {
          "@type": "Question",
          "name": "Une commune peut-elle demander la reconnaissance d'un événement ancien ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Pas au-delà de 24 mois : une demande communale déposée plus de 24 mois après le début de l'événement ne peut pas aboutir. Pour la sécheresse, le délai court à partir du dernier épisode à l'origine de la demande (article L. 125-1 du Code des assurances)."
          }
        },
        {
          "@type": "Question",
          "name": "Que signifie une commune sans arrêté ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Qu'aucune reconnaissance n'est enregistrée pour cette commune dans la base GASPAR. Cela ne prouve pas l'absence de risque : la commune n'a peut-être jamais déposé de demande, ou n'a pas obtenu de reconnaissance. Pour une commune nouvelle, recherchez aussi les anciennes communes fusionnées."
          }
        },
        {
          "@type": "Question",
          "name": "Les données sont-elles à jour ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "L'outil interroge l'API Géorisques à chaque recherche et affiche les arrêtés présents dans la base GASPAR à cet instant. Pour un arrêté très récent, vérifiez sa parution au Journal officiel : cette date fait courir le délai de déclaration de 30 jours."
          }
        },
        {
          "@type": "Question",
          "name": "Puis-je réutiliser la liste dans un dossier client ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Oui. L'export produit un fichier CSV avec la commune, le code INSEE, les dates, la nature et la référence de chaque arrêté. Les contenus de Géorisques sont publiés sous Licence Ouverte 2.0 : citez la source, base GASPAR via Géorisques, et la date de consultation."
          }
        }
      ]
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Accueil",
          "item": "https://www.ecoledescourtiers.fr/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Outils",
          "item": "https://www.ecoledescourtiers.fr/outils"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": "Arrêtés de catastrophe naturelle",
          "item": "https://www.ecoledescourtiers.fr/outils/arretes-catastrophe-naturelle"
        }
      ]
    }
  ]
}
</script>
```
Avant collage : remplacer `[chemin image après upload]` et, si la page sort plus tard, `datePublished` et `dateModified` par la date de mise en ligne (identique à la ligne « Mis à jour le »). Le niveau « Outils » du fil d'Ariane suppose que le hub /outils existe : sinon, le retirer.

## 11. Prompt d'image
Photo réaliste, format 16:9 (1600x900). Sujet : une carte topographique imprimée d'une commune posée sur un bureau, des zones bordant une rivière surlignées en bleu. Détails visibles : carte sans nom lisible, surligneur bleu débouché, pluviomètre gradué en plastique transparent, carnet à spirale ouvert, règle métallique. Cadrage : plan moyen légèrement plongeant. Décor : bureau de travail en chêne, mur clair. Lumière : naturelle diffuse, temps couvert. Palette : bleu, vert sauge, gris clair. Personnes : aucune. Style : photographie éditoriale, nette, sans filtre. Exclure : texte lisible, logos, marques, maisons, immeubles, clés, éléments abstraits, mains déformées, scènes de dégâts.

Texte alternatif : Carte d'une commune avec des zones inondables surlignées, pluviomètre et carnet de notes sur un bureau

## 12. Checklist de vérification avant publication
**Exactitude et sources**
- ☑ Chaque chiffre, date, montant et article de code figure dans la fiche de faits (section 7) avec une URL officielle exacte et une date de vérification.
- ☑ Aucune source privée ; aucun lien vers la racine d'un code.
- ☑ Dates relatives justes au 15 décembre 2026.
- ☑ Aucun fait de la liste « non vérifiés » (§2.1) utilisé.
- ☐ Prix et statuts : conformes à la grille du 8 décembre 2026 ; à revérifier sur les fiches le jour de la publication.

**Promesses et conformité**
- ☑ Aucune promesse de financement, de prise en charge, d'éligibilité CPF ou de certification.
- ☑ Aucune promesse de délai ORIAS ou de réussite ; les résultats de l'outil sont présentés comme indicatifs.
- ☑ Aucune mention « généré par IA » (page, alt, code).

**Anti-duplication**
- ☐ 5 phrases distinctives à rechercher entre guillemets sur Google.fr (dont 3 avec site:popacademy.fr) : à faire par l'équipe, mon moteur de recherche n'est pas Google.fr. Texte rédigé pour EDC, sans reprise de POP ni des concurrents.
- ☐ Contrôle de similarité (Copyscape ou Siteliner) : à faire avant publication.
- ☑ Plan et formulations différents des pages concurrentes observées dans la SERP.
- ☑ Aucun mot « immobilier » dans le texte, les Hn, les ancres, la FAQ, le JSON-LD, l'alt et le prompt (contrôle automatique sur le texte affiché et le JSON-LD ; seules des URL cibles existantes, jamais affichées, contiennent le mot).
- ☑ 0 lien vers popacademy.fr.

**SEO**
- ☑ Title de 57 caractères, mot-clé au début.
- ☑ Meta description de 151 caractères, avec chiffres.
- ☑ Slug sans année.
- ☑ Un seul H1, différent du title, avec le mot-clé principal.
- ☑ H2 en questions, réponse directe de 40 à 60 mots sous chacun (contrôle automatique).
- ☑ Longueur : 1363 mots (En bref, corps et FAQ), plus les blocs outil. Au-delà des 400 à 700 mots du §7 pour un outil, à ta demande du 15 décembre 2026 (« plus de contenu SEO »).
- ☑ 2 tableaux, chacun avec sa source dessous.

**GEO**
- ☑ En bref en tête : phrases factuelles, autonomes, chiffrées ou datées.
- ☑ FAQ de 5 questions, identique au FAQPage du JSON-LD (généré à partir du même texte).
- ☑ Auteur « Laure, Responsable formation » et date de mise à jour sous le H1.
- ☑ Affirmations clés reliées à leur source officielle.

**Maillage et CTA**
- ☑ Liens obligatoires présents (ou listés « à ajouter plus tard »).
- ☑ Ancres descriptives, URL canoniques, aucune page en noindex.
- ☑ 5 liens entrants proposés.
- ☑ CTA conformes à la grille.

**Technique**
- ☐ JSON-LD : syntaxe vérifiée ; test des résultats enrichis et Schema Markup Validator à faire une fois la page intégrée.
- ☑ Prompt d'image conforme au §9 et différent des deux autres outils ; alt rédigé.
- ☐ Après publication : sitemap, /llms, inspection GSC, IndexNow / Bing Webmaster Tools, liens entrants.
