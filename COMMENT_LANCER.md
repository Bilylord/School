# 🚀 Comment Lancer l'Application - Guide Simple

## ✅ Solution qui Fonctionne (2 Terminaux)

### Étape 1 : Lancer Vite (Terminal 1)

Ouvrez un premier terminal et exécutez :

```bash
npm run dev:vite
```

**Attendez de voir ce message** :
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
```

✅ **Vite est prêt !**

---

### Étape 2 : Lancer Electron (Terminal 2)

Ouvrez un **deuxième terminal** et exécutez :

```bash
npm run dev:electron
```

✅ **L'application Electron s'ouvre automatiquement !**

---

## 🌐 Alternative : Utiliser le Navigateur

Si vous voulez juste tester l'interface sans Electron :

### 1. Lancer Vite
```bash
npm run dev:vite
```

### 2. Ouvrir le navigateur
Allez sur : **http://localhost:5173/**

**Avantages** :
- ✅ Plus rapide
- ✅ DevTools du navigateur
- ✅ Rechargement automatique

**Limitations** :
- ❌ Pas de base de données (SQLite nécessite Electron)
- ❌ Les données ne se sauvegardent pas

---

## 🎨 Pour Voir le Guide Design

Le guide design fonctionne parfaitement dans le navigateur !

```bash
# 1. Lancer Vite
npm run dev:vite

# 2. Ouvrir dans le navigateur
http://localhost:5173/design-guide
```

Le guide affiche :
- ✅ Palette de couleurs
- ✅ Composants UI
- ✅ Structure layout
- ✅ Schéma de base de données

---

## ⚡ Commandes Rapides

### Pour l'interface uniquement (sans DB)
```bash
npm run dev:vite
```
Puis ouvrir : http://localhost:5173/

### Pour l'application complète (avec DB)
**Terminal 1** :
```bash
npm run dev:vite
```

**Terminal 2** (après que Vite soit prêt) :
```bash
npm run dev:electron
```

---

## 🐛 Pourquoi `npm run dev` ne fonctionne pas ?

La commande `npm run dev` essaie de lancer Vite et Electron en même temps avec `concurrently`, mais il y a un problème de timing :

- Electron essaie de se connecter avant que Vite soit prêt
- Résultat : Electron ne trouve pas l'application

**Solution** : Lancer en 2 étapes (voir ci-dessus)

---

## 📋 Checklist de Lancement

### Méthode 1 : Avec Electron (Base de données)

- [ ] Terminal 1 : `npm run dev:vite`
- [ ] Attendre "ready in xxx ms"
- [ ] Terminal 2 : `npm run dev:electron`
- [ ] L'application s'ouvre ✅

### Méthode 2 : Navigateur (Interface uniquement)

- [ ] Terminal : `npm run dev:vite`
- [ ] Ouvrir : http://localhost:5173/
- [ ] Interface visible ✅

---

## 🎯 Recommandation

### Pour Aujourd'hui
Utilisez le **navigateur** pour explorer l'interface et le guide design :

```bash
npm run dev:vite
```

Puis visitez :
- http://localhost:5173/ (Dashboard)
- http://localhost:5173/design-guide (Guide)

### Pour Plus Tard
Quand vous voudrez tester la base de données, utilisez la **méthode 2 terminaux**.

---

## 💡 Astuce

Vous pouvez créer un fichier `.bat` (Windows) pour automatiser :

**`start.bat`** :
```batch
@echo off
start cmd /k "npm run dev:vite"
timeout /t 5
start cmd /k "npm run dev:electron"
```

Puis double-cliquez sur `start.bat` !

---

**Bon développement ! 🚀**
