# 🚀 Solutions de Lancement - Oisillons Bleu

## 🎯 3 Façons de Lancer l'Application

---

## ✅ Solution 1 : Fichier BAT (Le Plus Simple)

### Pour l'application complète avec Electron

**Double-cliquez sur** : `start.bat`

Ce fichier va :
1. ✅ Lancer Vite automatiquement
2. ✅ Attendre 8 secondes
3. ✅ Lancer Electron automatiquement
4. ✅ Ouvrir l'application

**Avantages** :
- Un seul double-clic
- Tout se lance automatiquement
- Base de données fonctionnelle

---

### Pour le mode navigateur uniquement

**Double-cliquez sur** : `start-browser.bat`

Ce fichier va :
1. ✅ Lancer Vite
2. ✅ Ouvrir le navigateur automatiquement
3. ✅ Afficher l'application

**Avantages** :
- Plus rapide
- Pas besoin d'Electron
- Parfait pour tester l'interface

**Limitations** :
- Pas de base de données

---

## ✅ Solution 2 : Deux Terminaux (Manuel)

### Terminal 1 : Vite
```bash
npm run dev:vite
```

**Attendez de voir** :
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

### Terminal 2 : Electron
```bash
npm run dev:electron
```

**Résultat** : L'application Electron s'ouvre

---

## ✅ Solution 3 : Navigateur Uniquement

### Commande
```bash
npm run dev:vite
```

### Puis ouvrir
- Dashboard : http://localhost:5173/
- Guide Design : http://localhost:5173/design-guide

**Parfait pour** :
- Tester l'interface
- Voir le guide design
- Développement rapide

---

## 🎨 Accès au Guide Design

Le guide design fonctionne avec **toutes les solutions** :

### URL
```
http://localhost:5173/design-guide
```

### Contenu
- 🎨 Palette de couleurs (8 couleurs)
- 🧩 Composants UI (boutons, cards, formulaires, tables)
- 📐 Layout (sidebar, header)
- 💾 Base de données (schéma SQL, formats CSV)

---

## 📊 Comparaison des Solutions

| Solution | Facilité | Base de Données | Vitesse |
|----------|----------|-----------------|---------|
| **start.bat** | ⭐⭐⭐⭐⭐ | ✅ Oui | ⭐⭐⭐ |
| **start-browser.bat** | ⭐⭐⭐⭐⭐ | ❌ Non | ⭐⭐⭐⭐⭐ |
| **Deux terminaux** | ⭐⭐⭐ | ✅ Oui | ⭐⭐⭐ |
| **Navigateur seul** | ⭐⭐⭐⭐ | ❌ Non | ⭐⭐⭐⭐⭐ |

---

## 🎯 Recommandations

### Pour Aujourd'hui (Découverte)
👉 **Utilisez** : `start-browser.bat`

**Pourquoi** :
- Le plus rapide
- Parfait pour explorer l'interface
- Le guide design fonctionne parfaitement

### Pour Demain (Développement)
👉 **Utilisez** : `start.bat`

**Pourquoi** :
- Base de données fonctionnelle
- Vous pourrez ajouter des données
- Tester toutes les fonctionnalités

---

## 🐛 Dépannage

### start.bat ne fonctionne pas
1. Vérifier que vous êtes dans `d:\Oisillons`
2. Vérifier que `npm install` a été fait
3. Essayer la solution manuelle (2 terminaux)

### L'application ne s'ouvre pas
1. Attendre plus longtemps (10-15 secondes)
2. Vérifier que le port 5173 est libre
3. Ouvrir manuellement : http://localhost:5173/

### Erreur "Port already in use"
```bash
# Tuer le processus sur le port 5173
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

---

## 📋 Checklist Rapide

### Première Fois
- [ ] `npm install` (fait ✅)
- [ ] `npm rebuild better-sqlite3` (fait ✅)
- [ ] Double-cliquer sur `start-browser.bat`
- [ ] Ouvrir http://localhost:5173/design-guide
- [ ] Explorer le guide ✨

### Utilisation Quotidienne
- [ ] Double-cliquer sur `start.bat`
- [ ] Attendre l'ouverture d'Electron
- [ ] Commencer à travailler 🚀

---

## 💡 Astuces

### Raccourci Bureau
1. Clic droit sur `start.bat`
2. "Créer un raccourci"
3. Déplacer sur le bureau
4. Renommer en "Oisillons Bleu"

### Favoris Navigateur
Ajouter aux favoris :
- http://localhost:5173/ (App)
- http://localhost:5173/design-guide (Guide)

---

## 🎉 Résumé

**Pour voir le guide design maintenant** :
1. Double-cliquer sur `start-browser.bat`
2. Attendre 5 secondes
3. Le navigateur s'ouvre automatiquement
4. Profiter du guide ! 🎨

**Pour l'application complète plus tard** :
1. Double-cliquer sur `start.bat`
2. Attendre 8 secondes
3. Electron s'ouvre automatiquement
4. Commencer à utiliser ! 🚀

---

**Choisissez votre solution et lancez l'application ! ✨**
