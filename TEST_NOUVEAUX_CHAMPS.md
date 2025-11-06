# ⚡ Test Rapide - Nouveaux Champs

## ✅ Changements Appliqués

1. **Élèves** : Champ "Genre" ajouté (Garçon/Fille)
2. **Professeurs** : "Matière" remplacée par "Rôle" avec sélection
3. **Employés** : "Rôle" transformé en sélection

---

## 🚀 Test Immédiat

### Vite tourne déjà !

👉 **Ouvrir** : http://localhost:5173/

---

## 1️⃣ Tester les Élèves (Genre)

### Étapes

1. Aller sur http://localhost:5173/students
2. Cliquer sur **"Ajouter un élève"**
3. Remplir le formulaire :

```
Code NISU:              ARIF20210703G0700001
Statut:                 Actif
Prénom:                 Jean
Nom:                    Dupont
Date de naissance:      2018-08-15
Genre:                  Garçon          ← NOUVEAU !
Classe:                 CP
Nom du père:            Pierre Dupont
Nom de la mère:         Marie Dupont
Téléphone:              +509 3456 7890
Date d'inscription:     2024-09-01
```

4. Cliquer sur **"Ajouter"**

### Résultat Attendu

✅ L'élève est ajouté avec le genre "Garçon"
✅ Le champ Genre est visible dans le formulaire
✅ Deux options : Garçon / Fille

---

## 2️⃣ Tester les Professeurs (Rôle)

### Étapes

1. Aller sur http://localhost:5173/teachers
2. Cliquer sur **"Ajouter un professeur"**
3. Remplir le formulaire :

```
Prénom:                 Marie
Nom:                    Dubois
Rôle:                   Enseignant(e) Maternelle    ← MODIFIÉ !
Téléphone:              +509 3456 1234
Email:                  marie.dubois@oisillons.edu
Date d'embauche:        2020-09-01
Salaire:                35000
Statut:                 Actif
```

4. Cliquer sur **"Ajouter"**

### Résultat Attendu

✅ Le professeur est ajouté avec le rôle "Enseignant(e) Maternelle"
✅ Le champ "Rôle" est un select (pas un champ texte)
✅ Options disponibles :
   - Enseignant(e) Maternelle
   - Enseignant(e) Primaire
   - Enseignant(e) Kindergarten
   - Enseignant(e) Fondamental
   - Directeur/Directrice
   - Directeur/Directrice Adjoint(e)

✅ La colonne "Rôle" s'affiche dans le tableau (au lieu de "Matière")

---

## 3️⃣ Tester les Employés (Rôle)

### Étapes

1. Aller sur http://localhost:5173/employees
2. Cliquer sur **"Ajouter un employé"**
3. Remplir le formulaire :

```
Prénom:                 Jean
Nom:                    Martin
Rôle:                   Secrétaire      ← MODIFIÉ (select) !
Téléphone:              +509 3789 4567
Date d'embauche:        2021-01-15
Salaire:                25000
Statut:                 Actif
```

4. Cliquer sur **"Ajouter"**

### Résultat Attendu

✅ L'employé est ajouté avec le rôle "Secrétaire"
✅ Le champ "Rôle" est un select (pas un champ texte)
✅ Options disponibles :
   - Secrétaire
   - Comptable
   - Bibliothécaire
   - Gardien/Gardienne
   - Agent d'entretien
   - Cuisinier/Cuisinière
   - Chauffeur/Chauffeuse
   - Technicien/Technicienne
   - Assistant(e) Administratif

---

## 🎯 Checklist de Test

### Élèves

- [ ] Ouvrir la page Élèves
- [ ] Cliquer sur "Ajouter un élève"
- [ ] Vérifier que le champ "Genre" est présent
- [ ] Vérifier les options : Garçon / Fille
- [ ] Ajouter un élève garçon
- [ ] Ajouter une élève fille
- [ ] Vérifier que les deux sont dans la liste

### Professeurs

- [ ] Ouvrir la page Professeurs
- [ ] Cliquer sur "Ajouter un professeur"
- [ ] Vérifier que le champ "Rôle" est un select
- [ ] Vérifier les 6 options de rôle
- [ ] Ajouter un professeur avec "Enseignant(e) Maternelle"
- [ ] Ajouter un professeur avec "Enseignant(e) Fondamental"
- [ ] Vérifier que la colonne "Rôle" s'affiche (pas "Matière")

### Employés

- [ ] Ouvrir la page Employés
- [ ] Cliquer sur "Ajouter un employé"
- [ ] Vérifier que le champ "Rôle" est un select
- [ ] Vérifier les 9 options de rôle
- [ ] Ajouter un employé avec "Secrétaire"
- [ ] Ajouter un employé avec "Gardien/Gardienne"
- [ ] Vérifier que les deux sont dans la liste

---

## 📊 Exemples de Données

### Élève Garçon

```
Code NISU:          ARIF20210703G0700001
Prénom:             Jean
Nom:                Dupont
Date de naissance:  2018-08-15
Genre:              Garçon
Classe:             CP
```

### Élève Fille

```
Code NISU:          ARIF20190322G0700002
Prénom:             Sophie
Nom:                Martin
Date de naissance:  2019-03-22
Genre:              Fille
Classe:             PS
```

### Professeur Maternelle

```
Prénom:             Marie
Nom:                Dubois
Rôle:               Enseignant(e) Maternelle
Téléphone:          +509 3456 1234
Email:              marie.dubois@oisillons.edu
Date d'embauche:    2020-09-01
Salaire:            35000
```

### Professeur Fondamental

```
Prénom:             Jean
Nom:                Leroy
Rôle:               Enseignant(e) Fondamental
Téléphone:          +509 3789 4567
Email:              jean.leroy@oisillons.edu
Date d'embauche:    2019-09-01
Salaire:            38000
```

### Employé Secrétaire

```
Prénom:             Claire
Nom:                Petit
Rôle:               Secrétaire
Téléphone:          +509 3654 7891
Date d'embauche:    2021-01-15
Salaire:            25000
```

### Employé Gardien

```
Prénom:             Pierre
Nom:                Moreau
Rôle:               Gardien/Gardienne
Téléphone:          +509 3987 1234
Date d'embauche:    2020-06-01
Salaire:            20000
```

---

## 🔍 Vérifications Visuelles

### Formulaire Élèves

Vous devriez voir :
```
┌─────────────────────────────────────┐
│ Code NISU *         [____________]  │
│ Statut              [Actif      ▼]  │
│ Prénom *            [____________]  │
│ Nom *               [____________]  │
│ Date de naissance * [2018-08-15  ]  │
│ Genre *             [Garçon     ▼]  │ ← NOUVEAU
│ Classe *            [CP         ▼]  │
│ ...                                 │
└─────────────────────────────────────┘
```

### Formulaire Professeurs

Vous devriez voir :
```
┌─────────────────────────────────────┐
│ Prénom *            [____________]  │
│ Nom *               [____________]  │
│ Rôle *              [Enseignant...▼]│ ← MODIFIÉ
│ Téléphone           [____________]  │
│ Email               [____________]  │
│ ...                                 │
└─────────────────────────────────────┘
```

### Formulaire Employés

Vous devriez voir :
```
┌─────────────────────────────────────┐
│ Prénom *            [____________]  │
│ Nom *               [____________]  │
│ Rôle *              [Secrétaire ▼]  │ ← MODIFIÉ
│ Téléphone           [____________]  │
│ Date d'embauche *   [2024-01-15  ]  │
│ ...                                 │
└─────────────────────────────────────┘
```

---

## 💡 Astuces

### Modifier un Élève Existant

Si vous avez déjà des élèves sans genre :
1. Cliquer sur l'icône crayon (modifier)
2. Sélectionner le genre
3. Cliquer sur "Modifier"

### Vérifier les Données

**Console du navigateur (F12)** :
```javascript
// Voir les élèves
console.log(JSON.parse(localStorage.getItem('oisillons_students')));

// Voir les professeurs
console.log(JSON.parse(localStorage.getItem('oisillons_teachers')));

// Voir les employés
console.log(JSON.parse(localStorage.getItem('oisillons_employees')));
```

---

## 🎉 Résultat

**Les nouveaux champs fonctionnent !**

- ✅ Genre pour les élèves (Garçon/Fille)
- ✅ Rôle pour les professeurs (select avec 6 options)
- ✅ Rôle pour les employés (select avec 9 options)
- ✅ Plus de "Matière" pour les professeurs
- ✅ Formulaires plus adaptés au contexte

---

**Testez maintenant ! Ouvrez http://localhost:5173/ ! 🚀**
