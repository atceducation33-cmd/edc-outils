# Outil « Contrôle gel des avoirs » (L'École des courtiers)

Dépôt des outils gratuits d'ecoledescourtiers.fr. Premier outil : contrôle gel des avoirs. Le dossier `docs/` est servi par GitHub Pages (page de recette non indexée + `data/gels.json`).

| Fichier | Rôle |
| --- | --- |
| src/matcher.js | Moteur de rapprochement (aucune dépendance) |
| src/widget.js, src/widget.css | Interface : recherche unitaire, import CSV, rapport PDF, événements GA4 via dataLayer (sans nom de client) |
| src/prepare_gels.py | Télécharge le registre DG Trésor et produit le JSON allégé (~1,3 Mo) |
| .github/workflows/gels.yml | Mise à jour automatique 3 fois par jour et publication sur GitHub Pages |
| tests/test.js, data/fixture.json | 17 tests unitaires (`node tests/test.js`) |
| demo.html | Démo autonome sur un échantillon de 13 entrées |
| PAGE-CONTENU.md | Textes de la page Webflow (En bref, H2, FAQ, sources) |
| FICHE-REUTILISATION-DATAGOUV.md | Fiche prête à publier sur data.gouv.fr |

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
