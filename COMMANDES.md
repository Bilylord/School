# ⌨️ Commandes Utiles - Oisillons Bleu

Guide de référence rapide pour toutes les commandes du projet.

---

## 📦 Installation

### Première Installation

```bash
# Installer toutes les dépendances
npm install

# Ou avec Yarn
yarn install
```

### Réinstallation Complète

```bash
# Supprimer node_modules et package-lock.json
rm -rf node_modules package-lock.json

# Réinstaller
npm install
```

---

## 🚀 Développement

### Lancer l'Application

```bash
# Mode développement (Vite + Electron)
npm run dev

# Lancer uniquement Vite
npm run dev:vite

# Lancer uniquement Electron
npm run dev:electron
```

### Build

```bash
# Build de l'application React
npm run build

# Build de l'application Electron
npm run build:electron

# Preview du build
npm run preview
```

---

## 🗄️ Base de Données

### Localisation

**Windows :**
```bash
# Ouvrir le dossier AppData
explorer %APPDATA%\oisillons-bleu
```

**macOS :**
```bash
# Ouvrir le dossier Application Support
open ~/Library/Application\ Support/oisillons-bleu
```

**Linux :**
```bash
# Ouvrir le dossier config
cd ~/.config/oisillons-bleu
```

### Réinitialiser la DB

```bash
# Windows
del %APPDATA%\oisillons-bleu\oisillons.db

# macOS/Linux
rm ~/Library/Application\ Support/oisillons-bleu/oisillons.db
# ou
rm ~/.config/oisillons-bleu/oisillons.db
```

---

## 🧹 Nettoyage

### Nettoyer les Fichiers de Build

```bash
# Supprimer dist et dist-electron
rm -rf dist dist-electron

# Windows (PowerShell)
Remove-Item -Recurse -Force dist, dist-electron
```

### Nettoyer le Cache

```bash
# Supprimer node_modules
rm -rf node_modules

# Supprimer les fichiers de lock
rm package-lock.json
# ou
rm yarn.lock
```

---

## 🔍 Debugging

### Ouvrir les DevTools

Dans l'application Electron :
- **F12** : Ouvrir/Fermer les DevTools
- **Ctrl+Shift+I** : Ouvrir les DevTools
- **F5** : Recharger l'application

### Logs

```bash
# Voir les logs Electron (dans le terminal)
npm run dev

# Les logs apparaissent dans le terminal
```

---

## 📝 Git

### Workflow de Base

```bash
# Cloner le repo
git clone https://github.com/votre-org/oisillons-bleu.git
cd oisillons-bleu

# Créer une branche
git checkout -b feature/ma-feature

# Voir les changements
git status

# Ajouter les fichiers
git add .

# Commit
git commit -m "feat: ajouter nouvelle fonctionnalité"

# Push
git push origin feature/ma-feature
```

### Commandes Utiles

```bash
# Voir l'historique
git log --oneline

# Voir les branches
git branch -a

# Changer de branche
git checkout nom-de-branche

# Mettre à jour depuis main
git pull origin main

# Annuler les changements non commités
git checkout .

# Annuler le dernier commit (garder les changements)
git reset --soft HEAD~1

# Annuler le dernier commit (supprimer les changements)
git reset --hard HEAD~1
```

---

## 🧪 Tests (À venir)

```bash
# Lancer tous les tests
npm test

# Lancer les tests en mode watch
npm run test:watch

# Lancer les tests avec couverture
npm run test:coverage

# Lancer un test spécifique
npm test -- StudentForm.test.tsx
```

---

## 📊 Analyse du Code

### TypeScript

```bash
# Vérifier les erreurs TypeScript
npx tsc --noEmit

# Vérifier un fichier spécifique
npx tsc --noEmit src/pages/Students.tsx
```

### ESLint (À configurer)

```bash
# Linter le code
npm run lint

# Corriger automatiquement
npm run lint:fix
```

### Prettier (À configurer)

```bash
# Formater le code
npm run format

# Vérifier le formatage
npm run format:check
```

---

## 📦 Dépendances

### Ajouter une Dépendance

```bash
# Dépendance de production
npm install nom-du-package

# Dépendance de développement
npm install --save-dev nom-du-package

# Version spécifique
npm install nom-du-package@1.2.3
```

### Mettre à Jour les Dépendances

```bash
# Voir les packages obsolètes
npm outdated

# Mettre à jour un package
npm update nom-du-package

# Mettre à jour tous les packages
npm update

# Mettre à jour vers les dernières versions (attention!)
npx npm-check-updates -u
npm install
```

### Supprimer une Dépendance

```bash
npm uninstall nom-du-package
```

---

## 🔧 Configuration

### Variables d'Environnement

```bash
# Créer le fichier .env
cp .env.example .env

# Éditer le fichier
code .env
# ou
notepad .env
```

### Changer le Port

Éditer `vite.config.ts` :

```typescript
server: {
  port: 5174, // Changer de 5173 à 5174
}
```

---

## 📱 Build pour Production

### Windows

```bash
# Build
npm run build:electron

# L'exécutable est dans dist-electron/
```

### macOS

```bash
# Build
npm run build:electron

# L'app est dans dist-electron/
```

### Linux

```bash
# Build
npm run build:electron

# L'AppImage est dans dist-electron/
```

---

## 🗂️ Fichiers et Dossiers

### Ouvrir dans VSCode

```bash
# Ouvrir le projet
code .

# Ouvrir un fichier spécifique
code src/App.tsx
```

### Créer des Fichiers

```bash
# Créer un nouveau composant
touch src/components/common/NewComponent.tsx

# Créer une nouvelle page
touch src/pages/NewPage.tsx

# Créer un nouveau service
touch src/services/newService.service.ts
```

### Rechercher dans les Fichiers

```bash
# Rechercher un texte
grep -r "texte à chercher" src/

# Rechercher dans les fichiers TypeScript
grep -r "texte" src/ --include="*.tsx" --include="*.ts"
```

---

## 📊 Statistiques du Projet

### Compter les Lignes de Code

```bash
# Compter toutes les lignes
find src -name "*.tsx" -o -name "*.ts" | xargs wc -l

# Compter par type de fichier
find src -name "*.tsx" | xargs wc -l
find src -name "*.ts" | xargs wc -l
```

### Taille du Projet

```bash
# Taille totale
du -sh .

# Taille sans node_modules
du -sh --exclude=node_modules .
```

---

## 🚨 Dépannage

### Erreur "Port already in use"

```bash
# Windows - Trouver le processus sur le port 5173
netstat -ano | findstr :5173

# Tuer le processus (remplacer PID)
taskkill /PID <PID> /F

# macOS/Linux
lsof -ti:5173 | xargs kill -9
```

### Erreur "Cannot find module"

```bash
# Réinstaller les dépendances
rm -rf node_modules package-lock.json
npm install
```

### Erreur de Build

```bash
# Nettoyer et rebuild
rm -rf dist dist-electron
npm run build
```

### L'application ne démarre pas

```bash
# Vérifier Node.js
node --version  # Doit être >= 18

# Vérifier npm
npm --version

# Réinstaller
rm -rf node_modules
npm install
npm run dev
```

---

## 📚 Documentation

### Générer la Documentation (À venir)

```bash
# Générer la doc TypeScript
npx typedoc --out docs src/

# Ouvrir la documentation
open docs/index.html
```

---

## 🎯 Raccourcis Utiles

### Dans l'Application

| Raccourci | Action |
|-----------|--------|
| `F5` | Recharger |
| `F12` | DevTools |
| `Ctrl+F` | Rechercher |
| `Esc` | Fermer modal |
| `Ctrl+S` | Sauvegarder |

### Dans VSCode

| Raccourci | Action |
|-----------|--------|
| `Ctrl+P` | Ouvrir fichier |
| `Ctrl+Shift+P` | Palette de commandes |
| `Ctrl+B` | Toggle sidebar |
| `Ctrl+J` | Toggle terminal |
| `Ctrl+Shift+F` | Rechercher dans les fichiers |
| `F2` | Renommer |
| `Ctrl+D` | Sélection multiple |

---

## 📋 Checklist de Déploiement

- [ ] Tests passent
- [ ] Pas d'erreurs TypeScript
- [ ] Pas d'erreurs ESLint
- [ ] Code formaté
- [ ] Documentation à jour
- [ ] CHANGELOG mis à jour
- [ ] Version bumped dans package.json
- [ ] Build réussi
- [ ] Application testée
- [ ] Commit et push
- [ ] Tag créé

---

## 🔗 Liens Utiles

- **Node.js** : https://nodejs.org/
- **Electron** : https://www.electronjs.org/
- **React** : https://react.dev/
- **TypeScript** : https://www.typescriptlang.org/
- **Tailwind CSS** : https://tailwindcss.com/
- **Vite** : https://vitejs.dev/

---

## 💡 Astuces

### Développement Rapide

```bash
# Alias utiles (ajouter à .bashrc ou .zshrc)
alias dev="npm run dev"
alias build="npm run build"
alias clean="rm -rf node_modules dist dist-electron"
```

### Scripts Personnalisés

Ajouter dans `package.json` :

```json
{
  "scripts": {
    "clean": "rm -rf dist dist-electron",
    "reset": "rm -rf node_modules package-lock.json && npm install",
    "check": "tsc --noEmit"
  }
}
```

---

**Gardez ce fichier à portée de main pour une référence rapide ! 📖**
