# Guide d'Installation et de Déploiement

## Prérequis

Avant de commencer, assurez-vous d'avoir installé :
- **Node.js** (version 18 ou supérieure) - [Télécharger Node.js](https://nodejs.org/)
- **npm** (inclus avec Node.js) ou **yarn**
- **Git** - [Télécharger Git](https://git-scm.com/)

Pour vérifier votre installation :
```bash
node --version
npm --version
git --version
```

## Installation en Local

### Méthode 1 : Via GitHub (Recommandée)

1. **Connecter le projet à GitHub**
   - Ouvrir le projet dans [Lovable](https://lovable.dev)
   - Cliquer sur le bouton "GitHub" en haut à droite
   - Suivre les instructions pour connecter votre compte GitHub
   - Créer un nouveau repository

2. **Cloner le repository**
   ```bash
   git clone <URL_DE_VOTRE_REPO>
   cd <NOM_DU_PROJET>
   ```

3. **Installer les dépendances**
   ```bash
   npm install
   ```

4. **Configuration de l'environnement**
   
   Le fichier `.env` contient déjà les variables nécessaires pour Lovable Cloud (Supabase) :
   ```
   VITE_SUPABASE_URL=votre_url
   VITE_SUPABASE_PUBLISHABLE_KEY=votre_clé
   VITE_SUPABASE_PROJECT_ID=votre_id
   ```
   
   **Important** : Ne modifiez pas ces variables manuellement, elles sont gérées automatiquement par Lovable Cloud.

5. **Lancer l'application en développement**
   ```bash
   npm run dev
   ```
   
   L'application sera accessible à l'adresse : `http://localhost:5173`

### Méthode 2 : Téléchargement Direct

1. **Télécharger le code**
   - Dans Lovable, activer le "Dev Mode" (bouton en haut à gauche)
   - Cliquer sur "Download" pour télécharger tout le code
   - Extraire l'archive ZIP

2. **Suivre les étapes 3-5 de la Méthode 1**

## Structure du Projet

```
├── src/
│   ├── components/      # Composants React réutilisables
│   ├── contexts/        # Context API pour la gestion d'état
│   ├── hooks/          # Hooks personnalisés
│   ├── integrations/   # Intégration Supabase (ne pas modifier)
│   ├── pages/          # Pages de l'application
│   ├── types/          # Types TypeScript
│   └── lib/            # Utilitaires
├── supabase/           # Configuration backend (géré automatiquement)
├── public/             # Fichiers statiques
└── package.json        # Dépendances du projet
```

## Déploiement

### Déploiement via Lovable (Recommandé)

1. Ouvrir le projet dans [Lovable](https://lovable.dev)
2. Cliquer sur le bouton **"Publish"** (en haut à droite sur desktop)
3. Cliquer sur **"Update"** pour déployer les dernières modifications
4. Votre application sera accessible via l'URL fournie (ex: `votresite.lovable.app`)

**Note** : Les changements backend (fonctions, migrations de base de données) sont déployés automatiquement. Seuls les changements frontend nécessitent de cliquer sur "Update".

### Déploiement sur un Domaine Personnalisé

1. Aller dans **Project > Settings > Domains** dans Lovable
2. Cliquer sur **"Connect Domain"**
3. Suivre les instructions pour configurer votre DNS
4. Attendre la propagation DNS (peut prendre jusqu'à 48h)

**Important** : Un plan payant Lovable est requis pour connecter un domaine personnalisé.

### Déploiement Self-Hosted

Pour héberger l'application sur votre propre infrastructure :

1. **Build de production**
   ```bash
   npm run build
   ```
   
   Cela crée un dossier `dist/` avec les fichiers optimisés.

2. **Servir les fichiers statiques**
   
   Vous pouvez utiliser n'importe quel serveur web (Nginx, Apache, etc.) :
   
   ```bash
   # Exemple avec un serveur simple
   npm install -g serve
   serve -s dist -p 3000
   ```

3. **Configuration des variables d'environnement**
   
   Assurez-vous que votre environnement de production a accès aux variables :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY`
   - `VITE_SUPABASE_PROJECT_ID`

4. **Déploiement sur des plateformes**
   
   - **Vercel** : `vercel --prod`
   - **Netlify** : Connecter le repo GitHub et configurer :
     - Build command: `npm run build`
     - Publish directory: `dist`
   - **AWS/GCP/Azure** : Suivre leurs guides respectifs pour les apps React/Vite

## Commandes Utiles

```bash
# Développement
npm run dev              # Lancer le serveur de développement

# Production
npm run build            # Créer un build de production
npm run preview          # Prévisualiser le build de production

# Qualité de code
npm run lint             # Vérifier le code avec ESLint
```

## Accès Admin

Par défaut, un compte administrateur est créé automatiquement :
- **Username** : admin
- **Password** : admin

**Important** : Changez ces identifiants après la première connexion !

## Dépannage

### Le serveur ne démarre pas
- Vérifier que Node.js est bien installé (version 18+)
- Supprimer `node_modules` et `package-lock.json`, puis réinstaller : `npm install`

### Erreurs de connexion à la base de données
- Vérifier que les variables d'environnement sont correctement configurées
- Les variables sont gérées automatiquement par Lovable Cloud

### Problèmes de performance
- Aller dans **Settings → Cloud → Advanced settings**
- Augmenter la taille de l'instance si nécessaire
- Note : Cela peut augmenter les coûts

## Support et Documentation

- [Documentation Lovable](https://docs.lovable.dev/)
- [Guide de démarrage rapide](https://docs.lovable.dev/user-guides/quickstart)
- [Fonctionnalités Cloud](https://docs.lovable.dev/features/cloud)
- [Communauté Discord](https://discord.com/channels/1119885301872070706/1280461670979993613)
- [Tutoriels vidéo](https://www.youtube.com/watch?v=9KHLTZaJcR8&list=PLbVHz4urQBZkJiAWdG8HWoJTdgEysigIO)

## Technologies Utilisées

- **React 18** - Framework UI
- **TypeScript** - Typage statique
- **Vite** - Build tool et dev server
- **Tailwind CSS** - Styling
- **shadcn/ui** - Composants UI
- **React Router** - Navigation
- **Lovable Cloud (Supabase)** - Backend (auth, database, storage)
- **TanStack Query** - Gestion des données asynchrones

## Licence

Ce projet est créé avec [Lovable](https://lovable.dev).
