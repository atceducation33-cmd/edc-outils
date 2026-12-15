# data.gouv.fr : organisation et réutilisations de L'École des courtiers

Mis à jour le 15 décembre 2026. Règles suivies : guide « Publier une réutilisation » de data.gouv.fr (titre qui décrit l'usage des données, URL de la page de l'outil elle-même, ton neutre, capture d'écran plutôt qu'un logo) et modalités d'utilisation de la plateforme, qui permettent de supprimer un contenu promotionnel ou un renvoi vers une offre payante. Les liens vers le site sont donc informatifs : page de l'outil, outil lié, fiches du glossaire. Aucun prix, aucun lien vers une formation payante.

## Ordre de dépôt

| # | Élément | Condition | Statut |
|---|---|---|---|
| 1 | Compte data.gouv.fr (contact@ecoledescourtiers.fr, Théo Sudre) | Mot de passe, captcha et validation de l'e-mail par toi | Formulaire prérempli le 15 décembre 2026 |
| 2 | Organisation « L'École des courtiers » | Compte validé | À créer |
| 3 | Réutilisation « Gel des avoirs » | Page déjà en ligne | Prête |
| 4 | Réutilisation « Taux d'usure » | Page /outils/taux-usure publiée | Prête, en attente de la mise en ligne |
| 5 | Réutilisation « Catastrophes naturelles » | Page /outils/arretes-catastrophe-naturelle publiée | Prête, en attente de la mise en ligne |
| — | Capacité d'emprunt HCSF | N'utilise pas de données de data.gouv.fr | Pas de réutilisation ; lien dans la fiche « Taux d'usure » |

---

## 1. Organisation

- **Nom** : L'École des courtiers
- **Sigle** : EDC
- **Site internet** : https://www.ecoledescourtiers.fr
- **Logo** : logo-ecole-des-courtiers.png (carré, fond blanc)
- **SIRET** : laissé vide (la fiche publique renverrait vers l'adresse du siège)

**Description**

> L'École des courtiers forme en ligne les intermédiaires en assurance et en crédit : formation continue DDA et DCI, capacité professionnelle IAS et IOBSP, lutte contre le blanchiment des capitaux et le financement du terrorisme.
>
> Elle publie des outils gratuits construits sur des données publiques : [contrôle d'un client dans le registre national des gels](https://www.ecoledescourtiers.fr/outils/gel-des-avoirs), vérificateur de TAEG et taux d'usure, historique des arrêtés de catastrophe naturelle par commune.
>
> Site : [ecoledescourtiers.fr](https://www.ecoledescourtiers.fr)

Après la mise en ligne des deux nouvelles pages, ajouter leurs liens dans la description.

---

## 2. Réutilisation « Gel des avoirs » (déposable dès la création du compte)

- **Titre** : Contrôle d'un client ou d'un fichier clients dans le registre national des gels
- **Lien** : https://www.ecoledescourtiers.fr/outils/gel-des-avoirs
- **Type** : Application
- **Thématique** : Économie et emploi (ou la plus proche proposée)
- **Mots-clés** : gel des avoirs, sanctions financières, LCB-FT, conformité, assurance, crédit
- **Jeux de données associés** : Registre national des gels (DG Trésor) ; l'API des gels si elle est proposée
- **Image** : reutilisation-gel-des-avoirs.png

**Description**

> Cet outil gratuit vérifie si un client, une personne morale ou un navire figure dans le registre national des gels publié par la DG Trésor. On peut contrôler un nom ou importer un fichier CSV de clients.
>
> Le rapprochement est approché : il ignore les accents et l'ordre des mots, prend en compte les alias et les noms écrits en cyrillique, et tolère les fautes de frappe. Chaque résultat renvoie vers la fiche officielle du registre. Un rapport imprimable indique la date du contrôle et la version du registre utilisée.
>
> Le traitement se fait entièrement dans le navigateur : aucune donnée saisie n'est transmise. La copie du registre est mise à jour trois fois par jour à partir du fichier JSON publié par la DG Trésor.
>
> Les obligations de vigilance des intermédiaires sont présentées dans la fiche [LCB-FT](https://www.ecoledescourtiers.fr/glossaire/lcb-ft) du glossaire de L'École des courtiers.
>
> Limites : outil d'aide au filtrage ; il ne remplace pas la consultation du registre officiel ni le dispositif de contrôle interne des organismes assujettis.

---

## 3. Réutilisation « Taux d'usure » (après la mise en ligne de /outils/taux-usure)

- **Titre** : Vérifier un TAEG par rapport au taux d'usure et consulter les seuils depuis 2005
- **Lien** : https://www.ecoledescourtiers.fr/outils/taux-usure
- **Type** : Application
- **Thématique** : Économie et emploi (ou la plus proche proposée)
- **Mots-clés** : taux d'usure, TAEG, crédit à la consommation, crédit, Banque de France
- **Jeu de données associé** : Seuils de l'usure (https://www.data.gouv.fr/datasets/seuils-de-lusure)
- **Image** : reutilisation-taux-usure.png

**Description**

> Cet outil gratuit compare le TAEG d'une offre de crédit au seuil de l'usure de sa catégorie, à la date où le prêt est consenti, et chiffre la marge ou le dépassement.
>
> Pour le crédit à la consommation, il lit en direct le fichier seuils.json de ce jeu de données : les seuils par tranche de montant à chaque date d'effet depuis le 1er janvier 2005, avec le lien vers l'avis au Journal officiel. Il en tire un graphique des 3 tranches depuis avril 2013 et l'historique complet, date par date. Les catégories absentes du jeu (prêts aux particuliers relevant de la directive 2014/17/UE, personnes morales, découverts des professionnels) proviennent des tableaux trimestriels de la Banque de France.
>
> Un estimateur calcule le TAEG à partir du capital, du taux, de l'assurance et des frais, selon la méthode actuarielle. Le résultat se partage par un lien et s'imprime. Les calculs se font dans le navigateur ; aucune donnée saisie n'est conservée.
>
> La notion est définie dans la fiche [taux d'usure](https://www.ecoledescourtiers.fr/glossaire/taux-d-usure) du glossaire. Le [simulateur de capacité d'emprunt HCSF](https://www.ecoledescourtiers.fr/outils/capacite-emprunt-hcsf) applique le même contrôle de l'usure à un dossier de prêt.
>
> Limites : outil d'information ; il ne remplace pas le contrôle réalisé par le prêteur.

---

## 4. Réutilisation « Catastrophes naturelles » (après la mise en ligne de /outils/arretes-catastrophe-naturelle)

- **Titre** : Historique des arrêtés de catastrophe naturelle d'une commune et délai de déclaration du sinistre
- **Lien** : https://www.ecoledescourtiers.fr/outils/arretes-catastrophe-naturelle
- **Type** : Application
- **Thématique** : Environnement ou risques naturels (la plus proche proposée)
- **Mots-clés** : catastrophe naturelle, CatNat, GASPAR, Géorisques, assurance, sinistre
- **Jeux de données et API associés** : base GASPAR (https://www.data.gouv.fr/datasets/base-nationale-de-gestion-assistee-des-procedures-administratives-relatives-aux-risques-gaspar) ; API Géorisques (https://www.data.gouv.fr/dataservices/api-georisques) ; API Découpage administratif si elle est proposée (recherche des communes)
- **Image** : reutilisation-catastrophes-naturelles.png

**Description**

> Cet outil gratuit affiche, pour une commune, tous les arrêtés de catastrophe naturelle enregistrés dans la base GASPAR : phénomène, période de l'événement, date de l'arrêté et date de publication au Journal officiel.
>
> Il interroge en direct l'API Géorisques et, pour la recherche par nom ou par code postal, l'API Découpage administratif. Il calcule une synthèse (arrêtés publiés depuis 10 ans, phénomène le plus fréquent, histogramme par année de l'événement) et la date limite de déclaration du sinistre, 30 jours après la publication de l'arrêté (article L. 125-2 du Code des assurances). La liste se filtre par phénomène, s'exporte en CSV et se partage par un lien.
>
> Aucune donnée n'est stockée : chaque recherche interroge les API publiques.
>
> L'outil s'adresse notamment aux intermédiaires en assurance [IARD](https://www.ecoledescourtiers.fr/glossaire/iard), pour préparer un rendez-vous ou dater une déclaration de sinistre. Les notions de [franchise](https://www.ecoledescourtiers.fr/glossaire/franchise-vetuste) et de [devoir de conseil](https://www.ecoledescourtiers.fr/glossaire/devoir-de-conseil) sont expliquées dans le glossaire de L'École des courtiers.
>
> Limites : une commune sans arrêté n'est pas une commune sans risque ; pour une commune nouvelle, il faut aussi consulter les anciennes communes fusionnées.

---

## Après le dépôt

- Ajouter les URL des fiches data.gouv.fr dans le tableau « Backlinks EDC — plan d'action ».
- Sur chaque page outil, sous les sources : « Cet outil est référencé sur data.gouv.fr » avec le lien vers la fiche de réutilisation (lien retour utile aux deux sites).
- Mettre à jour la description de l'organisation avec les liens des nouvelles pages.
