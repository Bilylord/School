# Personnalisation du Thème - Oisillons Bleu

## Vue d'ensemble

Le système de personnalisation du thème permet de modifier les couleurs de l'application en temps réel. Les modifications sont sauvegardées et appliquées automatiquement à toute l'interface.

## Comment ça fonctionne

### 1. Variables CSS Dynamiques
L'application utilise des variables CSS (`--color-primary`, `--color-secondary`, `--color-accent`) qui sont modifiées dynamiquement via JavaScript.

### 2. Hook useTheme
Le hook `useTheme` :
- Charge les préférences de couleur depuis localStorage
- Applique les couleurs aux variables CSS
- Écoute les changements et met à jour l'interface en temps réel

### 3. Tailwind CSS
Tailwind est configuré pour utiliser ces variables CSS, permettant à toutes les classes Tailwind (`bg-primary`, `text-secondary`, etc.) de refléter les couleurs personnalisées.

## Utilisation

### Changer les Couleurs

1. Allez dans **Paramètres > Apparence**
2. Cliquez sur le sélecteur de couleur ou entrez un code hexadécimal
3. Cliquez sur **"Enregistrer"**
4. Les couleurs sont appliquées **immédiatement** dans toute l'application

### Couleurs Disponibles

- **Couleur Primaire** : Utilisée pour les boutons principaux, liens, éléments actifs
- **Couleur Secondaire** : Utilisée pour la sidebar, en-têtes, éléments secondaires
- **Couleur Accent** : Utilisée pour les highlights, badges, notifications

### Réinitialiser les Couleurs

Cliquez sur **"Réinitialiser"** pour revenir aux couleurs par défaut :
- Primaire : `#1DA1F2` (Bleu)
- Secondaire : `#0A4275` (Bleu foncé)
- Accent : `#FFB84D` (Orange)

## Paramètres Supplémentaires

### Langue
- Français
- Créole haïtien
- Anglais

### Format de Date
- DD/MM/YYYY (Europe)
- MM/DD/YYYY (US)
- YYYY-MM-DD (ISO)

### Devise
- HTG (Gourde haïtienne)
- USD (Dollar américain)

### Mode d'Affichage
- **Clair** : Thème clair (par défaut)
- **Sombre** : Thème sombre (à venir)
- **Automatique** : Suit les préférences système

## Technique

### Structure des Fichiers

```
src/
├── hooks/
│   └── useTheme.ts          # Hook pour appliquer le thème
├── services/
│   └── localStorage.service.ts  # Sauvegarde des préférences
├── pages/
│   └── Settings.tsx         # Interface de configuration
├── index.css                # Variables CSS
└── tailwind.config.js       # Configuration Tailwind
```

### Variables CSS

```css
:root {
  --color-primary: #1DA1F2;
  --color-primary-rgb: 29, 161, 242;
  --color-secondary: #0A4275;
  --color-secondary-rgb: 10, 66, 117;
  --color-accent: #FFB84D;
  --color-accent-rgb: 255, 184, 77;
}
```

### Utilisation dans le Code

**Avec Tailwind :**
```tsx
<button className="bg-primary text-white hover:bg-primary-600">
  Bouton
</button>
```

**Avec CSS :**
```css
.custom-element {
  background-color: var(--color-primary);
  color: rgba(var(--color-primary-rgb), 0.8);
}
```

## Exemples de Combinaisons de Couleurs

### Thème Bleu (Par défaut)
- Primaire : `#1DA1F2`
- Secondaire : `#0A4275`
- Accent : `#FFB84D`

### Thème Vert
- Primaire : `#10B981`
- Secondaire : `#047857`
- Accent : `#FBBF24`

### Thème Violet
- Primaire : `#8B5CF6`
- Secondaire : `#6D28D9`
- Accent : `#F59E0B`

### Thème Rouge
- Primaire : `#EF4444`
- Secondaire : `#B91C1C`
- Accent : `#FBBF24`

## Dépannage

### Les couleurs ne s'appliquent pas
1. Vérifiez que vous avez cliqué sur "Enregistrer"
2. Rechargez la page (F5)
3. Vérifiez la console pour les erreurs

### Les couleurs sont bizarres
1. Cliquez sur "Réinitialiser" dans Paramètres > Apparence
2. Utilisez des codes hexadécimaux valides (#RRGGBB)

### Retour aux couleurs par défaut
Supprimez la clé `oisillons_settings_appearance` dans localStorage :
1. Ouvrez DevTools (F12)
2. Application > Local Storage
3. Supprimez `oisillons_settings_appearance`
4. Rechargez la page

## Notes Importantes

- ✅ Les modifications sont sauvegardées localement
- ✅ Les couleurs s'appliquent en temps réel
- ✅ Compatible avec tous les composants Tailwind
- ⚠️ Les couleurs très claires ou très foncées peuvent affecter la lisibilité
- ⚠️ Testez vos couleurs sur différentes pages de l'application

## Support

Pour toute question sur la personnalisation du thème, contactez l'administrateur système.
