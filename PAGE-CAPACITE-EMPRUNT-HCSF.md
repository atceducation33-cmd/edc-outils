# Livrable — Simulateur de capacité d'emprunt selon les règles du HCSF — /outils/capacite-emprunt-hcsf

## 0. Fiche d'identité
- Page n° : hors liste du §5 : fiche proposée, validée par ta demande du 15 décembre 2026 · Type : outil · Cluster : C3 / C10
- Requête principale : capacité d'emprunt HCSF (moyen, est.)
- Requêtes secondaires : simulateur HCSF, taux d'endettement 35 %, règle des 35 % HCSF, durée maximale 25 ans HCSF, différé 27 ans HCSF, taux d'effort HCSF assurance, calcul capacité d'emprunt, combien emprunter avec 3 000 € par mois, capacité d'emprunt et taux d'usure
- Intention : information / outil (clients des courtiers en crédit et courtiers eux-mêmes)
- Volumes : Semrush n'a plus d'unités API sur le compte (vérifié le 15 décembre 2026) : niveaux estimés (« est. »). SERP observée avec un moteur non géolocalisé en France.
- Points bloquants :
  - Cannibalisation : aucune page du site ne porte la requête (sitemap vérifié le 15 décembre 2026). `/glossaire/hcsf` reste la page « HCSF définition » et doit pointer vers l'outil.
  - Requête « capacité d'emprunt » seule : très concurrentielle (banques, courtiers en ligne). La page vise la variante « HCSF » et les questions de règles, où un organisme de formation est crédible.
  - Mise en ligne du code sur GitHub Pages et intégration Webflow : en attente de ton accord.
  - Longueur : environ 1 250 mots, au-delà des 400 à 700 mots prévus pour un outil (§7), à ta demande du 15 décembre 2026.
- À mettre à jour à chaque changement de données : Seuil de l'usure du contrôle si le trimestre change (les montants des tableaux 2 et 3 ne dépendent pas de l'usure) ; `dateModified` ; ligne « Mis à jour le ».
- Date de rédaction : 15 décembre 2026 · Auteur affiché : Laure, Responsable formation

## 1. Métadonnées
- Title (≤ 60 caractères, espaces compris) : Capacité d'emprunt HCSF : simulateur 35 % et 25 ans → 51 caractères
- Meta description (140 à 155 caractères) : Simulez la capacité d'emprunt d'un client selon la décision du HCSF : 35 % de taux d'effort assurance comprise, 25 ans (27 avec différé), TAEG et usure. → 152 caractères
- Slug : /outils/capacite-emprunt-hcsf
- H1 : Capacité d'emprunt selon le HCSF : simuler un montant ou vérifier un dossier
- Texte alternatif de l'image (≤ 125 caractères) : Dossier de demande de prêt ouvert sur une table blanche, calculatrice et bloc-notes pour calculer la capacité d'emprunt → 119 caractères

## 2. En bref (encadré en tête, extractible)
- La capacité d'emprunt selon le [HCSF](/glossaire/hcsf) est le montant maximal qui garde le taux d'effort à 35 % au plus des revenus nets avant impôt, assurance comprise, sur 25 ans au plus ([décision D-HCSF-2021-7](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000044178669)).
- La durée peut atteindre 27 ans avec un différé de 24 mois au plus si l'entrée en jouissance du bien est décalée.
- Ces règles s'appliquent aux nouveaux crédits depuis le 1er janvier 2022, date d'entrée en vigueur de la décision.
- Exemple fictif : 4 500 € de revenus mensuels, sans crédit en cours, 3,40 % sur 25 ans et 0,30 % d'assurance donnent 302 700 €.
- Le simulateur compare aussi le [TAEG](/glossaire/taeg) au [taux d'usure](/glossaire/taux-d-usure) du trimestre.

Mis à jour le 15 décembre 2026 · Par Laure, Responsable formation

## 3. Plan
- H1 : Capacité d'emprunt selon le HCSF : simuler un montant ou vérifier un dossier
- En bref
- Bloc outil (Code Embed, voir section 4)
- H2 : Comment se calcule la capacité d'emprunt selon le HCSF ?
  - Tableau 1 : Les 3 contrôles du simulateur
- H2 : Combien peut-on emprunter selon ses revenus ?
  - Tableau 2 : Capacité d'emprunt selon le revenu (exemple fictif)
- H2 : Quels revenus et quelles charges retenir ?
- H2 : Quelle durée maximale pour le prêt ?
- H2 : Depuis quand ces règles s'imposent-elles aux banques ?
- H2 : Pourquoi le simulateur contrôle-t-il aussi le taux d'usure ?
- H2 : Comment augmenter sa capacité d'emprunt en respectant le HCSF ?
  - Tableau 3 : Effet de chaque levier (exemple fictif)
- H2 : Questions fréquentes
- H2 : Sources officielles

## 4. Corps
### Blocs outil (Code Embed Webflow)
```html
<!-- Bloc 1, sous le bandeau : simulateur -->
<div id="edc-hcsf" data-src="https://atceducation33-cmd.github.io/edc-outils/data/usure.json"></div>

<!-- Bloc 2, sous le texte du H2 « Comment se calcule la capacité d'emprunt selon le HCSF ? » : les 4 étapes du calcul -->
<div id="edc-hcsf-calcul"></div>

<!-- Paramètres de la page > avant </body> -->
<link rel="stylesheet" href="https://atceducation33-cmd.github.io/edc-outils/outils.css">
<script src="https://atceducation33-cmd.github.io/edc-outils/finance.js" defer></script>
<script src="https://atceducation33-cmd.github.io/edc-outils/hcsf.js" defer></script>
```
Les fichiers sont servis par GitHub Pages depuis le dépôt edc-outils (même principe que l'outil gel des avoirs). Rien n'est publié avant ton accord.

## Comment se calcule la capacité d'emprunt selon le HCSF ?

La mensualité maximale est égale à 35 % des revenus nets avant impôt, moins les mensualités des crédits en cours. Le capital empruntable est le montant dont la mensualité, intérêts et assurance compris, atteint ce plafond sur la durée choisie. L'outil arrondit à la centaine d'euros inférieure.

**Exemple fictif, étape par étape.** 4 500 € × 35 % = 1 575 € de mensualité maximale. Sans crédit en cours, cette enveloppe reste entière. Sur 25 ans à 3,40 %, avec une assurance de 0,30 % du capital par an, une mensualité de 1 575 € rembourse 302 700 € : c'est la capacité d'emprunt. Le coût total du crédit atteint 172 763 €, intérêts, assurance et 3 000 € de frais compris, pour un TAEG de 4,03 %.

Erreur fréquente : retrancher les crédits en cours des revenus. Ils se déduisent de l'enveloppe de 35 %.

**Vérifier un dossier.** En mode vérification, saisissez le montant du prêt : le simulateur calcule la mensualité, le taux d'effort et le TAEG, puis signale le contrôle qui bloque. Avec les mêmes hypothèses, 320 000 € sur 25 ans coûtent 1 664,88 € par mois, assurance comprise, soit un taux d'effort de 37,0 % : le dossier dépasse 35 %. À 300 000 €, le taux d'effort redescend à 34,7 %.

**Mode d'emploi en 3 étapes**

1. Choisissez le mode : capacité maximale ou vérification d'un dossier.
2. Saisissez revenus, crédits en cours, durée, taux, assurance et frais.
3. Lisez le résultat et les 3 contrôles du tableau 1.

[Bloc outil #edc-hcsf-calcul : les 4 étapes du calcul, mises à jour avec les données saisies.]

[Tableau 1 : voir section 5]

## Combien peut-on emprunter selon ses revenus ?

Avec un taux de 3,40 %, une assurance de 0,30 % et sans crédit en cours, la capacité d'emprunt atteint environ 67 fois le revenu mensuel sur 25 ans et 58 fois sur 20 ans. Avec 3 000 € par mois, on emprunte 201 800 € sur 25 ans ; avec 6 000 €, 403 600 €.

Le tableau 2 donne les montants pour 6 niveaux de revenus. Ils changent avec le taux et l'assurance : refaites le calcul avec les conditions de la banque dans le simulateur, qui affiche aussi la capacité sur 15, 20 et 25 ans.

[Tableau 2 : voir section 5]

## Quels revenus et quelles charges retenir ?

Les revenus sont les revenus nets avant impôt de l'emprunteur et des co-emprunteurs. Les charges regroupent toutes les mensualités de crédit, nouveau prêt compris, intérêts et assurance inclus. Depuis le 1er janvier 2024, un crédit relais dont la quotité ne dépasse pas 80 % est exclu du calcul.

L'[assurance emprunteur](/glossaire/assurance-emprunteur) pèse donc sur la capacité d'emprunt : à 4 500 € de revenus, passer de 0,30 % à 0,15 % du capital par an augmente la capacité de 7 400 € sur 25 ans.

## Quelle durée maximale pour le prêt ?

La durée totale est limitée à 25 ans. Elle peut atteindre 27 ans, avec un différé de 24 mois au plus, si l'entrée en jouissance est décalée : vente en l'état futur d'achèvement, contrat de construction de maison individuelle, contrat de promotion, ou ancien avec travaux d'au moins 10 % du coût total.

Dans le simulateur, cochez « Entrée en jouissance décalée » pour activer la durée de 27 ans. Le différé y est partiel : pendant 24 mois, l'emprunteur paie les intérêts et l'assurance, puis le capital s'amortit sur 25 ans. La capacité d'emprunt reste donc celle d'un prêt de 25 ans.

## Depuis quand ces règles s'imposent-elles aux banques ?

Depuis le 1er janvier 2022, date d'entrée en vigueur de la décision D-HCSF-2021-7 du 29 septembre 2021, pour les nouveaux crédits. Le HCSF l'a ajustée ensuite : depuis le 1er janvier 2024, les travaux d'au moins 10 % ouvrent droit au différé et un relais d'une quotité de 80 % au plus est exclu du taux d'effort.

Ces ajustements figurent dans la décision D-HCSF-2023-6, publiée avec la FAQ du HCSF sur la [page consacrée aux conditions d'octroi des crédits](https://www.economie.gouv.fr/hcsf/mesures/mesure-relative-loctroi-de-credits-immobiliers).

## Pourquoi le simulateur contrôle-t-il aussi le taux d'usure ?

Parce que les deux règles s'additionnent. Un dossier peut respecter 35 % de taux d'effort et 25 ans de durée, puis échouer si son TAEG, frais et assurance compris, dépasse le seuil de l'usure de sa catégorie. L'outil estime le TAEG et le compare au seuil du trimestre.

Pour comparer une offre à toutes les catégories, utilisez l'[outil taux d'usure](/outils/taux-usure).

> Pour aller plus loin : [DCI 7 h solvabilité, usure, HCSF](/formation/formation-dci-7h-solvabilite-usure-hcsf) (voir le prix sur la fiche) ou [formation DCI 7 h](/formation/formation-dci-7h-credit-immobilier-2026) à 79 €. Toutes les offres : [formation DCI](/formation-dci).

## Comment augmenter sa capacité d'emprunt en respectant le HCSF ?

Trois leviers changent le calcul : réduire les crédits en cours, ajouter les revenus d'un co-emprunteur et réduire le coût de l'assurance. Allonger la durée jusqu'à 25 ans augmente aussi le montant, au prix d'un coût total plus élevé. L'apport, lui, ne change pas la capacité : il réduit le montant à emprunter.

Le tableau 3 chiffre chaque levier sur l'exemple fictif. Le plus puissant reste le solde d'un crédit en cours : 250 € de mensualité en moins libèrent 48 100 € de capacité sur 25 ans.

[Tableau 3 : voir section 5]

## Questions fréquentes

[FAQ : voir section 6]

## Sources officielles

- [Décision n° D-HCSF-2021-7 du 29 septembre 2021](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000044178669)
- [HCSF, page « mesure relative à l'octroi de crédits » (décisions D-HCSF-2023-2 et D-HCSF-2023-6, FAQ du 29 janvier 2024)](https://www.economie.gouv.fr/hcsf/mesures/mesure-relative-loctroi-de-credits-immobiliers)
- [Article L. 314-6 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303335)
- [Banque de France, taux d'usure du 4e trimestre 2026](https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q4)

## 5. Tableau(x)
**Tableau 1. Les 3 contrôles du simulateur**

| Contrôle | Règle appliquée | Texte de référence |
|---|---|---|
| Taux d'effort | 35 % au plus des revenus nets avant impôt, intérêts et assurance compris | Décision D-HCSF-2021-7 ; FAQ du HCSF, question 12 |
| Durée | 25 ans au plus ; 27 ans avec un différé de 24 mois au plus si l'entrée en jouissance est décalée | Décision D-HCSF-2021-7 ; décision D-HCSF-2023-6 (travaux d'au moins 10 %) |
| Usure | TAEG inférieur ou égal au seuil de la catégorie du prêt, au moment où il est consenti | Article L. 314-6 du Code de la consommation ; Banque de France, 4e trimestre 2026 |

Source : [décision D-HCSF-2021-7](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000044178669), [page du HCSF sur les conditions d'octroi des crédits](https://www.economie.gouv.fr/hcsf/mesures/mesure-relative-loctroi-de-credits-immobiliers) (décisions D-HCSF-2023-2 et D-HCSF-2023-6, FAQ), [article L. 314-6](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303335), vérifiés le 15 décembre 2026.

**Tableau 2. Capacité d'emprunt selon le revenu (exemple fictif)**

| Revenus nets mensuels avant impôt | Mensualité maximale (35 %) | Capacité sur 20 ans | Capacité sur 25 ans |
|---|---|---|---|
| 2 500 € | 875 € | 145 800 € | 168 100 € |
| 3 000 € | 1 050 € | 175 000 € | 201 800 € |
| 4 000 € | 1 400 € | 233 300 € | 269 000 € |
| 5 000 € | 1 750 € | 291 700 € | 336 300 € |
| 6 000 € | 2 100 € | 350 000 € | 403 600 € |
| 8 000 € | 2 800 € | 466 700 € | 538 100 € |

Hypothèses : aucun crédit en cours, taux nominal fixe de 3,40 %, assurance de 0,30 % du capital par an, montants arrondis à la centaine d'euros inférieure. Calcul du simulateur de L'École des courtiers, le 15 décembre 2026.

**Tableau 3. Effet de chaque levier (exemple fictif)**

| Situation | Mensualité maximale | Capacité d'emprunt | Écart |
|---|---|---|---|
| Référence : 4 500 € de revenus, sans crédit, 25 ans, assurance 0,30 % | 1 575 € | 302 700 € | — |
| Crédit en cours de 250 € par mois | 1 325 € | 254 600 € | −48 100 € |
| Assurance à 0,15 % au lieu de 0,30 % | 1 575 € | 310 100 € | +7 400 € |
| Durée de 20 ans au lieu de 25 | 1 575 € | 262 500 € | −40 200 € |
| Co-emprunteur avec 2 000 € de revenus mensuels | 2 275 € | 437 200 € | +134 500 € |

Hypothèses : taux nominal fixe de 3,40 %, montants arrondis à la centaine d'euros inférieure. Calcul du simulateur de L'École des courtiers, le 15 décembre 2026.

## 6. FAQ (5 questions)
**L'assurance emprunteur compte-t-elle dans le taux d'effort ?**
Oui. Le HCSF précise que les charges d'emprunt comprennent les intérêts et l'assurance. Le simulateur ajoute donc la prime d'assurance, calculée sur le capital emprunté, à la mensualité du crédit avant de la comparer aux 35 % des revenus nets avant impôt.

**Une banque peut-elle prêter au-delà de 35 % ?**
Oui, dans sa marge de flexibilité : 20 % de sa production trimestrielle de nouveaux crédits peut déroger aux critères. Au moins 70 % de cette marge va à l'achat de la résidence principale et au moins 30 % aux primo-accédants.

**Un prêt relais est-il soumis aux règles du HCSF ?**
Non. Les crédits relais, renégociations, rachats de crédit externes et regroupements de crédits sont hors du champ de la décision. Depuis le 1er janvier 2024, un relais dont la quotité ne dépasse pas 80 % est aussi exclu du taux d'effort du prêt principal.

**Le différé d'amortissement compte-t-il dans les 25 ans ?**
Oui, la durée s'apprécie différé compris. Le différé ne permet de dépasser 25 ans, dans la limite de 27 ans, que s'il ne dépasse pas 24 mois et que l'entrée en jouissance du bien est décalée, par exemple dans une vente en l'état futur d'achèvement.

**Le résultat du simulateur engage-t-il la banque ?**
Non. Le simulateur applique les règles du HCSF et le taux d'usure aux données saisies. La banque mène sa propre [évaluation de la solvabilité](/glossaire/evaluation-solvabilite) et fixe ses conditions : taux, assurance, garantie et frais. Le résultat sert à préparer le dossier et à expliquer les règles au client.

## 7. Sources officielles
| # | Texte ou page | URL exacte | Fait appuyé | Vérifié le |
|---|---|---|---|---|
| 1 | Décision n° D-HCSF-2021-7 du 29 septembre 2021 | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000044178669 | 35 % de taux d'effort, 25 ans, différé, marge de flexibilité de 20 %, champ (hors relais, renégociations, rachats externes, regroupements), définition du taux d'effort et des revenus, entrée en vigueur le 1er janvier 2022 (article 5) | 15 décembre 2026 |
| 2 | HCSF, page « mesure relative à l'octroi de crédits » (décisions D-HCSF-2023-2 et D-HCSF-2023-6, FAQ du 29 janvier 2024) | https://www.economie.gouv.fr/hcsf/mesures/mesure-relative-loctroi-de-credits-immobiliers | 70 % résidence principale et 30 % primo-accédants dans la marge ; travaux 10 % ; relais à 80 % exclu du taux d'effort, en vigueur le 1er janvier 2024 ; assurance incluse (FAQ, question 12) | 15 décembre 2026 |
| 3 | Article L. 314-6 du Code de la consommation | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303335 | Seuil de l'usure apprécié au moment où le prêt est consenti | 15 décembre 2026 |
| 4 | Banque de France, taux d'usure du 4e trimestre 2026 | https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q4 | Seuils utilisés pour le contrôle de l'usure | 15 décembre 2026 |

## 8. Maillage interne sortant
| Ancre | URL cible | Emplacement (section) | Obligatoire (§5) ? |
|---|---|---|---|
| HCSF | /glossaire/hcsf | En bref | proposé (fiche glossaire) |
| TAEG | /glossaire/taeg | En bref | proposé |
| taux d'usure | /glossaire/taux-d-usure | En bref | proposé |
| assurance emprunteur | /glossaire/assurance-emprunteur | H2 « Quels revenus et quelles charges retenir ? » | proposé |
| outil taux d'usure | /outils/taux-usure | H2 « Pourquoi le simulateur contrôle-t-il aussi le taux d'usure ? » | proposé (outil frère) |
| évaluation de la solvabilité | /glossaire/evaluation-solvabilite | FAQ 5 | proposé |
| DCI 7 h solvabilité, usure, HCSF | /formation/formation-dci-7h-solvabilite-usure-hcsf | encadré « Pour aller plus loin » | proposé (CTA principal) |
| formation DCI 7 h | /formation/formation-dci-7h-credit-immobilier-2026 | encadré « Pour aller plus loin » | proposé (CTA secondaire) |
| formation DCI | /formation-dci | encadré « Pour aller plus loin » | proposé |
- Lien POP : aucun
- Liens à ajouter plus tard (pages non publiées) : /outils (hub) ; /articles/devenir-courtier-en-credit (page 2 du programme) : lien vers ce simulateur dans l'étape « mandats bancaires »
- Liens entrants à créer :
  - depuis /glossaire/hcsf, ancre « simuler une capacité d'emprunt selon les règles du HCSF »
  - depuis /glossaire/evaluation-solvabilite, ancre « simulateur de capacité d'emprunt HCSF »
  - depuis /glossaire/assurance-emprunteur, ancre « mesurer le poids de l'assurance dans le taux d'effort »
  - depuis /formation/formation-dci-7h-solvabilite-usure-hcsf, ancre « outil gratuit : capacité d'emprunt HCSF »
  - depuis /outils/taux-usure, ancre « simulateur de capacité d'emprunt HCSF »

## 9. CTA
- CTA principal : DCI 7 h solvabilité, usure, HCSF : voir la fiche → /formation/formation-dci-7h-solvabilite-usure-hcsf · prix affiché : aucun (voir le prix sur la fiche)
- CTA secondaire : Formation DCI 7 h : 79 € → /formation/formation-dci-7h-credit-immobilier-2026 · prix affiché : 79 € (grille du 8 décembre 2026)
- Emplacements : CTA principal dans la carte de la colonne de droite (maquette) et dans le bandeau de fin de page ; CTA secondaire dans l'encadré « Pour aller plus loin ».

## 10. JSON-LD (prêt à coller dans Webflow)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": "https://www.ecoledescourtiers.fr/outils/capacite-emprunt-hcsf#article",
      "headline": "Capacité d'emprunt selon le HCSF : simuler un montant ou vérifier un dossier",
      "description": "Simulez la capacité d'emprunt d'un client selon la décision du HCSF : 35 % de taux d'effort assurance comprise, 25 ans (27 avec différé), TAEG et usure.",
      "inLanguage": "fr-FR",
      "datePublished": "2026-12-15",
      "dateModified": "2026-12-15",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.ecoledescourtiers.fr/outils/capacite-emprunt-hcsf"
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
          "name": "Capacité d'emprunt"
        },
        {
          "@type": "Thing",
          "name": "Haut Conseil de stabilité financière"
        }
      ],
      "citation": [
        "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000044178669",
        "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303335",
        "https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q4"
      ]
    },
    {
      "@type": "WebApplication",
      "@id": "https://www.ecoledescourtiers.fr/outils/capacite-emprunt-hcsf#outil",
      "name": "Simulateur de capacité d'emprunt HCSF",
      "description": "Calcule la capacité d'emprunt ou le taux d'effort d'un dossier selon la décision du HCSF (35 %, 25 ans, différé) et compare le TAEG estimé au seuil de l'usure.",
      "url": "https://www.ecoledescourtiers.fr/outils/capacite-emprunt-hcsf",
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
      "@id": "https://www.ecoledescourtiers.fr/outils/capacite-emprunt-hcsf#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "L'assurance emprunteur compte-t-elle dans le taux d'effort ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Oui. Le HCSF précise que les charges d'emprunt comprennent les intérêts et l'assurance. Le simulateur ajoute donc la prime d'assurance, calculée sur le capital emprunté, à la mensualité du crédit avant de la comparer aux 35 % des revenus nets avant impôt."
          }
        },
        {
          "@type": "Question",
          "name": "Une banque peut-elle prêter au-delà de 35 % ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Oui, dans sa marge de flexibilité : 20 % de sa production trimestrielle de nouveaux crédits peut déroger aux critères. Au moins 70 % de cette marge va à l'achat de la résidence principale et au moins 30 % aux primo-accédants."
          }
        },
        {
          "@type": "Question",
          "name": "Un prêt relais est-il soumis aux règles du HCSF ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Non. Les crédits relais, renégociations, rachats de crédit externes et regroupements de crédits sont hors du champ de la décision. Depuis le 1er janvier 2024, un relais dont la quotité ne dépasse pas 80 % est aussi exclu du taux d'effort du prêt principal."
          }
        },
        {
          "@type": "Question",
          "name": "Le différé d'amortissement compte-t-il dans les 25 ans ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Oui, la durée s'apprécie différé compris. Le différé ne permet de dépasser 25 ans, dans la limite de 27 ans, que s'il ne dépasse pas 24 mois et que l'entrée en jouissance du bien est décalée, par exemple dans une vente en l'état futur d'achèvement."
          }
        },
        {
          "@type": "Question",
          "name": "Le résultat du simulateur engage-t-il la banque ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Non. Le simulateur applique les règles du HCSF et le taux d'usure aux données saisies. La banque mène sa propre évaluation de la solvabilité et fixe ses conditions : taux, assurance, garantie et frais. Le résultat sert à préparer le dossier et à expliquer les règles au client."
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
          "name": "Capacité d'emprunt HCSF",
          "item": "https://www.ecoledescourtiers.fr/outils/capacite-emprunt-hcsf"
        }
      ]
    }
  ]
}
</script>
```
Avant collage : remplacer `[chemin image après upload]` et, si la page sort plus tard, `datePublished` et `dateModified` par la date de mise en ligne (identique à la ligne « Mis à jour le »). Le niveau « Outils » du fil d'Ariane suppose que le hub /outils existe : sinon, le retirer.

## 11. Prompt d'image
Photo réaliste, format 16:9 (1600x900). Sujet : un dossier de demande de prêt en cours de montage. Détails visibles : chemise cartonnée bleu pétrole ouverte, trois feuillets de relevés empilés et décalés, bloc-notes avec une division posée à la main, calculatrice blanche, trombones. Cadrage : vue de dessus. Décor : table blanche mate. Lumière : lampe de bureau chaude, fin d'après-midi. Palette : bleu pétrole, blanc, beige. Personnes : aucune. Style : photographie éditoriale, nette, sans filtre. Exclure : texte lisible, logos, marques, maisons, immeubles, clés, éléments abstraits, mains déformées.

Texte alternatif : Dossier de demande de prêt ouvert sur une table blanche, calculatrice et bloc-notes pour calculer la capacité d'emprunt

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
- ☑ Title de 51 caractères, mot-clé au début.
- ☑ Meta description de 152 caractères, avec chiffres.
- ☑ Slug sans année.
- ☑ Un seul H1, différent du title, avec le mot-clé principal.
- ☑ H2 en questions, réponse directe de 40 à 60 mots sous chacun (contrôle automatique).
- ☑ Longueur : 1233 mots (En bref, corps et FAQ), plus les blocs outil. Au-delà des 400 à 700 mots du §7 pour un outil, à ta demande du 15 décembre 2026 (« plus de contenu SEO »).
- ☑ 3 tableaux, chacun avec sa source dessous.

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
