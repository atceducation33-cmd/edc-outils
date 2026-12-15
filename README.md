# Outils gratuits de L'École des courtiers

Dépôt des outils gratuits d'ecoledescourtiers.fr : contrôle gel des avoirs, taux d'usure et vérificateur de TAEG, capacité d'emprunt HCSF, arrêtés de catastrophe naturelle par commune. Le dossier `docs/` est servi par GitHub Pages (pages de recette non indexées + données).

| Fichier | Rôle |
| --- | --- |
| src/matcher.js | Moteur de rapprochement (aucune dépendance) |
| src/widget.js, src/widget.css | Interface : recherche unitaire, import CSV, rapport PDF, événements GA4 via dataLayer (sans nom de client) |
| src/prepare_gels.py | Télécharge le registre DG Trésor et produit le JSON allégé (~1,3 Mo) |
| .github/workflows/gels.yml | Mise à jour automatique 3 fois par jour et publication sur GitHub Pages |
| tests/test.js, data/fixture.json | 17 tests unitaires (`node tests/test.js`) |
| demo.html | Démo autonome sur un échantillon de 13 entrées |
| PAGE-CONTENU.md | Textes de la page Webflow (En bref, H2, FAQ, sources) |
| src/finance.js | Calculs financiers partagés : mensualité, échéancier avec différé, TAEG actuariel, catégories d'usure, simulation HCSF |
| data/usure.json | Seuils de l'usure et taux effectifs moyens de la Banque de France, 5 trimestres, toutes catégories |
| src/usure.js | Outil taux d'usure : seuils du trimestre, vérification d'un TAEG à une date, estimation du TAEG, historique |
| src/hcsf.js | Outil capacité d'emprunt HCSF : mode capacité maximale et mode vérification d'un dossier, contrôle de l'usure |
| src/catnat-core.js, src/catnat.js | Outil arrêtés de catastrophe naturelle : recherche de commune (geo.api.gouv.fr), API Géorisques (GASPAR), synthèse, export CSV |
| src/outils.css | Styles communs des trois outils (préfixe `.edct`) |
| tests/test-outils.js, tests/fixture-catnat.json, tests/fixture-datagouv-usure.json | 29 tests unitaires (`node tests/test-outils.js`) |
| docs/usure.html, docs/hcsf.html, docs/catnat.html | Pages de recette non indexées |
| PAGE-TAUX-USURE.md, PAGE-CAPACITE-EMPRUNT-HCSF.md, PAGE-CATNAT.md | Livrables SEO des pages Webflow (métadonnées, En bref, H2, FAQ, sources, maillage, JSON-LD, prompt d'image, checklist) |
| FICHES-REUTILISATION-DATAGOUV.md | Organisation et réutilisations data.gouv.fr (gel des avoirs, taux d'usure, catastrophes naturelles) |

## Pourquoi un relais de données
Le site de la DG Trésor et data.gouv.fr ne permettent pas au navigateur de charger le registre depuis ecoledescourtiers.fr (blocage CORS, testé le 8/12/2026). Il faut donc une copie hébergée ailleurs, mise à jour automatiquement. Proposition : un dépôt GitHub dédié avec GitHub Pages (gratuit, historique des versions). Alternative : Cloudflare Worker.

## Mise en ligne (après accord)
1. Créer le dépôt GitHub (ex. `edc-outils`), y pousser ce dossier, activer Pages sur `docs/`, lancer le workflow une fois.
2. Dans Webflow, page /outils/gel-des-avoirs : bloc Embed avec
   `<link rel="stylesheet" href="https://<compte>.github.io/edc-outils/widget.css">`
   `<div id="edc-gel" data-src="https://<compte>.github.io/edc-outils/data/gels.json"></div>`
   `<script src="https://<compte>.github.io/edc-outils/matcher.js"></script><script src="https://<compte>.github.io/edc-outils/widget.js"></script>`
3. Publier sur staging, tester, puis production après accord.
4. GTM : déclencheurs sur les événements `outil_utilise`, `outil_export` (paramètres `outil`, `mode`, `alertes`, `lignes`) vers GA4.
5. Sitemap, soumission Bing, puis fiche data.gouv.fr.

## Tests réalisés (registre complet du 7/12/2026, 8 419 entrées)
- Rappel : 300/300 personnes retrouvées (sans accents, ordre inversé), 299/300 avec une lettre en moins.
- Bruit : sur 300 noms français courants, 4 correspondances fortes et 39 « à vérifier » (seuil 90 %).
- Vitesse : ~15 ms par nom, soit ~15 s pour 1 000 clients ; index construit en 0,2 s.

## Outils taux d'usure, HCSF et catastrophes naturelles

### Intégration Webflow (après accord)
Un bloc Code Embed par page, sous l'En bref (code complet dans chaque fichier PAGE-*.md, section 4) :
- /outils/taux-usure : `<div id="edc-usure" data-src=".../data/usure.json">` (vérificateur), `<div id="edc-usure-seuils">` (tableau du trimestre, onglets par groupe), `<div id="edc-usure-histo">` (courbe depuis 2013 et tableau complet depuis 2005) + `finance.js` + `usure.js`. Les éléments `data-edc-seuil="dci_fixe_20plus"`, `data-edc-periode` et `data-edc-trimestre` du bandeau sont remplis automatiquement.
- /outils/capacite-emprunt-hcsf : `<div id="edc-hcsf" data-src=".../data/usure.json">` (simulateur) et `<div id="edc-hcsf-calcul">` (les 4 étapes du calcul) + `finance.js` + `hcsf.js`
- /outils/arretes-catastrophe-naturelle : `<div id="edc-catnat-search" data-exemples="Bordeaux,Nîmes,Nice">` dans le bandeau (ajouter `data-fond="clair"` sur fond clair) et `<div id="edc-catnat">` sous le bandeau + `catnat-core.js` + `catnat.js`. Lien partageable : `?commune=<code INSEE>`.
- Les trois chargent `outils.css`. Événements GA4 via dataLayer : `outil_utilise` (paramètres `outil` = `taux_usure`, `capacite_hcsf` ou `catnat`) et `outil_export`.

### Données de l'outil taux d'usure
- Crédit à la consommation : jeu data.gouv.fr « Seuils de l'usure » (`seuils.json`), lu en direct par le navigateur à l'adresse stable `https://www.data.gouv.fr/api/1/datasets/r/ecc6bec3-94af-4cca-bf3d-604d3cd5c875` (CORS testé depuis ecoledescourtiers.fr le 15 décembre 2026). Il couvre toutes les dates depuis le 1er janvier 2005 et alimente aussi l'historique. Si le jeu ne répond pas, l'outil retombe sur `data/usure.json`.
- Prêts DCI, personnes morales et professionnels : `data/usure.json` (tableaux de la Banque de France), absents du jeu data.gouv.fr.

### Mise à jour trimestrielle des seuils de l'usure
1. Dans les derniers jours du trimestre, la Banque de France publie la page `https://www.banque-france.fr/fr/statistiques/taux-et-cours/taux-dusure-AAAA-qN`.
2. Ajouter en tête de `data/usure.json` > `trimestres` un objet `{ id, debut, fin, publication, source, seuils, tem }` (mêmes clés de catégories), retirer le plus ancien pour garder 5 trimestres, mettre à jour `maj` et `page_source`.
3. Lancer `node tests/test-outils.js` : le test « seuil = taux effectif moyen + un tiers » détecte une faute de frappe.
4. Copier dans `docs/data/usure.json` (le workflow le fait aussi) et pousser. Mettre à jour les textes datés des pages (liste dans chaque PAGE-*.md, section 0).
5. Prochaine échéance : seuils du 1er trimestre 2027, attendus fin décembre 2026.

### Catastrophes naturelles
Aucune donnée stockée : le navigateur du visiteur interroge `geo.api.gouv.fr` et l'API Géorisques `api/v1/gaspar/catnat` (CORS ouvert, testé depuis ecoledescourtiers.fr le 15 décembre 2026). Les URL des API sont paramétrables (`data-api-geo`, `data-api-catnat`).
