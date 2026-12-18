# DevSahim

Marketplace francophone en HTML, CSS et JavaScript, avec Supabase pour les comptes, les boutiques, les produits et les commandes.

## Démarrage

Node.js 22 est recommandé. Aucune installation de dépendance locale n’est nécessaire.

```sh
npm test
npm run build
npm start
```

Ouvrez http://127.0.0.1:8080. Le serveur local sert le contenu généré dans dist/. Le navigateur charge le client Supabase depuis esm.sh.

## Configuration Supabase

Le fichier config.js contient l’URL et la clé **publiable** du projet initial. Pour changer de projet, modifiez ces deux valeurs ou fournissez SUPABASE_URL et SUPABASE_PUBLISHABLE_KEY pendant la compilation. Une clé service_role ou secrète ne doit jamais être incluse dans le site.

### Installation neuve

1. Créez un projet Supabase vierge et sauvegardez ses paramètres.
2. Dans le SQL Editor, exécutez supabase/00-bootstrap.sql, puis supabase/market-orders.sql.
3. Configurez l’URL du site et les URL de redirection dans Authentication. Autorisez les adresses exactes de reset.html, reset.html?next=admin et market/vendeur.html sur votre domaine.
4. Créez un compte via l’interface. Dans le SQL Editor, attribuez le rôle admin au compte choisi avec `update public.profiles set role = 'admin' where id = 'UUID_DU_COMPTE';`.
5. Configurez config.js, compilez et hébergez dist/ en HTTPS.

### Projet Supabase existant

N’exécutez pas le script de création sur une base existante. Sauvegardez la base et lancez d’abord supabase/inspect.sql pour examiner les colonnes et les règles RLS. Vérifiez la compatibilité des tables et des statuts avec supabase/market-orders.sql avant de l’appliquer sur une copie de développement. Ce dernier retire les droits directs d’écriture sur orders aux rôles anon et authenticated. Vérifiez les autres applications utilisant cette table.

Les vendeurs doivent uniquement gérer leurs propres données. Les rôles admin et les champs de formule doivent être protégés côté base. Vérifiez également les politiques du bucket product-images. Les règles du script de création s’appliquent uniquement à une installation neuve.

## Fonctionnement

Les commandes sont enregistrées par une fonction SQL qui relit le prix du produit et calcule une commission de 8 %. Le vendeur peut confirmer ou annuler une commande en attente. Le lien WhatsApp est proposé après l’enregistrement. Aucun paiement en ligne n’est intégré.

Avant une ouverture publique, testez les parcours avec deux vendeurs et un administrateur, les politiques RLS, les e-mails, les images et les commandes. Ajoutez une protection contre les commandes abusives et définissez la durée de conservation des coordonnées clients.

## Hébergement et vérifications

La compilation produit dist/. Le fichier netlify.toml fournit une configuration Netlify. Le workflow GitHub Actions exécute les tests et la compilation à chaque envoi. Il ne déploie pas automatiquement le site.

La clé publiable est destinée au navigateur. Les politiques RLS restent indispensables pour protéger les données.