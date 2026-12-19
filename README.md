# DevSahim

DevSahim est le portail principal. DevMarket regroupe les boutiques, produits et commandes en FCFA. DevSchool est le module de formation en préparation.

## Démarrer

Node.js 18 ou supérieur est requis. Aucune dépendance locale à installer.

```sh
npm test
npm start
```

Ouvrez http://127.0.0.1:8080. La configuration publique dans `src/config.js` relie DevSahim au projet Supabase rzzqcywrrdepgzemfqko. Pour une démonstration locale isolée, videz temporairement les deux valeurs de ce fichier. Les données de démonstration restent dans le navigateur.

## Préparer Supabase

Le projet configuré a reçu la migration des catégories et la restriction des fonctions vendeur. Les produits existants reçoivent la catégorie « Accessoires » par défaut. Le script `02-categories.sql` conserve ces changements pour les installations futures.

1. Créez un projet Supabase et sauvegardez ses paramètres.
2. Sur une base **neuve**, exécutez dans le SQL Editor `supabase/00-bootstrap.sql`, puis `supabase/market-orders.sql` et `supabase/02-categories.sql`.
3. Sur une base existante, sauvegardez-la et vérifiez le schéma et les règles RLS avant toute migration. Le script de création est réservé aux bases neuves. Le script des commandes retire les droits directs d’écriture sur la table orders.
4. Dans Authentication, configurez l’URL du site et autorisez les redirections vers sa racine et sa racine avec `?mode=reset`.
5. Créez un compte depuis le site. Pour un administrateur, attribuez le rôle depuis le SQL Editor avec `update public.profiles set role = 'admin' where id = 'UUID_DU_COMPTE';`.
6. Fournissez les variables de compilation ci-dessous. Une clé secrète ou service_role ne doit jamais être utilisée.

```sh
export SUPABASE_URL=https://VOTRE_PROJET.supabase.co
export SUPABASE_PUBLISHABLE_KEY=sb_publishable_VOTRE_CLE
npm run build
```

Les variables de compilation peuvent remplacer la configuration publique par défaut. Les noms NEXT_PUBLIC_SUPABASE_URL et NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY sont également acceptés. Sous PowerShell, utilisez `$env:SUPABASE_URL="https://VOTRE_PROJET.supabase.co"` et `$env:SUPABASE_PUBLISHABLE_KEY="sb_publishable_VOTRE_CLE"`. Hébergez le dossier dist/ en HTTPS. Le client Supabase est chargé depuis esm.sh en mode connecté.

## Fonctionnalités

- Thèmes clair, sombre et minuit, mémorisés par navigateur.
- Catalogue, recherche, catégories et pages boutique.
- Comptes Supabase, création de boutique et gestion des produits.
- Commandes avec prix et commission de 8 % calculés côté serveur, suivi vendeur et lien WhatsApp.
- Administration des formules, de la visibilité et des mises en avant.
- Interface adaptative et navigation au clavier.

## Administration

La console est accessible à l’adresse `/admin/` du site. Elle dispose de sa propre session navigateur et demande un compte dont le profil Supabase porte le rôle `admin`. Les règles RLS et les contrôles SQL protègent les opérations sur la base. L’adresse de la console et son code HTML restent publics sur un hébergement statique. La séparation de la session et de l’interface ne remplace pas les contrôles côté serveur.

## Déploiement

Le suivi des objectifs est décrit dans [le guide de gestion](docs/gestion-mensuelle.md). Pour activer le rapport administrateur, appliquez `supabase/03-admin-report.sql` après les migrations précédentes. Le rapport affiche des commissions théoriques.

Le fichier netlify.toml configure la compilation sur Netlify. Configurez les deux variables Supabase dans les paramètres de l’hébergeur. Le workflow GitHub Actions exécute les tests et la compilation à chaque modification.

Avant ouverture publique, vérifiez les règles RLS avec deux vendeurs et un administrateur, les e-mails de confirmation et de récupération, ainsi que les commandes. Ajoutez une limitation des abus et définissez une politique de conservation des coordonnées clients. Aucun paiement en ligne n’est intégré. Les tests locaux ne vérifient pas une instance Supabase réelle.

## Structure

- `src/` contient l’interface, les règles métier et les adaptateurs de données.
- `assets/` contient les illustrations locales.
- `supabase/` contient les scripts SQL.
- `tests/` contient les tests automatisés.
