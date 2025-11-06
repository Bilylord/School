# 📦 Guide d'Installation - Oisillons Bleu

## Prérequis

- **Node.js** version 18 ou supérieure
- **npm** ou **yarn**

## Installation

### 1. Installer les dépendances

```bash
npm install
```

### 2. Lancer l'application en mode développement

```bash
npm run dev
```

Cette commande va :
- Démarrer le serveur Vite sur http://localhost:5173
- Lancer Electron automatiquement
- Ouvrir l'application desktop

### 3. Build pour production

```bash
# Build de l'application React
npm run build

# Build de l'application Electron
npm run build:electron
```

L'exécutable sera généré dans le dossier `dist-electron/`.

## Structure du Projet

```
oisillons-bleu/
├── electron/              # Configuration Electron
│   ├── main.js           # Process principal
│   └── preload.js        # Bridge sécurisé
├── src/
│   ├── components/       # Composants React
│   │   ├── common/      # Composants réutilisables
│   │   └── layout/      # Layout (Sidebar, Header)
│   ├── pages/           # Pages de l'application
│   │   ├── Dashboard.tsx
│   │   ├── Students.tsx
│   │   ├── Teachers.tsx
│   │   └── Employees.tsx
│   ├── services/        # Services (DB, Export, Import)
│   ├── store/           # State management (Zustand)
│   ├── types/           # Types TypeScript
│   ├── utils/           # Utilitaires
│   ├── App.tsx          # Composant principal
│   ├── main.tsx         # Point d'entrée
│   └── index.css        # Styles globaux
├── public/              # Assets statiques
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Base de Données

La base de données SQLite est créée automatiquement au premier lancement dans :
- **Windows**: `%APPDATA%/oisillons-bleu/oisillons.db`
- **macOS**: `~/Library/Application Support/oisillons-bleu/oisillons.db`
- **Linux**: `~/.config/oisillons-bleu/oisillons.db`

### Tables créées automatiquement :

1. **students** - Élèves
2. **teachers** - Professeurs
3. **employees** - Employés
4. **payments** - Paiements

## Fonctionnalités Disponibles

### ✅ Implémentées

- **Dashboard** : Vue d'ensemble avec statistiques
- **Gestion des Élèves** : CRUD complet, recherche, validation
- **Gestion des Professeurs** : CRUD complet
- **Gestion des Employés** : CRUD complet
- **Navigation** : Sidebar responsive avec collapse
- **Base de données** : SQLite avec schéma complet

### 🚧 À Développer

- **Module Paiements** : Gestion des salaires et historique
- **Import/Export** : CSV, Excel, PDF
- **Rapports** : Génération de documents
- **Paramètres** : Configuration de l'application
- **Recherche globale** : Dans le header
- **Notifications** : Système d'alertes

## Dépannage

### Erreur au démarrage

Si l'application ne démarre pas :

1. Supprimer `node_modules/` et `package-lock.json`
2. Réinstaller : `npm install`
3. Relancer : `npm run dev`

### Problème de base de données

Pour réinitialiser la base de données :
1. Fermer l'application
2. Supprimer le fichier `oisillons.db`
3. Relancer l'application

### Port déjà utilisé

Si le port 5173 est occupé, modifier dans `vite.config.ts` :

```typescript
server: {
  port: 5174, // Changer le port
}
```

## Développement

### Ajouter une nouvelle page

1. Créer le fichier dans `src/pages/`
2. Ajouter la route dans `src/App.tsx`
3. Ajouter l'item dans le menu `src/components/layout/Sidebar.tsx`

### Ajouter un nouveau composant

1. Créer dans `src/components/common/` ou `src/components/[module]/`
2. Exporter et utiliser dans les pages

### Modifier les couleurs

Éditer `tailwind.config.js` dans la section `theme.extend.colors`

## Support

Pour toute question ou problème, consultez la documentation ou contactez l'équipe de développement.

---

**Bonne utilisation ! 🐦**
