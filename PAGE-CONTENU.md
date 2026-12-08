# Page /outils/gel-des-avoirs : contenu à intégrer dans Webflow

> Statut : brouillon pour relecture. Les points marqués [À VÉRIFIER] doivent être sourcés sur Légifrance avant publication.

**Balise title** : Gel des avoirs : vérifier un client dans le registre national (outil gratuit)
**Meta description** : Vérifiez gratuitement un client ou une liste de clients dans le registre national des gels de la DG Trésor. Rapprochement approché, rapport PDF, données jamais envoyées.
**URL** : /outils/gel-des-avoirs
**H1** : Contrôle gel des avoirs : vérifier un client en 10 secondes

## Encadré « En bref »
- Le registre national des gels de la DG Trésor liste les personnes, entités et navires dont les avoirs sont gelés en France (mesures ONU, UE et nationales). Il compte 8 419 entrées au 7 décembre 2026.
- Le gel s'applique sans délai (article L. 562-4 du Code monétaire et financier).
- L'ACPR attend un filtrage avant toute entrée en relation, puis sans délai à chaque nouvelle mesure. Un filtrage hebdomadaire ne suffit pas (lignes directrices ACPR, mars 2026, § 122 et 123).
- L'outil compare le nom, le prénom et la date de naissance de vos clients au registre, avec un rapprochement approché, comme le demande l'ACPR (§ 115 et 120).
- Vos données restent sur votre ordinateur : rien n'est envoyé ni conservé.

## [Bloc outil]
`<div id="edc-gel" data-src="URL_DU_JSON"></div>` + matcher.js + widget.js + widget.css

## H2 : Qui doit vérifier le registre des gels ?
Toute personne physique ou morale en France doit appliquer les mesures de gel (article L. 562-4 du CMF). Pour les intermédiaires, l'ACPR précise :
- **Courtiers en assurance** : un contrôle interne adapté à la taille et à l'activité (lignes directrices ACPR, § 101).
- **Courtiers en opérations de banque (IOBSP)** : un dispositif est exigé de ceux qui reçoivent ou encaissent des fonds (§ 83).
- **Assurance vie** : le souscripteur, le payeur et le bénéficiaire sont à filtrer (§ 129).
[À VÉRIFIER] Rappel des assujettis LCB-FT de l'article L. 561-2 du CMF pour les intermédiaires d'assurance et les IOBSP.

## H2 : Quand faire le contrôle ?
1. Avant l'entrée en relation ou une opération occasionnelle (§ 122).
2. Sur toute la base clients, sans délai, à chaque mise à jour du registre (§ 123). L'abonnement « Flash info » de la DG Trésor prévient de chaque mise à jour.
3. Avant le dénouement d'une opération (§ 124).

## H2 : Que faire en cas de correspondance ?
1. Comparer la fiche officielle : date et lieu de naissance, nationalité, alias.
2. Si le doute est levé (homonyme), conserver la trace de l'analyse (le rapport PDF de l'outil sert de base).
3. Si la correspondance est confirmée ou si le doute persiste : ne pas réaliser l'opération, geler les fonds et informer sans délai la DG Trésor (§ 62). [À VÉRIFIER] modalités exactes de déclaration (section 3.1 des lignes directrices).

## H2 : Comment fonctionne l'outil ?
- Données : registre national des gels, DG Trésor (Licence Ouverte 2.0), rechargé trois fois par jour. La date de version est affichée.
- Rapprochement : sans accents ni casse, ordre des mots indifférent, alias et translittérations du cyrillique, tolérance aux fautes de frappe.
- Seuils : « à vérifier » à partir de 90 % de concordance, « correspondance forte » à partir de 93 % si l'essentiel du nom inscrit est retrouvé. Une date de naissance différente ramène une correspondance forte à « à vérifier ».
- Tests réalisés sur le registre complet (7 décembre 2026) : 300 personnes inscrites retrouvées sur 300 avec un nom sans accents ou dans le désordre, 299 sur 300 avec une lettre en moins ; 4 correspondances fortes et 39 « à vérifier » sur 300 noms français courants.
- Limites : outil d'aide gratuit. Il ne remplace pas le dispositif de contrôle interne de l'organisme, qui reste responsable (ACPR, § 102 et 106).

## FAQ
- **L'outil est-il gratuit ?** Oui, sans inscription.
- **Mes fichiers clients sont-ils envoyés ?** Non. Le fichier est lu par votre navigateur et rien n'est transmis.
- **Le rapport PDF suffit-il comme preuve ?** Il trace la date, la version du registre et le résultat. Complétez-le avec votre analyse et votre décision.
- **À quelle fréquence le registre est-il mis à jour ?** La DG Trésor le met à jour sans calendrier fixe. L'outil recharge sa copie trois fois par jour et affiche la date de version.

## Bloc formation liée
« Maîtriser vos obligations LCB-FT : formation LCB-FT assurance / crédit » → lien vers la fiche formation LCB-FT.

## Balisage
WebApplication (applicationCategory: BusinessApplication, offers price 0), FAQPage, BreadcrumbList.

## Sources
- Registre national des gels, DG Trésor : https://gels-avoirs.dgtresor.gouv.fr/
- Jeu de données data.gouv.fr : https://www.data.gouv.fr/datasets/registre-national-des-gels
- Lignes directrices ACPR gel des avoirs, 18 mars 2026 : https://acpr.banque-france.fr/system/files/2026-03/20260318_lignes_directrices_gel_des_avoirs.pdf
