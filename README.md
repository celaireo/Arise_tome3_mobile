# Stratégies d'Apprentissage

Une application mobile moderne pour optimiser votre apprentissage et réussir vos études.

## À propos

**Stratégies d'Apprentissage** est une application complète qui accompagne les étudiants dans leur parcours éducatif en fournissant des méthodes éprouvées pour optimiser l'apprentissage, gérer les études et réussir les évaluations.

L'application couvre tous les aspects de la vie étudiante :
- Préparation de la rentrée
- Gestion efficace des cours
- Techniques d'évaluation et de révision
- Organisation et développement personnel
- Contenus multimédias (audio et vidéo) pour approfondir

## Auteur

**Celaire OKA**
- Email : okacelaire@gmail.com

## Technologies utilisées

Ce projet est construit avec :

- **Vite** - Build tool rapide et moderne
- **TypeScript** - Pour un code type-safe
- **React** - Bibliothèque UI
- **shadcn-ui** - Composants UI réutilisables
- **Tailwind CSS** - Framework CSS utility-first
- **Lucide React** - Icônes modernes

## Installation et développement local

### Prérequis

- Node.js (version 16 ou supérieure)
- npm ou yarn

### Installation
```sh
# Cloner le repository
git clone https://github.com/celaireo/Arise_tome3_mobile.git

# Naviguer dans le répertoire du projet
cd Arise_tome3_mobile

# Installer les dépendances
npm install

# Démarrer le serveur de développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## Scripts disponibles
```sh
# Démarrer le serveur de développement
npm run dev

# Créer une version de production
npm run build

# Prévisualiser la version de production
npm run preview

# Linter le code
npm run lint
```

## Déploiement

### Déploiement sur Vercel

1. Créez un compte sur [Vercel](https://vercel.com)
2. Installez Vercel CLI (optionnel) :
```sh
   npm install -g vercel
```
3. Déployez depuis la racine du projet :
```sh
   vercel
```

Ou utilisez l'intégration GitHub de Vercel pour un déploiement automatique à chaque push.

### Configuration de déploiement

- **Framework Preset** : Vite
- **Build Command** : `npm run build`
- **Output Directory** : `dist`

## Structure du projet
```
strategies-apprentissage/
├── src/
│   ├── components/     # Composants React
│   ├── pages/         # Pages de l'application
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utilitaires et helpers
│   └── App.tsx        # Composant principal
├── public/            # Assets statiques
├── index.html         # Point d'entrée HTML
└── package.json       # Dépendances et scripts
```

## Fonctionnalités

### Contenu éducatif
- 13 sections détaillées couvrant tous les aspects de l'apprentissage
- Organisation par catégories thématiques
- Conseils pratiques et actionnables
- Interface intuitive et navigation fluide

### Médias
- Contenus audio pour la méditation et la concentration
- Vidéos tutorielles sur les techniques d'apprentissage
- Ressources organisées par catégorie
- Indicateurs de durée et type de contenu

### Interface
- Design mobile-first responsive
- Navigation par onglets
- Catégorisation par couleurs
- Thème moderne et épuré

## Contribution

Les contributions sont les bienvenues ! N'hésitez pas à :
- Signaler des bugs
- Proposer de nouvelles fonctionnalités
- Soumettre des pull requests

## Support

Pour toute question ou suggestion, contactez-moi à : okacelaire@gmail.com

## Remerciements

Merci à tous ceux qui utilisent cette application pour améliorer leurs stratégies d'apprentissage !

---

Développé par Celaire OKA