# Livrable — Outil taux d'usure et vérificateur de TAEG — /outils/taux-usure

## 0. Fiche d'identité
- Page n° : 6 (liste du skill, §5) · Type : outil · Cluster : C3 / C10
- Requête principale : taux d'usure (fort, est.)
- Requêtes secondaires : taux d'usure 1er trimestre 2027, taux d'usure janvier 2027, taux d'usure crédit consommation, taux d'usure prêt 20 ans, calcul taux d'usure, mon TAEG est-il sous l'usure, historique taux d'usure, frais de courtage TAEG
- Intention : information (pic de recherche à chaque changement de trimestre)
- Volumes : Semrush n'a plus d'unités API sur le compte (vérifié le 15 décembre 2026) : niveaux estimés (« est. »). SERP observée avec un moteur non géolocalisé en France.
- Points bloquants :
  - Version du 1er trimestre 2027 : textes à mettre en ligne dans Webflow le 1er janvier 2027, pas avant (les seuils du 4e trimestre 2026 s'appliquent jusqu'au 31 décembre).
  - Mise en ligne du code sur GitHub Pages (dépôt edc-outils) et intégration Webflow : en attente de ton accord.
  - Données : crédit à la consommation et historique depuis 2005 lus en direct dans le jeu data.gouv.fr « Seuils de l'usure » ; prêts DCI, personnes morales et professionnels repris des tableaux de la Banque de France (absents de ce jeu). Le jeu indique encore un plafond de 75 000 € pour le 1er octobre 2026 : l'outil applique 100 000 € à partir du 20 novembre 2026.
  - Longueur : environ 1 450 mots, au-delà des 400 à 700 mots prévus pour un outil (§7), à ta demande du 15 décembre 2026 (« plus de contenu SEO »).
- À mettre à jour à chaque changement de données : En bref (phrases 2, 4 et 5), réponses des H2 1, 4 et 5, tableaux 1 et 3, FAQ 4, `dateModified` du JSON-LD, ligne « Mis à jour le ».
- Date de rédaction : 15 décembre 2026 · Auteur affiché : Laure, Responsable formation

## 1. Métadonnées
- Title (≤ 60 caractères, espaces compris) : Taux d'usure : seuils du trimestre et vérificateur de TAEG → 58 caractères
- Meta description (140 à 155 caractères) : Taux d'usure en vigueur par catégorie, historique depuis 2005 et vérification gratuite d'un TAEG à la date du prêt, d'après la Banque de France. → 144 caractères
- Slug : /outils/taux-usure
- H1 : Taux d'usure : le seuil en vigueur et la vérification de votre TAEG
- Texte alternatif de l'image (≤ 125 caractères) : Offre de prêt et calculatrice sur un bureau, un stylo entoure le TAEG à comparer au taux d'usure → 96 caractères

## 2. En bref (encadré en tête, extractible)
- Le [taux d'usure](/glossaire/taux-d-usure) est le [TAEG](/glossaire/taeg) maximal autorisé : le taux effectif moyen du trimestre précédent augmenté d'un tiers ([article L. 314-6 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303335)).
- Au 1er trimestre 2027, il atteint 5,53 % pour un prêt [DCI](/glossaire/dci) à taux fixe de 20 ans et plus, et 8,63 % pour un crédit à la consommation de plus de 6 000 €.
- Le seuil retenu est celui de la catégorie du prêt en vigueur au moment où le prêt est consenti.
- Les locations avec option d'achat ont leur propre seuil depuis le 20 novembre 2026 : 11,68 %.
- Pour un crédit à la consommation de 3 000 € au plus, le seuil de 23,84 % est le plus élevé depuis l'entrée en vigueur des tranches actuelles, en avril 2013.

Mis à jour le 1er janvier 2027 · Par Laure, Responsable formation

## 3. Plan
- H1 : Taux d'usure : le seuil en vigueur et la vérification de votre TAEG
- En bref
- Bloc outil (Code Embed, voir section 4)
- H2 : Quel est le taux d'usure en vigueur ?
  - Tableau 1 : Seuils de l'usure du 1er trimestre 2027, toutes catégories
- H2 : Comment vérifier qu'un TAEG respecte le taux d'usure ?
  - Tableau 2 : Ce que chaque composante ajoute au TAEG (exemple fictif)
- H2 : Quels frais entrent dans le TAEG ?
- H2 : Comment le taux d'usure est-il calculé ?
- H2 : Comment le taux d'usure a-t-il évolué depuis 2005 ?
  - Tableau 3 : Seuils de l'usure du crédit à la consommation depuis 2014
- H2 : Que faire si le TAEG dépasse le seuil ?
- H2 : Que risque-t-on en cas de prêt usuraire ?
- H2 : Questions fréquentes
- H2 : Sources officielles

## 4. Corps
### Blocs outil (Code Embed Webflow)
```html
<!-- Bandeau : ajouter les attributs personnalisés aux textes existants (le script met les valeurs à jour) -->
<!-- data-edc-seuil="dci_fixe_20plus" | data-edc-seuil="conso_plus6000" | data-edc-seuil="conso_loa" | data-edc-periode | data-edc-trimestre -->

<!-- Bloc 1, sous le bandeau : vérificateur -->
<div id="edc-usure" data-src="https://atceducation33-cmd.github.io/edc-outils/data/usure.json"></div>

<!-- Bloc 2, sous le H2 « Quel est le taux d'usure en vigueur ? » : tableau 1 statique dedans, remplacé par les onglets -->
<div id="edc-usure-seuils">[tableau 1 en HTML]</div>

<!-- Bloc 3, sous le H2 « Comment le taux d'usure a-t-il évolué depuis 2005 ? » : tableau 3 statique dedans, remplacé par le graphique -->
<div id="edc-usure-histo">[tableau 3 en HTML]</div>

<!-- Paramètres de la page > avant </body> -->
<link rel="stylesheet" href="https://atceducation33-cmd.github.io/edc-outils/outils.css">
<script src="https://atceducation33-cmd.github.io/edc-outils/finance.js" defer></script>
<script src="https://atceducation33-cmd.github.io/edc-outils/usure.js" defer></script>
```
Les fichiers sont servis par GitHub Pages depuis le dépôt edc-outils (même principe que l'outil gel des avoirs). Rien n'est publié avant ton accord.

## Quel est le taux d'usure en vigueur ?

Du 1er janvier au 31 mars 2027, le seuil va de 4,13 % pour un prêt DCI à taux fixe de moins de 10 ans à 23,84 % pour un crédit à la consommation de 3 000 € au plus. Le tableau 1 reprend les 16 catégories publiées par la Banque de France, avec leur variation sur un trimestre.

Trois critères fixent la catégorie : la nature du prêt (DCI, crédit à la consommation, prêt à une personne morale), sa durée et son type de taux pour un prêt DCI, son montant pour un crédit à la consommation. Les seuils du 2e trimestre 2027 s'appliqueront à partir du 1er avril 2027 : la page est mise à jour à chaque trimestre.

[Bloc outil #edc-usure-seuils : le tableau 1 statique est placé dans le bloc ; le script le remplace par la version à onglets.]

[Tableau 1 : voir section 5]

## Comment vérifier qu'un TAEG respecte le taux d'usure ?

Comparez le TAEG de l'offre au seuil de sa catégorie en vigueur à la date où le prêt est consenti. S'il est supérieur, le prêt est usuraire et ne peut pas être accordé. L'outil fait la comparaison et chiffre la marge ou le dépassement.

**Mode d'emploi en 3 étapes**

1. Choisissez le type de prêt, puis la durée et le type de taux, ou le montant.
2. Saisissez la date de l'offre et le TAEG, ou estimez le TAEG à partir du capital, du taux, de l'assurance et des frais.
3. Lisez le verdict : marge ou dépassement en points, catégorie retenue et lien vers l'avis au Journal officiel.

**Exemple fictif.** Un prêt DCI de 250 000 € sur 25 ans à 3,60 %, avec une assurance de 0,30 % du capital par an et 3 000 € de frais de dossier et de garantie, coûte 1 327,51 € par mois, assurance comprise. Son TAEG atteint 4,25 % : il reste sous le seuil de 5,53 %, avec une marge de 1,28 point. Le tableau 2 montre ce que chaque composante ajoute au taux nominal. Même sans frais, le TAEG dépasse le taux nominal, car il est calculé de façon actuarielle ([article R. 314-3 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807608)).

[Tableau 2 : voir section 5]

## Quels frais entrent dans le TAEG ?

Le TAEG ajoute aux intérêts les frais, commissions et rémunérations qui conditionnent l'octroi du crédit ou ses conditions annoncées : frais de dossier, frais de garantie, assurance exigée et frais payés à un intermédiaire intervenu dans l'octroi du prêt (articles L. 314-1 et R. 314-4 du Code de la consommation).

Pour un courtier, la conséquence est directe : sa [rémunération](/glossaire/remuneration-intermediaire), lorsqu'elle est nécessaire pour obtenir le prêt, entre dans le TAEG et peut le faire passer au-dessus du seuil ([article R. 314-4](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807610)). Dans l'estimateur de l'outil, ajoutez-la aux frais. À l'inverse, les taxes et frais d'acte notarié liés à l'acquisition ne sont pas compris dans le TAEG ([article R. 314-5](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807612)).

## Comment le taux d'usure est-il calculé ?

Chaque trimestre, la Banque de France relève le taux effectif moyen pratiqué par les prêteurs dans chaque catégorie de prêt. Le seuil du trimestre suivant est égal à ce taux moyen augmenté d'un tiers. Exemple : 4,15 % au 4e trimestre 2026 donne 5,53 % au 1er trimestre 2027.

Le calcul se fait catégorie par catégorie, et les seuils sont publiés au Journal officiel à la fin du trimestre qui précède leur entrée en vigueur. Côté prêts DCI, le seuil des prêts à taux fixe de 20 ans et plus a progressé à chaque trimestre depuis fin 2025 : 5,09 %, 5,13 %, 5,19 %, 5,29 %, 5,40 %, puis 5,53 %.

## Comment le taux d'usure a-t-il évolué depuis 2005 ?

Pour un crédit à la consommation de plus de 6 000 €, le seuil est passé de 11,48 % en avril 2013 à 4,93 % de janvier à septembre 2022, puis il est remonté à 8,63 % en janvier 2027. Pour 3 000 € au plus, il atteint 23,84 %, son plus haut niveau depuis avril 2013.

Entre plus de 3 000 € et 6 000 €, le seuil a suivi la même courbe : 16,25 % en avril 2013, 9,80 % en janvier 2022 et 15,73 % en janvier 2027. Le graphique de l'outil trace les 3 tranches depuis avril 2013, date de leur entrée en vigueur, et le tableau complet remonte au 1er janvier 2005. De février à décembre 2023, les seuils ont été révisés chaque mois ; le rythme trimestriel a repris le 1er janvier 2024. Ces données proviennent du jeu [« Seuils de l'usure »](https://www.data.gouv.fr/datasets/seuils-de-lusure) publié sur data.gouv.fr.

[Bloc outil #edc-usure-histo : le tableau 3 statique est placé dans le bloc ; le script le remplace par le graphique et le tableau complet.]

[Tableau 3 : voir section 5]

## Que faire si le TAEG dépasse le seuil ?

L'offre ne peut pas être émise à ces conditions. Les leviers portent sur les composantes du TAEG : frais de dossier et de garantie, assurance emprunteur, taux nominal. Une autre durée peut changer la catégorie du prêt, donc le seuil. Le seuil du trimestre suivant peut aussi évoluer.

**Exemple fictif.** Le prêt de 250 000 € de l'exemple, remboursé sur 19 ans, relève de la catégorie « 10 ans à moins de 20 ans », dont le seuil est de 4,73 %. Avec les mêmes taux et frais, son TAEG est de 4,31 % : la marge tombe à 0,42 point. Sur 20 ans, le TAEG de 4,30 % se compare au seuil de 5,53 %, soit une marge de 1,23 point.

Ce contrôle s'ajoute aux règles du [HCSF](/glossaire/hcsf) et à l'[évaluation de la solvabilité](/glossaire/evaluation-solvabilite) : testez-les ensemble avec le [simulateur de capacité d'emprunt HCSF](/outils/capacite-emprunt-hcsf).

> Pour aller plus loin : [DCI 7 h solvabilité, usure, HCSF](/formation/formation-dci-7h-solvabilite-usure-hcsf) (voir le prix sur la fiche) ou [formation DCI 7 h](/formation/formation-dci-7h-credit-immobilier-2026) à 79 €. Toutes les offres : [formation DCI](/formation-dci).

## Que risque-t-on en cas de prêt usuraire ?

Sur le plan civil, les sommes perçues au-delà du seuil s'imputent de plein droit sur les intérêts normaux échus, puis sur le capital (article L. 341-48). Sur le plan pénal, consentir un prêt usuraire ou apporter son concours à son obtention ou à son octroi est puni de 2 ans d'emprisonnement et de 300 000 € d'amende (article L. 341-50).

Le texte pénal ne vise donc pas seulement le prêteur : un [IOBSP](/glossaire/iobsp) qui apporte son concours à l'obtention d'un prêt usuraire entre dans son champ ([article L. 341-50 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032302978)). La sanction civile figure à l'[article L. 341-48](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032302966). Vérifier le TAEG avant de transmettre une offre au client fait partie des contrôles de base du dossier.

## Questions fréquentes

[FAQ : voir section 6]

## Sources officielles

- [Article L. 314-6 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303335)
- [Article L. 314-1 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303351)
- [Article R. 314-3 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807608)
- [Article R. 314-4 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807610)
- [Article R. 314-5 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807612)
- [Article L. 341-48 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032302966)
- [Article L. 341-50 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032302978)
- [Avis relatif à l'usure, seuils applicables au 1er janvier 2027 (Journal officiel du 27 décembre 2026)](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000055348761)
- [Banque de France, taux d'usure du 4e trimestre 2026](https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q4)
- [Banque de France, taux d'usure des 3e, 2e et 1er trimestres 2026 et du 4e trimestre 2025](https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q3)
- [data.gouv.fr, jeu de données « Seuils de l'usure »](https://www.data.gouv.fr/datasets/seuils-de-lusure)
- [economie.gouv.fr, Le taux d'usure](https://www.economie.gouv.fr/particuliers/taux-usure)

## 5. Tableau(x)
**Tableau 1. Seuils de l'usure du 1er trimestre 2027, toutes catégories**

| Catégorie | Seuil de l'usure | Taux effectif moyen du 4e trimestre 2026 | Variation sur un trimestre |
|---|---|---|---|
| **Prêts DCI aux particuliers** | | | |
| Taux fixe, durée inférieure à 10 ans | 4,13 % | 3,10 % | +0,04 point |
| Taux fixe, de 10 ans à moins de 20 ans | 4,73 % | 3,55 % | +0,05 point |
| Taux fixe, 20 ans et plus | 5,53 % | 4,15 % | +0,13 point |
| Taux variable | 5,76 % | 4,32 % | +0,24 point |
| Prêts relais | 6,64 % | 4,98 % | +0,15 point |
| **Crédit à la consommation** | | | |
| 3 000 € au plus | 23,84 % | 17,88 % | +0,24 point |
| De plus de 3 000 € à 6 000 € | 15,73 % | 11,80 % | −0,03 point |
| Plus de 6 000 € | 8,63 % | 6,47 % | +0,07 point |
| Locations avec option d'achat (depuis le 20 novembre 2026) | 11,68 % | 8,76 % | +0,69 point |
| **Personnes morales sans activité professionnelle** | | | |
| Taux fixe, de 2 ans à moins de 10 ans | 6,29 % | 4,72 % | +0,33 point |
| Taux fixe, de 10 ans à moins de 20 ans | 6,09 % | 4,57 % | +0,16 point |
| Taux fixe, 20 ans et plus | 5,99 % | 4,49 % | +0,16 point |
| Taux variable, durée initiale supérieure à 2 ans | 6,47 % | 4,85 % | +0,30 point |
| Découverts en compte | 19,24 % | 14,43 % | +0,16 point |
| Autres prêts, durée initiale de 2 ans au plus | 6,53 % | 4,90 % | −0,26 point |
| **Professionnels et entreprises** | | | |
| Découverts en compte | 19,24 % | 14,43 % | +0,16 point |

Source : [avis au Journal officiel du 27 décembre 2026](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000055348761) et [Banque de France, taux d'usure du 4e trimestre 2026](https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q4), vérifiés le 29 décembre 2026. Prêts DCI : inclut les prêts pour travaux de plus de 100 000 € depuis le 20 novembre 2026 (75 000 € auparavant). Professionnels et entreprises : le tableau ne fixe un seuil que pour les découverts en compte.

**Tableau 2. Ce que chaque composante ajoute au TAEG (exemple fictif)**

| Éléments pris en compte | Mensualité | TAEG |
|---|---|---|
| Intérêts seuls, taux nominal de 3,60 % sur 25 ans | 1 265,01 € | 3,66 % |
| Intérêts et assurance de 0,30 % du capital par an | 1 327,51 € | 4,13 % |
| Intérêts, assurance et 3 000 € de frais de dossier et de garantie | 1 327,51 € | 4,25 % |

Source : calcul de L'École des courtiers avec le vérificateur de l'outil, méthode actuarielle de l'[article R. 314-3 du Code de la consommation](https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807608), le 15 décembre 2026. Prêt de 250 000 € ; seuil applicable au 1er trimestre 2027 : 5,53 %.

**Tableau 3. Seuils de l'usure du crédit à la consommation depuis 2014**

| Date d'effet | 3 000 € au plus | De plus de 3 000 € à 6 000 € | Plus de 6 000 € |
|---|---|---|---|
| 1er janvier 2014 | 20,23 % | 15,12 % | 10,35 % |
| 1er janvier 2015 | 20,25 % | 14,37 % | 9,21 % |
| 1er janvier 2016 | 19,99 % | 13,25 % | 7,61 % |
| 1er janvier 2017 | 19,96 % | 13,25 % | 6,65 % |
| 1er janvier 2018 | 20,88 % | 12,87 % | 5,85 % |
| 1er janvier 2019 | 21,20 % | 12,49 % | 5,96 % |
| 1er janvier 2020 | 21,07 % | 11,75 % | 5,71 % |
| 1er janvier 2021 | 21,16 % | 9,97 % | 5,07 % |
| 1er janvier 2022 | 21,17 % | 9,80 % | 4,93 % |
| 1er janvier 2023 | 21,04 % | 10,55 % | 5,79 % |
| 1er janvier 2024 | 22,00 % | 12,93 % | 7,35 % |
| 1er janvier 2025 | 22,93 % | 15,16 % | 8,51 % |
| 1er janvier 2026 | 23,56 % | 15,87 % | 8,67 % |
| 1er janvier 2027 | 23,84 % | 15,73 % | 8,63 % |

Source : jeu de données [« Seuils de l'usure »](https://www.data.gouv.fr/datasets/seuils-de-lusure), data.gouv.fr (fichier seuils.json, toutes les dates d'effet depuis le 1er janvier 2005), vérifié le 15 décembre 2026. L'outil affiche l'historique complet, trimestre par trimestre, avec le lien vers l'avis au Journal officiel de chaque date.

## 6. FAQ (5 questions)
**Le taux d'usure s'applique-t-il au taux nominal ou au TAEG ?**
Au TAEG. Le seuil se compare au taux effectif global, qui ajoute aux intérêts les frais, commissions et rémunérations exigés pour obtenir le crédit. Un taux nominal bas peut donc donner un TAEG au-dessus du seuil quand les frais ou l'assurance pèsent lourd.

**Quand le taux d'usure change-t-il ?**
Chaque trimestre civil : au 1er janvier, au 1er avril, au 1er juillet et au 1er octobre. Les seuils sont publiés au Journal officiel à la fin du trimestre précédent. L'outil indique leur période de validité et signale quand un nouveau trimestre a commencé.

**Quel seuil retenir pour un prêt destiné à des travaux ?**
Tout dépend du montant emprunté. Depuis le 20 novembre 2026, un prêt pour travaux de plus de 100 000 € suit les seuils des prêts DCI ; en dessous, ceux du crédit à la consommation. Avant cette date, le palier était de 75 000 €.

**Le taux d'usure concerne-t-il les prêts aux professionnels ?**
En partie. Pour les personnes qui empruntent pour leur activité professionnelle, le tableau de la Banque de France ne fixe un seuil que pour les découverts en compte : 19,24 % au 1er trimestre 2027. Les personnes morales sans activité professionnelle ont leurs propres catégories.

**Où trouver la source officielle des seuils ?**
Au Journal officiel et sur le site de la Banque de France, qui publie chaque trimestre le tableau des taux d'usure. L'outil reprend ces tableaux sur 5 trimestres, lit le jeu « Seuils de l'usure » de data.gouv.fr pour le crédit à la consommation depuis 2005 et renvoie vers l'avis au Journal officiel de chaque date.

Sous la FAQ 3, ajouter le lien : « Le détail des changements du 20 novembre 2026 : [ce qui change pour le crédit à la consommation](/articles/credit-consommation-ce-qui-change-20-novembre-2026) ».

## 7. Sources officielles
| # | Texte ou page | URL exacte | Fait appuyé | Vérifié le |
|---|---|---|---|---|
| 1 | Article L. 314-6 du Code de la consommation | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303335 | Définition du prêt usuraire : taux effectif moyen du trimestre précédent augmenté d'un tiers, apprécié au moment où le prêt est consenti ; palier de 100 000 € pour les travaux | 15 décembre 2026 |
| 2 | Article L. 314-1 du Code de la consommation | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303351 | Composition du TAEG : intérêts, frais, commissions et rémunérations qui conditionnent l'octroi du crédit | 15 décembre 2026 |
| 3 | Article R. 314-3 du Code de la consommation | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807608 | TAEG calculé actuariellement (méthode des intérêts composés) | 15 décembre 2026 |
| 4 | Article R. 314-4 du Code de la consommation | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807610 | Frais compris dans le TAEG lorsqu'ils sont nécessaires pour obtenir le crédit : frais de dossier, frais payés ou dus aux intermédiaires intervenus dans l'octroi du prêt | 15 décembre 2026 |
| 5 | Article R. 314-5 du Code de la consommation | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807612 | Taxes et frais d'acte notarié liés à l'acquisition exclus du TAEG | 15 décembre 2026 |
| 6 | Article L. 341-48 du Code de la consommation | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032302966 | Sanction civile : imputation de plein droit des perceptions excessives sur les intérêts normaux échus, puis sur le capital | 15 décembre 2026 |
| 7 | Article L. 341-50 du Code de la consommation | https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032302978 | Sanction pénale : 2 ans d'emprisonnement et 300 000 € d'amende, y compris pour qui apporte son concours à l'obtention ou à l'octroi d'un prêt usuraire | 15 décembre 2026 |
| 8 bis | Avis relatif à l'usure, Journal officiel du 27 décembre 2026 | https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000055348761 | 16 seuils applicables au 1er janvier 2027 et taux effectifs moyens | 29 décembre 2026 |
| 8 | Banque de France, taux d'usure du 4e trimestre 2026 | https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q4 | Seuils et taux effectifs moyens, mise en ligne le 28 septembre 2026, seuil des locations avec option d'achat au 20 novembre 2026, palier de 75 000 € puis 100 000 €, découverts des professionnels | 15 décembre 2026 |
| 9 | Banque de France, taux d'usure des 3e, 2e et 1er trimestres 2026 et du 4e trimestre 2025 | https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q3 | Variation sur un trimestre et évolution des seuils DCI sur 5 trimestres (pages -2026-q3, -2026-q2, -2026-q1, -2025-q4) | 15 décembre 2026 |
| 10 | data.gouv.fr, jeu de données « Seuils de l'usure » | https://www.data.gouv.fr/datasets/seuils-de-lusure | Seuils du crédit à la consommation à chaque date d'effet depuis le 1er janvier 2005, tranches actuelles depuis avril 2013, révisions mensuelles de février à décembre 2023, liens vers les avis au Journal officiel | 15 décembre 2026 |
| 11 | economie.gouv.fr, Le taux d'usure | https://www.economie.gouv.fr/particuliers/taux-usure | Publication des seuils au Journal officiel à la fin de chaque trimestre pour le trimestre suivant | 15 décembre 2026 |

## 8. Maillage interne sortant
| Ancre | URL cible | Emplacement (section) | Obligatoire (§5) ? |
|---|---|---|---|
| taux d'usure | /glossaire/taux-d-usure | En bref | oui |
| TAEG | /glossaire/taeg | En bref | non (fiche glossaire existante) |
| DCI | /glossaire/dci | En bref | non (premier sigle) |
| rémunération | /glossaire/remuneration-intermediaire | H2 « Quels frais entrent dans le TAEG ? » | non (fiche glossaire existante) |
| HCSF | /glossaire/hcsf | H2 « Que faire si le TAEG dépasse le seuil ? » | oui |
| évaluation de la solvabilité | /glossaire/evaluation-solvabilite | même section | oui |
| simulateur de capacité d'emprunt HCSF | /outils/capacite-emprunt-hcsf | même section | non (outil frère, publié le même jour) |
| DCI 7 h solvabilité, usure, HCSF | /formation/formation-dci-7h-solvabilite-usure-hcsf | encadré « Pour aller plus loin » | oui |
| formation DCI 7 h | /formation/formation-dci-7h-credit-immobilier-2026 | encadré « Pour aller plus loin » | oui (CTA) |
| formation DCI | /formation-dci | encadré « Pour aller plus loin » | oui |
| IOBSP | /glossaire/iobsp | H2 « Que risque-t-on en cas de prêt usuraire ? » | non (premier sigle) |
| ce qui change pour le crédit à la consommation | /articles/credit-consommation-ce-qui-change-20-novembre-2026 | FAQ 3 | oui |
- Lien POP : aucun
- Liens à ajouter plus tard (pages non publiées) : /outils (hub) : à créer, il compte désormais 4 outils ; /articles/calendrier-reglementaire-2027-intermediaires (page 11 du programme) : lien vers cet outil pour les dates trimestrielles
- Liens entrants à créer :
  - depuis /glossaire/taux-d-usure, ancre « vérifier un TAEG avec l'outil taux d'usure »
  - depuis /glossaire/taeg, ancre « comparer un TAEG au taux d'usure du trimestre »
  - depuis /formation/formation-dci-7h-solvabilite-usure-hcsf, ancre « outil gratuit : taux d'usure du trimestre »
  - depuis /articles/credit-consommation-ce-qui-change-20-novembre-2026, ancre « seuils de l'usure en vigueur, y compris la location avec option d'achat »
  - depuis /formation-dci, ancre « taux d'usure du trimestre et vérificateur de TAEG »
  - depuis /outils/gel-des-avoirs, ancre « autres outils gratuits : taux d'usure »

## 9. CTA
- CTA principal : Formation DCI 7 h : 79 € → /formation/formation-dci-7h-credit-immobilier-2026 · prix affiché : 79 € (grille du 8 décembre 2026)
- CTA secondaire : DCI 7 h solvabilité, usure, HCSF : voir la fiche → /formation/formation-dci-7h-solvabilite-usure-hcsf · prix affiché : aucun (voir le prix sur la fiche)
- Emplacements : CTA principal dans la carte de la colonne de droite (maquette) et dans le bandeau de fin de page ; CTA secondaire dans l'encadré « Pour aller plus loin ».

## 10. JSON-LD (prêt à coller dans Webflow)
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Article",
      "@id": "https://www.ecoledescourtiers.fr/outils/taux-usure#article",
      "headline": "Taux d'usure : le seuil en vigueur et la vérification de votre TAEG",
      "description": "Taux d'usure en vigueur par catégorie, historique depuis 2005 et vérification gratuite d'un TAEG à la date du prêt, d'après la Banque de France.",
      "inLanguage": "fr-FR",
      "datePublished": "2026-12-15",
      "dateModified": "2027-01-01",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.ecoledescourtiers.fr/outils/taux-usure"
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
          "name": "Taux d'usure"
        },
        {
          "@type": "Thing",
          "name": "Taux annuel effectif global"
        }
      ],
      "citation": [
        "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303335",
        "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032303351",
        "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032807610",
        "https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032302978",
        "https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-2026-q4",
        "https://www.data.gouv.fr/datasets/seuils-de-lusure"
      ]
    },
    {
      "@type": "WebApplication",
      "@id": "https://www.ecoledescourtiers.fr/outils/taux-usure#outil",
      "name": "Vérificateur de TAEG et taux d'usure",
      "description": "Compare un TAEG au seuil de l'usure de sa catégorie à la date du prêt, affiche les seuils de la Banque de France et l'historique du crédit à la consommation depuis 2005 (data.gouv.fr).",
      "url": "https://www.ecoledescourtiers.fr/outils/taux-usure",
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
      "@id": "https://www.ecoledescourtiers.fr/outils/taux-usure#faq",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Le taux d'usure s'applique-t-il au taux nominal ou au TAEG ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Au TAEG. Le seuil se compare au taux effectif global, qui ajoute aux intérêts les frais, commissions et rémunérations exigés pour obtenir le crédit. Un taux nominal bas peut donc donner un TAEG au-dessus du seuil quand les frais ou l'assurance pèsent lourd."
          }
        },
        {
          "@type": "Question",
          "name": "Quand le taux d'usure change-t-il ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Chaque trimestre civil : au 1er janvier, au 1er avril, au 1er juillet et au 1er octobre. Les seuils sont publiés au Journal officiel à la fin du trimestre précédent. L'outil indique leur période de validité et signale quand un nouveau trimestre a commencé."
          }
        },
        {
          "@type": "Question",
          "name": "Quel seuil retenir pour un prêt destiné à des travaux ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Tout dépend du montant emprunté. Depuis le 20 novembre 2026, un prêt pour travaux de plus de 100 000 € suit les seuils des prêts DCI ; en dessous, ceux du crédit à la consommation. Avant cette date, le palier était de 75 000 €."
          }
        },
        {
          "@type": "Question",
          "name": "Le taux d'usure concerne-t-il les prêts aux professionnels ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "En partie. Pour les personnes qui empruntent pour leur activité professionnelle, le tableau de la Banque de France ne fixe un seuil que pour les découverts en compte : 19,24 % au 1er trimestre 2027. Les personnes morales sans activité professionnelle ont leurs propres catégories."
          }
        },
        {
          "@type": "Question",
          "name": "Où trouver la source officielle des seuils ?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Au Journal officiel et sur le site de la Banque de France, qui publie chaque trimestre le tableau des taux d'usure. L'outil reprend ces tableaux sur 5 trimestres, lit le jeu « Seuils de l'usure » de data.gouv.fr pour le crédit à la consommation depuis 2005 et renvoie vers l'avis au Journal officiel de chaque date."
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
          "name": "Taux d'usure",
          "item": "https://www.ecoledescourtiers.fr/outils/taux-usure"
        }
      ]
    }
  ]
}
</script>
```
Avant collage : remplacer `[chemin image après upload]` et, si la page sort plus tard, `datePublished` et `dateModified` par la date de mise en ligne (identique à la ligne « Mis à jour le »). Le niveau « Outils » du fil d'Ariane suppose que le hub /outils existe : sinon, le retirer.

## 11. Prompt d'image
Photo réaliste, format 16:9 (1600x900). Sujet : une offre de prêt imprimée posée sur un bureau, à côté d'une calculatrice ; une main entoure au stylo un pourcentage dans le document. Détails visibles : feuille A4 avec un tableau de chiffres flous, calculatrice de bureau grise, stylo bille bleu, cercle tracé à l'encre autour d'un chiffre, tasse de café floue à l'arrière-plan. Cadrage : plan rapproché à 45°. Décor : bureau français contemporain en bois clair. Lumière : naturelle latérale, matin. Palette : bleu pétrole, blanc cassé, touche de corail. Personnes : une main seulement. Style : photographie éditoriale, nette, sans filtre. Exclure : texte lisible, logos, marques, maisons, immeubles, clés, éléments abstraits, mains déformées.

Texte alternatif : Offre de prêt et calculatrice sur un bureau, un stylo entoure le TAEG à comparer au taux d'usure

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
- ☑ Title de 58 caractères, mot-clé au début.
- ☑ Meta description de 144 caractères, avec chiffres.
- ☑ Slug sans année.
- ☑ Un seul H1, différent du title, avec le mot-clé principal.
- ☑ H2 en questions, réponse directe de 40 à 60 mots sous chacun (contrôle automatique).
- ☑ Longueur : 1462 mots (En bref, corps et FAQ), plus les blocs outil. Au-delà des 400 à 700 mots du §7 pour un outil, à ta demande du 15 décembre 2026 (« plus de contenu SEO »).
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
