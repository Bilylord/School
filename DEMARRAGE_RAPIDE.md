# ⚡ Démarrage Rapide - Oisillons Bleu

## 🚀 En 3 Étapes

### Étape 1 : Installation (5 minutes)

Ouvrez un terminal dans le dossier `d:\Oisillons` et exécutez :

```bash
npm install
```

⏳ Attendez que toutes les dépendances soient installées...

### Étape 2 : Lancement (30 secondes)

```bash
npm run dev
```

✅ L'application s'ouvre automatiquement !

### Étape 3 : Premier Test (2 minutes)

1. **Ajouter un élève**
   - Cliquez sur "Élèves" dans la sidebar
   - Cliquez sur "Ajouter un élève"
   - Remplissez le formulaire
   - Cliquez sur "Ajouter"

2. **Voir les statistiques**
   - Retournez au Dashboard
   - Vos données apparaissent !

---

## 📋 Checklist de Vérification

Après l'installation, vérifiez que :

- [ ] L'application Electron s'ouvre
- [ ] La sidebar s'affiche avec tous les menus
- [ ] Le Dashboard montre les statistiques (0 au début)
- [ ] Vous pouvez naviguer entre les pages
- [ ] Vous pouvez ajouter un élève
- [ ] Vous pouvez ajouter un professeur
- [ ] Vous pouvez ajouter un employé
- [ ] La recherche fonctionne
- [ ] Les modifications fonctionnent
- [ ] Les suppressions fonctionnent

---

## 🎯 Scénario de Test Complet (10 minutes)

### 1. Ajouter des Élèves (3 min)

**Élève 1 :**
```
Code NISU: 123456789
Prénom: Jean
Nom: Dupont
Date de naissance: 15/08/2018
Classe: CP
Nom du père: Pierre Dupont
Nom de la mère: Marie Dupont
Téléphone: +509 3456 7890
Date d'inscription: 01/09/2024
```

**Élève 2 :**
```
Code NISU: 987654321
Prénom: Sophie
Nom: Martin
Date de naissance: 22/03/2019
Classe: PS
Téléphone: +509 3789 4561
Date d'inscription: 01/09/2024
```

### 2. Ajouter des Professeurs (2 min)

**Professeur 1 :**
```
Prénom: Marie
Nom: Dubois
Matière: Français
Téléphone: +509 3456 1234
Email: marie.dubois@oisillons.edu
Date d'embauche: 01/09/2020
Salaire: 35000
```

**Professeur 2 :**
```
Prénom: Jean
Nom: Leroy
Matière: Mathématiques
Téléphone: +509 3789 4567
Email: jean.leroy@oisillons.edu
Date d'embauche: 01/09/2019
Salaire: 38000
```

### 3. Ajouter des Employés (2 min)

**Employé 1 :**
```
Prénom: Robert
Nom: Mercier
Rôle: Directeur
Téléphone: +509 3456 9876
Date d'embauche: 01/01/2018
Salaire: 50000
```

**Employé 2 :**
```
Prénom: Isabelle
Nom: Lefebvre
Rôle: Secrétaire
Téléphone: +509 3789 6543
Date d'embauche: 01/09/2019
Salaire: 25000
```

### 4. Tester les Fonctionnalités (3 min)

- [ ] **Recherche** : Cherchez "Jean" dans les élèves
- [ ] **Modification** : Modifiez le téléphone d'un élève
- [ ] **Dashboard** : Vérifiez que les stats sont à jour
- [ ] **Sidebar** : Testez le bouton de réduction
- [ ] **Filtres** : Filtrez par classe dans les élèves

---

## 🎨 Interface Utilisateur

### Navigation

```
┌─────────────────────────────────────────────────────┐
│  SIDEBAR          │  HEADER                         │
│                   │  ┌──────────────────────────┐   │
│  🏠 Dashboard     │  │  Titre de la page        │   │
│  👨‍🎓 Élèves       │  │  [Recherche] [Actions]   │   │
│  👨‍🏫 Professeurs  │  └──────────────────────────┘   │
│  👥 Employés      │                                  │
│  💰 Paiements     │  CONTENU DE LA PAGE             │
│  ⚙️ Paramètres    │                                  │
│                   │  [Cards, Tables, etc.]          │
│  [Réduire]        │                                  │
└─────────────────────────────────────────────────────┘
```

### Couleurs Principales

- **Bleu Cyan (#1DA1F2)** : Boutons principaux, liens
- **Bleu Marine (#0A4275)** : Sidebar, boutons secondaires
- **Jaune-Orange (#FFB84D)** : Accents, professeurs
- **Vert (#10B981)** : Succès, statut actif
- **Rouge (#EF4444)** : Danger, suppressions

---

## 🔧 Raccourcis Clavier

| Raccourci | Action |
|-----------|--------|
| `Ctrl + S` | Sauvegarder (dans les formulaires) |
| `Esc` | Fermer une modal |
| `Ctrl + F` | Focus sur la recherche |
| `F5` | Recharger l'application |
| `F12` | Ouvrir les DevTools |

---

## ❓ Problèmes Courants

### L'application ne démarre pas

**Solution :**
```bash
# Supprimer node_modules et réinstaller
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Erreur "Port already in use"

**Solution :**
Modifier le port dans `vite.config.ts` :
```typescript
server: {
  port: 5174, // Changer de 5173 à 5174
}
```

### La base de données ne se crée pas

**Solution :**
1. Vérifier les permissions du dossier AppData
2. Relancer l'application en mode administrateur
3. Vérifier les logs dans la console Electron

### Les données ne s'affichent pas

**Solution :**
1. Ouvrir les DevTools (F12)
2. Vérifier la console pour les erreurs
3. Vérifier que la base de données existe
4. Recharger l'application (F5)

---

## 📊 Où Sont Mes Données ?

La base de données SQLite est stockée ici :

**Windows :**
```
C:\Users\[VotreNom]\AppData\Roaming\oisillons-bleu\oisillons.db
```

**macOS :**
```
~/Library/Application Support/oisillons-bleu/oisillons.db
```

**Linux :**
```
~/.config/oisillons-bleu/oisillons.db
```

Vous pouvez ouvrir ce fichier avec un outil comme [DB Browser for SQLite](https://sqlitebrowser.org/).

---

## 🎓 Tutoriel Vidéo (Étapes)

### 1. Installation
- Ouvrir le terminal
- Naviguer vers `d:\Oisillons`
- Exécuter `npm install`
- Attendre la fin

### 2. Premier Lancement
- Exécuter `npm run dev`
- L'application s'ouvre
- Explorer l'interface

### 3. Ajouter un Élève
- Cliquer sur "Élèves"
- Cliquer sur "Ajouter un élève"
- Remplir le formulaire
- Cliquer sur "Ajouter"
- Voir l'élève dans la liste

### 4. Rechercher
- Utiliser la barre de recherche
- Taper un nom
- Voir les résultats filtrés

### 5. Modifier
- Cliquer sur l'icône crayon
- Modifier les informations
- Cliquer sur "Modifier"
- Voir les changements

---

## 🎉 Félicitations !

Vous avez maintenant une application de gestion scolaire complète et fonctionnelle !

### Prochaines Étapes

1. ✅ Ajouter vos vraies données
2. ✅ Personnaliser les paramètres
3. ✅ Former votre équipe
4. ✅ Commencer à utiliser quotidiennement

### Besoin d'Aide ?

- 📖 Consultez `README.md` pour plus de détails
- 🗺️ Voir `ROADMAP.md` pour les fonctionnalités futures
- 📝 Utilisez `DONNEES_TEST.md` pour des exemples

---

**Bon travail avec Oisillons Bleu ! 🐦✨**
