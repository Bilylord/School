# Configuration Complète du Niveau Secondaire

## ✅ Implémentation Terminée

Le niveau **Secondaire** dispose maintenant d'une configuration complète, identique à celle de Kindergarten et Fondamental. L'école peut évoluer et ajouter le secondaire à tout moment !

## 🎯 Fonctionnalités Ajoutées

### 1. Configuration des Niveaux
- **3 niveaux disponibles** :
  - 7ème AF (Rhéto)
  - 8ème AF (Seconde)
  - 9ème AF (Philo)

### 2. Nomenclature Personnalisable
Deux systèmes au choix :
- **Standard (Haïtien)** : 7ème AF, 8ème AF, 9ème AF
- **Français** : Rhéto, Seconde, Philo

### 3. Configuration par Niveau
Pour chaque niveau, vous pouvez définir :
- **Sections disponibles** (A, B, C, etc.)
- **Capacité par section** (nombre d'élèves max)

### 4. Aperçu en Temps Réel
- Liste des classes générées automatiquement
- Calcul automatique de la capacité totale
- Prévisualisation avant sauvegarde

## 📋 Utilisation

### Étape 1 : Activer le Secondaire
1. Aller dans **Paramètres > Académique**
2. Section "Niveaux disponibles"
3. **Activer le toggle "Secondaire"** (bleu = activé)

### Étape 2 : Configurer les Niveaux
1. Une section "Configuration Secondaire" apparaît
2. Cliquer sur **"Modifier"**
3. Un modal s'ouvre avec :
   - Choix de la nomenclature
   - Configuration des 3 niveaux

### Étape 3 : Personnaliser
Pour chaque niveau (7ème, 8ème, 9ème AF) :
1. **Sections disponibles** : Entrer les sections séparées par des virgules
   - Exemple : `A, B` ou `A, B, C, D`
2. **Capacité par section** : Nombre d'élèves maximum
   - Exemple : `30` ou `35`

### Étape 4 : Vérifier et Sauvegarder
1. **Aperçu** : Voir les classes qui seront générées
   - Exemple : `7AF-A`, `7AF-B`, `8AF-A`, etc.
2. **Capacité totale** : Vérifier le nombre total d'élèves
3. Cliquer sur **"Enregistrer les modifications"**

## 💡 Exemple de Configuration

### Configuration Type 1 : École Débutante
```
7ème AF : Section A, Capacité 25
8ème AF : Section A, Capacité 25
9ème AF : Section A, Capacité 20

Résultat : 3 classes, 70 élèves max
```

### Configuration Type 2 : École Moyenne
```
7ème AF : Sections A, B - Capacité 30
8ème AF : Sections A, B - Capacité 30
9ème AF : Section A - Capacité 25

Résultat : 5 classes, 145 élèves max
```

### Configuration Type 3 : Grande École
```
7ème AF : Sections A, B, C - Capacité 35
8ème AF : Sections A, B, C - Capacité 35
9ème AF : Sections A, B - Capacité 30

Résultat : 8 classes, 270 élèves max
```

## 🔧 Fichiers Modifiés

### 1. Types (`src/types/index.ts`)
```typescript
export interface AcademicConfig {
  // ... autres champs
  secondaire_nomenclature: 'standard' | 'french';
  secondaire_levels?: LevelConfiguration[];
}
```

### 2. Composant Modal (`src/components/settings/SecondaireConfigModal.tsx`)
- Nouveau composant créé
- Interface complète de configuration
- Prévisualisation en temps réel

### 3. Settings (`src/pages/Settings.tsx`)
- Ajout des états pour la configuration Secondaire
- Fonctions de gestion (save, display, calculate)
- Intégration du modal
- Affichage de la configuration actuelle

### 4. Service localStorage (`src/services/localStorage.service.ts`)
- Configuration par défaut du Secondaire
- Sauvegarde de `secondaire_nomenclature`
- Sauvegarde de `secondaire_levels`

## 📊 Configuration Par Défaut

Quand vous activez le Secondaire pour la première fois :
```javascript
{
  secondaire_nomenclature: 'standard',
  secondaire_levels: [
    { level_number: 7, sections: ['A'], capacity: 30 },
    { level_number: 8, sections: ['A'], capacity: 30 },
    { level_number: 9, sections: ['A'], capacity: 30 }
  ]
}
```

**Résultat** : 3 classes (7AF-A, 8AF-A, 9AF-A), 90 élèves max

## 💾 Sauvegarde

Les données sont sauvegardées dans `localStorage` :
- **Clé** : `oisillons_settings`
- **Catégorie** : `academic`
- **Champs** :
  - `secondaire_enabled` (boolean)
  - `secondaire_nomenclature` (string)
  - `secondaire_levels` (json)

## 🎨 Interface Utilisateur

### Couleurs
- **Fond** : Violet clair (`bg-purple-50`)
- **Bordure** : Violet (`border-purple-200`)
- **Badges** : Violet (`bg-purple-100 text-purple-700`)

### Affichage
Chaque niveau configuré affiche :
- Niveau (ex: 7ème AF)
- Nom alternatif (ex: Rhéto)
- Code court (ex: 7AF)
- Sections (ex: A, B)
- Capacité par section (ex: 30)

## ✨ Avantages

### Pour l'École
- ✅ **Évolutivité** : Peut ajouter le secondaire quand elle grandit
- ✅ **Flexibilité** : Configuration adaptable à la taille
- ✅ **Simplicité** : Interface intuitive

### Pour la Gestion
- ✅ **Prévision** : Calcul automatique de la capacité
- ✅ **Organisation** : Classes générées automatiquement
- ✅ **Cohérence** : Même système que Kindergarten et Fondamental

## 🔄 Workflow Complet

```
1. École démarre avec Kindergarten + Fondamental
   ↓
2. École grandit et veut ajouter le Secondaire
   ↓
3. Activer le toggle "Secondaire" dans Paramètres
   ↓
4. Cliquer sur "Modifier" pour configurer
   ↓
5. Choisir la nomenclature (Standard ou Français)
   ↓
6. Configurer chaque niveau (sections + capacité)
   ↓
7. Vérifier l'aperçu
   ↓
8. Enregistrer
   ↓
9. Les classes du Secondaire sont maintenant disponibles !
```

## 🧪 Test de Vérification

1. **Activer le Secondaire**
2. **Cliquer sur "Modifier"**
3. **Changer la nomenclature** → Vérifier que les noms changent
4. **Modifier les sections** de 7ème AF : `A, B, C`
5. **Modifier la capacité** : `35`
6. **Vérifier l'aperçu** : Doit afficher `7AF-A, 7AF-B, 7AF-C`
7. **Capacité totale** : Doit afficher `105` (3 sections × 35)
8. **Enregistrer**
9. **Recharger la page** (F5)
10. **Retourner dans Paramètres > Académique**
11. ✅ La configuration doit être conservée

## 🎉 Résultat Final

Le niveau Secondaire est maintenant **100% fonctionnel** avec :
- ✅ Activation/désactivation
- ✅ Configuration complète des niveaux
- ✅ Choix de nomenclature
- ✅ Gestion des sections et capacités
- ✅ Prévisualisation
- ✅ Sauvegarde persistante
- ✅ Interface cohérente avec les autres niveaux

L'école peut maintenant évoluer du préscolaire jusqu'au lycée ! 🚀
