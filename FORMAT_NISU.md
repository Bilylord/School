# 📋 Format du Code NISU

## ✅ Nouveau Format Validé

Le code NISU (Numéro d'Identification Scolaire Unique) accepte maintenant le format **alphanumérique**.

### Règles de Validation

- **Caractères autorisés** : Lettres (A-Z, a-z) et chiffres (0-9)
- **Longueur** : Entre 6 et 20 caractères
- **Normalisation** : Automatiquement converti en MAJUSCULES
- **Espaces** : Automatiquement supprimés (trim)

### Format Regex

```regex
^[A-Z0-9]{6,20}$
```

## 📝 Exemples Valides

### Format Complet (20 caractères)
```
ARIF20210703G0700001
ARIF20190322G0700002
ARIF20171110G0700003
```

### Format Court (6-12 caractères)
```
ABC123
ELEVE001
NISU2024
```

### Format Mixte
```
A1B2C3D4
STUDENT123
2024ARIF01
```

## ❌ Exemples Invalides

```
12345          ❌ Trop court (moins de 6 caractères)
ABC            ❌ Trop court (moins de 6 caractères)
ARIF20210703G0700001X ❌ Trop long (plus de 20 caractères)
NISU-2024      ❌ Contient un tiret (non autorisé)
NISU 2024      ❌ Contient un espace (sera supprimé automatiquement)
NISU@2024      ❌ Contient un caractère spécial
```

## 🔄 Normalisation Automatique

L'application normalise automatiquement les codes NISU :

| Entrée | Après Normalisation |
|--------|---------------------|
| `  arif20210703g0700001  ` | `ARIF20210703G0700001` |
| `nisu2024` | `NISU2024` |
| `ABC 123` | `ABC123` |
| `a1b2c3` | `A1B2C3` |

## 📊 Structure du Code NISU (Exemple)

Pour le code `ARIF20210703G0700001` :

```
ARIF          - Code de l'école/région (4 lettres)
20210703      - Date (YYYYMMDD)
G             - Genre ou autre identifiant (1 lettre)
0700001       - Numéro séquentiel (7 chiffres)
```

**Note** : Cette structure est un exemple. Votre école peut avoir sa propre convention.

## 🔧 Implémentation Technique

### Validation (validators.ts)

```typescript
export function isValidNISU(code: string): boolean {
  const trimmed = code.trim().toUpperCase();
  return /^[A-Z0-9]{6,20}$/.test(trimmed);
}
```

### Message d'Erreur

```
"Le code NISU doit contenir entre 6 et 20 caractères alphanumériques"
```

### Placeholder dans le Formulaire

```
"Ex: ARIF20210703G0700001"
```

### Texte d'Aide

```
"6 à 20 caractères alphanumériques"
```

## 📁 Base de Données

### Colonne SQLite

```sql
nisu_code TEXT UNIQUE NOT NULL
```

La colonne accepte déjà le format alphanumérique. Aucune migration nécessaire.

### Index

```sql
CREATE INDEX idx_students_nisu ON students(nisu_code);
```

L'index optimise les recherches par code NISU.

## 🧪 Tests

### Codes de Test Disponibles

Utilisez ces codes NISU pour vos tests (voir `DONNEES_TEST.md`) :

1. `ARIF20210703G0700001` - Jean Dupont
2. `ARIF20190322G0700002` - Sophie Martin
3. `ARIF20171110G0700003` - Marc Bernard
4. `ARIF20180605G0700004` - Emma Petit
5. `ARIF20200118G0700005` - Lucas Moreau

## 📝 Import CSV

### Format Attendu

```csv
Code NISU,Nom,Prénom,Classe,Date de naissance,...
ARIF20210703G0700001,Dupont,Jean,CP,2018-08-15,...
ARIF20190322G0700002,Martin,Sophie,PS,2019-03-22,...
```

### Validation à l'Import

- Chaque code NISU est validé avant insertion
- Les doublons sont rejetés (contrainte UNIQUE)
- Les codes invalides génèrent une erreur

## 🔍 Recherche

Le code NISU est indexé et peut être utilisé pour :

- Recherche exacte : `ARIF20210703G0700001`
- Recherche partielle : `ARIF2021` (trouve tous les codes commençant par ARIF2021)
- Recherche dans la barre de recherche globale

## ✅ Checklist de Migration

Si vous aviez des codes NISU numériques (ancien format) :

- [ ] Identifier tous les codes NISU existants
- [ ] Décider du nouveau format (ex: préfixe + ancien code)
- [ ] Créer un script de migration si nécessaire
- [ ] Mettre à jour la base de données
- [ ] Vérifier l'unicité des nouveaux codes
- [ ] Tester l'import/export

## 🎯 Bonnes Pratiques

### Recommandations

1. **Définir une convention** : Établissez un format standard pour votre école
2. **Documenter** : Expliquez la structure du code à votre équipe
3. **Préfixe unique** : Utilisez un préfixe identifiant votre école
4. **Numérotation séquentielle** : Facilitez le suivi et l'audit
5. **Éviter les ambiguïtés** : Ne pas utiliser O/0, I/1, etc. si possible

### Exemple de Convention

```
[ÉCOLE][ANNÉE][MOIS][JOUR][GENRE][SÉQUENCE]
  4      4      2     2      1       7
  
ARIF   2021   07    03     G    0700001
```

## 📞 Support

Pour toute question sur le format NISU :
- Consultez ce document
- Voir les exemples dans `DONNEES_TEST.md`
- Tester avec le formulaire élève

---

**Format NISU mis à jour avec succès ! ✅**
