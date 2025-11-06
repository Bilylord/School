# 🚀 Lancement Simplifié - Oisillons Bleu

## ⚡ Solution Rapide (Sans Electron)

Pour tester l'application rapidement dans votre navigateur :

### 1. Lancer Vite uniquement

```bash
npm run dev:vite
```

### 2. Ouvrir dans le navigateur

Une fois que vous voyez :
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

Ouvrez votre navigateur à : **http://localhost:5173/**

---

## 🌐 URLs de l'Application

### Pages Principales
- **Dashboard** : http://localhost:5173/
- **Élèves** : http://localhost:5173/students
- **Professeurs** : http://localhost:5173/teachers
- **Employés** : http://localhost:5173/employees

### Guide Design
- **Guide Interactif** : http://localhost:5173/design-guide

---

## ⚠️ Limitation

**Sans Electron, la base de données ne fonctionnera pas** car elle nécessite Node.js (SQLite).

Vous verrez l'interface mais :
- ❌ Pas de sauvegarde des données
- ❌ Pas de chargement depuis la DB
- ✅ Interface complète visible
- ✅ Guide design accessible
- ✅ Navigation fonctionnelle

---

## 🔧 Pour Utiliser Avec Electron (Base de Données)

### Option 1 : Lancement Manuel en 2 Étapes

**Terminal 1** :
```bash
npm run dev:vite
```

Attendez que Vite démarre (vous verrez "ready in xxx ms")

**Terminal 2** :
```bash
npm run dev:electron
```

### Option 2 : Corriger le Module

Le problème vient du conflit entre ESM et CommonJS. 

**Solution** : Convertir les fichiers Electron en CommonJS

Renommer :
- `postcss.config.js` → `postcss.config.cjs`
- `tailwind.config.js` → `tailwind.config.cjs`

Puis dans `package.json`, retirer `"type": "module"`

---

## 🎯 Recommandation

### Pour Tester l'Interface (Maintenant)
```bash
npm run dev:vite
```
Puis ouvrir : http://localhost:5173/design-guide

### Pour Tester avec Base de Données (Plus Tard)
Suivre la section "Lancement Manuel en 2 Étapes"

---

## 💡 Astuce

Si vous voulez juste voir le **Guide Design**, lancez simplement :

```bash
npm run dev:vite
```

Puis allez sur : **http://localhost:5173/design-guide**

Le guide ne nécessite pas la base de données et affiche :
- ✅ Palette de couleurs complète
- ✅ Tous les composants UI
- ✅ Structure layout
- ✅ Schéma de base de données
- ✅ Formats d'import

---

## 🚀 Commande Rapide

```bash
# Lancer Vite
npm run dev:vite

# Attendre "ready in xxx ms"

# Ouvrir le navigateur
start http://localhost:5173/design-guide
```

---

**Profitez du guide design ! 🎨**
