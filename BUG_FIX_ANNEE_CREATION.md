# Correction du Bug - Année de Création

## 🐛 Problème Identifié

Dans les **Paramètres > École**, le champ "Année de création" avait un bug :
- Quand on effaçait l'année, elle réapparaissait automatiquement avec la valeur `2010`
- Impossible de modifier ou de laisser le champ vide

## 🔍 Analyse du Bug

### Cause 1 : Logique de onChange (Settings.tsx ligne 184)
```typescript
// ❌ AVANT (bugué)
onChange={(e) => handleChange('founding_year', parseInt(e.target.value) || 2010)}
```

**Problème :** 
- Quand le champ est vide, `parseInt('')` retourne `NaN`
- L'opérateur `||` considère `NaN` comme falsy
- Donc il utilisait toujours la valeur par défaut `2010`

### Cause 2 : Sauvegarde dans localStorage (localStorage.service.ts ligne 592)
```typescript
// ❌ AVANT (incomplet)
if (value !== undefined && value !== null) {
  this.setSetting('school', key, value, dataType);
}
```

**Problème :**
- Les valeurs `undefined` n'étaient pas sauvegardées
- L'ancienne valeur restait en mémoire
- Impossible de "vider" un champ optionnel

## ✅ Solution Appliquée

### 1. Correction du onChange (Settings.tsx)
```typescript
// ✅ APRÈS (corrigé)
onChange={(e) => {
  const value = e.target.value;
  if (value === '') {
    handleChange('founding_year', undefined as any);
  } else {
    const year = parseInt(value);
    if (!isNaN(year)) {
      handleChange('founding_year', year);
    }
  }
}}
```

**Améliorations :**
- ✅ Si le champ est vide → définir `undefined`
- ✅ Sinon, parser la valeur
- ✅ Ne mettre à jour que si c'est un nombre valide
- ✅ Pas de valeur par défaut forcée

### 2. Correction de la sauvegarde (localStorage.service.ts)
```typescript
// ✅ APRÈS (corrigé)
if (value !== undefined && value !== null && value !== '') {
  const dataType = typeof value === 'number' ? 'number' : 'string';
  this.setSetting('school', key, value, dataType);
} else if (value === undefined || value === null || value === '') {
  // Supprimer le paramètre si la valeur est vide
  const settings = this.getAllSettings();
  const filtered = settings.filter(s => !(s.category === 'school' && s.key === key));
  localStorage.setItem(this.STORAGE_KEYS.settings, JSON.stringify(filtered));
}
```

**Améliorations :**
- ✅ Sauvegarder les valeurs valides
- ✅ **Supprimer** le paramètre du localStorage si vide
- ✅ Permet de vraiment "effacer" une valeur optionnelle

## 🧪 Test de Vérification

### Scénario 1 : Modifier l'année
1. Aller dans **Paramètres > École**
2. Changer "Année de création" de `2010` à `2015`
3. Cliquer sur "Enregistrer"
4. ✅ L'année doit rester `2015`

### Scénario 2 : Effacer l'année
1. Aller dans **Paramètres > École**
2. Effacer complètement le champ "Année de création"
3. Cliquer sur "Enregistrer"
4. ✅ Le champ doit rester vide (pas de réapparition de 2010)

### Scénario 3 : Recharger la page
1. Après avoir effacé l'année
2. Recharger la page (F5)
3. Aller dans **Paramètres > École**
4. ✅ Le champ doit toujours être vide

### Scénario 4 : Entrer une nouvelle année après effacement
1. Champ vide
2. Taper `2020`
3. Cliquer sur "Enregistrer"
4. ✅ L'année doit être `2020`

## 📁 Fichiers Modifiés

1. **src/pages/Settings.tsx** (lignes 180-195)
   - Correction de la logique onChange pour le champ "Année de création"

2. **src/services/localStorage.service.ts** (lignes 590-602)
   - Correction de `saveSchoolInfo` pour permettre la suppression de valeurs

## 🎯 Impact

Cette correction s'applique aussi potentiellement à d'autres champs optionnels de type `number` :
- Tous les champs numériques optionnels peuvent maintenant être vidés
- La logique de sauvegarde gère correctement les suppressions

## ✨ Résultat

Le champ "Année de création" fonctionne maintenant correctement :
- ✅ Peut être modifié
- ✅ Peut être effacé
- ✅ Ne se réinitialise plus automatiquement
- ✅ Persiste correctement après sauvegarde
