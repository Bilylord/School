# Guide de Test - Personnalisation du Thème

## Instructions de Test

### 1. Ouvrir la Console du Navigateur
1. Dans l'application, appuyez sur **F12** ou **Ctrl+Shift+I**
2. Allez dans l'onglet **Console**
3. Gardez la console ouverte pendant les tests

### 2. Tester le Chargement Initial
1. Rechargez la page (F5)
2. Vous devriez voir dans la console :
   ```
   🎨 Application du thème: {primary_color: "#1DA1F2", ...}
   ✅ Variables CSS appliquées: {primary: "#1DA1F2", ...}
   ```

### 3. Tester le Changement de Couleur
1. Allez dans **Paramètres > Apparence**
2. Changez la couleur primaire (par exemple, rouge `#EF4444`)
3. Cliquez sur **"Enregistrer"**
4. Dans la console, vous devriez voir :
   ```
   💾 Sauvegarde des paramètres d'apparence: {primary_color: "#EF4444", ...}
   📢 Déclenchement de l'événement theme-changed
   🎨 Application du thème: {primary_color: "#EF4444", ...}
   ✅ Variables CSS appliquées: {primary: "#EF4444", ...}
   ```

### 4. Vérifier l'Application Visuelle

#### Éléments qui DOIVENT changer de couleur :

**Couleur Primaire (ex: rouge #EF4444) :**
- ✅ Logo "Oisillons Bleu" dans la sidebar
- ✅ Éléments de menu actifs dans la sidebar
- ✅ Boutons "Enregistrer" dans les paramètres
- ✅ Boutons d'action principaux
- ✅ Liens et textes en couleur primaire
- ✅ Badges et indicateurs

**Couleur Secondaire (ex: vert foncé #047857) :**
- ✅ Fond de la sidebar
- ✅ En-têtes de sections
- ✅ Éléments secondaires

**Couleur Accent (ex: jaune #FBBF24) :**
- ✅ Highlights
- ✅ Badges spéciaux
- ✅ Éléments d'accentuation

### 5. Vérifier les Variables CSS dans le Navigateur

1. Dans la console, tapez :
   ```javascript
   getComputedStyle(document.documentElement).getPropertyValue('--color-primary')
   ```
2. Vous devriez voir la couleur que vous avez définie (ex: `#EF4444`)

3. Tapez aussi :
   ```javascript
   document.documentElement.style.getPropertyValue('--color-primary')
   ```

### 6. Vérifier le localStorage

1. Dans DevTools, allez dans **Application > Local Storage**
2. Cherchez la clé `oisillons_settings_appearance`
3. Vérifiez que vos couleurs sont bien sauvegardées

### 7. Test de Rechargement

1. Après avoir changé les couleurs et sauvegardé
2. Rechargez la page (F5)
3. Les couleurs personnalisées doivent persister
4. Vérifiez la console pour confirmer le chargement

## Problèmes Possibles

### Les couleurs ne changent pas du tout

**Vérifications :**
1. ✅ La console affiche-t-elle les logs ?
2. ✅ Le hook `useTheme` est-il appelé ?
3. ✅ Les variables CSS sont-elles définies ?

**Solution :**
```javascript
// Dans la console, vérifiez :
console.log(getComputedStyle(document.documentElement).getPropertyValue('--color-primary'));

// Forcez l'application :
document.documentElement.style.setProperty('--color-primary', '#EF4444');
```

### Les couleurs changent mais pas partout

**Cause :** Certains éléments utilisent des couleurs Tailwind en dur

**Solution :** Les classes CSS personnalisées avec `!important` dans `index.css` devraient surcharger Tailwind

### Les couleurs reviennent aux valeurs par défaut

**Cause :** localStorage n'est pas sauvegardé

**Vérification :**
```javascript
// Dans la console :
localStorage.getItem('oisillons_settings_appearance')
```

## Commandes de Débogage

### Afficher la configuration actuelle
```javascript
JSON.parse(localStorage.getItem('oisillons_settings_appearance') || '{}')
```

### Forcer une couleur
```javascript
document.documentElement.style.setProperty('--color-primary', '#EF4444');
```

### Réinitialiser les couleurs
```javascript
localStorage.removeItem('oisillons_settings_appearance');
location.reload();
```

### Vérifier toutes les variables CSS
```javascript
const root = document.documentElement;
console.log({
  primary: getComputedStyle(root).getPropertyValue('--color-primary'),
  secondary: getComputedStyle(root).getPropertyValue('--color-secondary'),
  accent: getComputedStyle(root).getPropertyValue('--color-accent')
});
```

## Couleurs de Test Recommandées

### Test 1 : Rouge vif
- Primaire : `#EF4444`
- Secondaire : `#B91C1C`
- Accent : `#FBBF24`

### Test 2 : Vert
- Primaire : `#10B981`
- Secondaire : `#047857`
- Accent : `#F59E0B`

### Test 3 : Violet
- Primaire : `#8B5CF6`
- Secondaire : `#6D28D9`
- Accent : `#F59E0B`

## Résultat Attendu

Après avoir changé la couleur primaire en rouge (#EF4444) :
- ✅ Le logo "Oisillons Bleu" devient rouge
- ✅ Les boutons principaux deviennent rouges
- ✅ Les éléments de menu actifs deviennent rouges
- ✅ Les liens deviennent rouges
- ✅ Le changement est immédiat (pas besoin de recharger)
- ✅ Le changement persiste après rechargement

## Rapport de Bug

Si les couleurs ne s'appliquent toujours pas, notez :
1. Les messages dans la console
2. La valeur de `--color-primary` dans les DevTools
3. Le contenu de `localStorage.getItem('oisillons_settings_appearance')`
4. Une capture d'écran de la console
