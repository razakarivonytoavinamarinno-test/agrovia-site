# Activer l'assistant IA AGROVIA

Le dépôt contient maintenant une fonction serveur `/api/chat`. Elle appelle l'API OpenAI sans exposer la clé dans le HTML.

## Déploiement

1. Ouvrir https://vercel.com/ et se connecter avec GitHub (avec l'autorisation du titulaire du compte).
2. Importer le dépôt `razakarivonytoavinamarinno-test/agrovia-site`.
3. Laisser les paramètres par défaut et déployer.
4. Dans Vercel : Project Settings → Environment Variables, ajouter :
   - Name : `OPENAI_API_KEY`
   - Value : la clé API OpenAI du titulaire du compte / de l'adulte responsable.
   - Environments : Production (et Preview si nécessaire).
5. Redéployer après avoir ajouté la variable.
6. Ouvrir le domaine `*.vercel.app` du projet : le site et `/api/chat` seront servis par le même projet.

## Important

- Ne jamais mettre la clé API dans `index.html`, dans un fichier JavaScript public ou dans GitHub.
- L'utilisation de l'API peut être payante. Le titulaire de la clé doit vérifier les tarifs, définir des limites de dépenses et surveiller l'usage.
- Pour un site public, la limite incluse dans ce code est une protection de base seulement ; elle n'est pas un système anti-abus complet.
- GitHub Pages ne peut pas exécuter cette fonction serveur. Le site doit être ouvert depuis le domaine Vercel pour que l'IA soit active.
