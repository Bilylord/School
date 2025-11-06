# 🔧 Résolution du Problème better-sqlite3

## ❌ Problème

```
Error: The module 'better-sqlite3' was compiled against a different Node.js version
```

Ce problème survient car `better-sqlite3` est un module natif qui doit être compilé pour la version exacte de Node.js que vous utilisez.

---

## ✅ Solutions

### Solution 1 : Rebuild (Recommandé)

```bash
npm rebuild better-sqlite3
```

Si cela ne fonctionne pas, essayez :

```bash
npm rebuild better-sqlite3 --build-from-source
```

### Solution 2 : Réinstallation

```bash
npm uninstall better-sqlite3
npm install better-sqlite3
```

### Solution 3 : Electron Rebuild

Si vous utilisez Electron, vous devez recompiler pour Electron :

```bash
npm install --save-dev electron-rebuild
npx electron-rebuild
```

Ou ajoutez dans `package.json` :

```json
{
  "scripts": {
    "postinstall": "electron-rebuild"
  }
}
```

Puis :

```bash
npm install
```

### Solution 4 : Nettoyer et Réinstaller Tout

```bash
# Supprimer node_modules et les locks
rm -rf node_modules package-lock.json

# Réinstaller
npm install

# Rebuild better-sqlite3
npm rebuild better-sqlite3
```

---

## 🔍 Vérification de la Version Node.js

```bash
# Vérifier votre version Node.js
node --version

# Vérifier la version Electron
npx electron --version
```

**Note** : Electron utilise sa propre version de Node.js, différente de celle installée sur votre système.

---

## 🛠️ Configuration Recommandée

Ajoutez dans `package.json` :

```json
{
  "scripts": {
    "postinstall": "electron-rebuild -f -w better-sqlite3"
  }
}
```

Cela recompilera automatiquement `better-sqlite3` après chaque `npm install`.

---

## 🚀 Après la Résolution

Une fois le problème résolu, lancez :

```bash
npm run dev
```

L'application devrait démarrer sans erreur.

---

## 🐛 Si le Problème Persiste

### Option A : Utiliser une Alternative

Si `better-sqlite3` continue de poser problème, vous pouvez temporairement utiliser une alternative :

1. **sql.js** (SQLite en WebAssembly)
2. **IndexedDB** (base de données navigateur)
3. **LowDB** (base de données JSON)

### Option B : Vérifier les Prérequis

Sur Windows, vous avez besoin de :
- **Visual Studio Build Tools**
- **Python 3.x**

Installation :

```bash
# Installer windows-build-tools
npm install --global windows-build-tools
```

### Option C : Utiliser Node.js LTS

Assurez-vous d'utiliser une version LTS de Node.js :

```bash
# Vérifier la version
node --version

# Si nécessaire, installer Node.js 18 LTS ou 20 LTS
```

---

## 📝 Commandes Complètes

Voici la séquence complète pour résoudre le problème :

```bash
# 1. Nettoyer
rm -rf node_modules package-lock.json

# 2. Réinstaller
npm install

# 3. Installer electron-rebuild
npm install --save-dev electron-rebuild

# 4. Rebuild better-sqlite3
npx electron-rebuild -f -w better-sqlite3

# 5. Tester
npm run dev
```

---

## ✅ Vérification

Pour vérifier que tout fonctionne :

```bash
# Lancer l'application
npm run dev

# Vérifier dans la console qu'il n'y a pas d'erreur
# La base de données devrait se créer automatiquement
```

---

## 🎯 Prochaines Étapes

Une fois le problème résolu :

1. ✅ L'application démarre
2. ✅ La base de données se crée
3. ✅ Vous pouvez ajouter des données
4. ✅ Accéder au guide design : `http://localhost:5173/design-guide`

---

**Bon courage ! 🚀**
