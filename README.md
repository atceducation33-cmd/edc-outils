# Outils gratuits de L'École des courtiers

Dépôt des outils gratuits d'ecoledescourtiers.fr : contrôle gel des avoirs, taux d'usure et vérificateur de TAEG, capacité d'emprunt HCSF, arrêtés de catastrophe naturelle par commune. Le dossier `docs/` est servi par GitHub Pages (pages de recette non indexées + données).

| Fichier | Rôle |
| --- | --- |
| src/matcher.js | Moteur de rapprochement (aucune dépendance) : `search()` pour l'ancien widget, `controle()` pour la version 2 |
| src/widget.js, src/widget.css | Ancienne interface (version 1), remplacée par gel.js après la recette |
| src/gel.js, src/gel.css | Interface version 2 : un client ou un fichier (CSV ou Excel .xlsx), verdict, comparaison champ par champ, décision du contrôleur, rapport PDF et export CSV |
| docs/data/gels-statut.json | État du registre : date du premier échec de téléchargement (`null` quand la DG Trésor répond) |
| tests/bench-gel.js | Banc d'essai sur le registre complet : rappel et fausses alertes (`node tests/bench-gel.js -v`) |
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

## Outil gel des avoirs, version 2 (décembre 2026)

### Intégration Webflow
Bloc Code Embed de la section `#outil` (le bandeau d'état du registre s'affiche dans le haut de page grâce à `data-bandeau`) :
```html
<link rel="stylesheet" href="https://atceducation33-cmd.github.io/edc-outils/gel.css">
<div id="edc-gel" data-src="https://atceducation33-cmd.github.io/edc-outils/data/gels.json" data-bandeau=".pb-hero-inner"></div>
<script src="https://atceducation33-cmd.github.io/edc-outils/matcher.js" defer></script>
<script src="https://atceducation33-cmd.github.io/edc-outils/gel.js" defer></script>
```
Page de recette : `docs/gel.html`.

### Méthode de `controle()`
- Le nom de famille sert d'ancre : sans lui, aucune correspondance. Les prénoms sont comparés à part ; un patronyme (Vladimirovich, Sergeevna) ne vaut pas prénom.
- Translittérations rapprochées par une forme canonique (Poutine / Putin, Alexandre / Aleksandr, Dmitri / Dmitriy) ; un nom tronqué (Koval / Kovalenko) ou trop différent (Martin / Mardini) est écarté.
- Date de naissance complète : identique, même année, ou différente. Un 1er janvier au registre ne vaut que l'année (date souvent inconnue). Nationalité comparée si elle est saisie.
- Niveaux : « forte » (nom et prénom concordants, rien de contraire), « à vérifier » (date ou nationalité différente, prénom partiel, nom seul), « proche » (même nom, prénom différent : affiché replié).
- Nom et prénom inversés, nom complet saisi d'un bloc, alias et écritures cyrilliques sont pris en compte.

### Banc d'essai (registre du 9 décembre 2026, 8 419 entrées)
- Rappel sur 300 personnes : 300/300 en saisie exacte, inversée ou d'un bloc ; 283/300 avec une lettre en moins (échecs : noms de 3 ou 4 lettres) ; 207/207 « fortes » avec la date complète, 207/207 en « à vérifier » avec une date différente.
- Entités : 149/150 retrouvées. Personnes inscrites sans prénom séparé : 100/100.
- Bruit sur 300 noms français courants : 0 « forte », 1 « à vérifier » (version 1 : 4 fortes, 39 à vérifier). 20 dénominations françaises : 0 alerte.
- Vitesse : environ 1,5 ms par nom.

### Registre hors ligne
Si le téléchargement échoue, `prepare_gels.py` garde la version précédente, écrit la date du premier échec dans `docs/data/gels-statut.json` et le workflow reste vert. Depuis le 17/12/2026, l'encadré du haut de page est masqué pendant la panne (demande de Theo). La date du registre reste affichée sous le formulaire, et l'alerte (renvoi vers les listes de l'UE et de l'ONU) reste dans chaque résultat et dans le rapport PDF : ne pas les retirer tant que le registre est hors ligne.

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
2. Ajouter en tête de `data/usure.json` > `trimestres` un objet `{ id, debut, fin, publication, source, jo, seuils, tem }` (mêmes clés de catégories ; `jo` = lien de l'avis au Journal officiel), retirer le plus ancien pour garder 5 trimestres, mettre à jour `maj` et `page_source`.
3. Lancer `node tests/test-outils.js` : le test « seuil = taux effectif moyen + un tiers » détecte une faute de frappe.
4. Copier dans `docs/data/usure.json` (le workflow le fait aussi) et pousser. Mettre à jour les textes datés des pages (liste dans chaque PAGE-*.md, section 0).
5. L'outil change de trimestre à la date de l'internaute : les données peuvent être poussées avant le premier jour du trimestre. Les textes de la page Webflow, eux, se publient ce jour-là.
6. Prochaine échéance : seuils du 2e trimestre 2027, attendus fin mars 2027.

### Catastrophes naturelles
Aucune donnée stockée : le navigateur du visiteur interroge `geo.api.gouv.fr` et l'API Géorisques `api/v1/gaspar/catnat` (CORS ouvert, testé depuis ecoledescourtiers.fr le 15 décembre 2026). Les URL des API sont paramétrables (`data-api-geo`, `data-api-catnat`).
