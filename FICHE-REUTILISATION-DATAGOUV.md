# Fiche de réutilisation data.gouv.fr : à publier avec Theo une fois l'outil en ligne

Étapes : créer le compte data.gouv.fr, créer l'organisation « L'École des courtiers », puis « Publier une réutilisation » depuis la page du jeu https://www.data.gouv.fr/datasets/registre-national-des-gels

- **Titre** : Contrôle d'un client ou d'un fichier clients dans le registre national des gels
- **URL** : https://www.ecoledescourtiers.fr/outils/gel-des-avoirs
- **Type** : Application
- **Thématique** : Économie et finances (si proposé)
- **Mots-clés** : gel des avoirs, LCB-FT, sanctions financières, conformité, courtier, assurance
- **Jeux de données associés** : Registre national des gels ; API Gels des avoirs
- **Image** : capture d'écran de l'outil avec un résultat (pas le logo)

**Description (neutre, sans appel commercial)** :

Cet outil gratuit permet de vérifier si un client, une personne morale ou un navire figure dans le registre national des gels publié par la DG Trésor. On peut contrôler un nom ou importer un fichier CSV de clients.

Le rapprochement est approché : il ignore les accents et l'ordre des mots, prend en compte les alias et les noms écrits en cyrillique, et tolère les fautes de frappe. Chaque résultat renvoie vers la fiche officielle du registre. Un rapport imprimable indique la date du contrôle et la version du registre utilisée.

Le traitement se fait entièrement dans le navigateur : aucune donnée saisie n'est transmise. La copie du registre est mise à jour trois fois par jour à partir du fichier JSON publié par la DG Trésor.

Limites : outil d'aide au filtrage ; il ne remplace pas la consultation du registre officiel ni le dispositif de contrôle interne des organismes assujettis.
