# 🎨 Guide Design Interactif - Oisillons Bleu

## 📍 Accès au Guide

Le guide design interactif est maintenant disponible dans l'application !

### Comment y accéder

1. **Lancer l'application** :
   ```bash
   npm run dev
   ```

2. **Accéder au guide** :
   - Dans votre navigateur, allez à : `http://localhost:5173/design-guide`
   - Ou ajoutez `/design-guide` à l'URL de l'application

### Alternative : Accès Direct

Si vous voulez juste voir le guide sans lancer toute l'application Electron :

```bash
# Lancer uniquement Vite
npm run dev:vite

# Puis ouvrir dans le navigateur
http://localhost:5173/design-guide
```

---

## 🎯 Contenu du Guide

Le guide interactif contient 4 sections :

### 🎨 1. Couleurs
- Palette complète avec codes hex
- Usage de chaque couleur
- Configuration Tailwind
- Exemples visuels

### 🧩 2. Composants
- **Boutons** : Tous les variants (primary, secondary, accent, outline, danger)
- **Cards** : Cards statistiques avec gradients
- **Formulaires** : Exemple de formulaire élève
- **Tables** : Table de données avec actions

### 📐 3. Layout
- **Sidebar** : Navigation complète avec badges
- **Header** : Barre d'actions avec recherche
- **Structure** : Organisation de la page

### 💾 4. Base de données
- **Schéma SQLite** : Structure complète des tables
- **Format Import CSV** : Templates pour élèves
- **Format Import** : Templates pour professeurs/employés
- **Exemples** : Données de test

---

## 🚀 Fonctionnalités du Guide

### Navigation par Onglets
- Cliquez sur les onglets en haut pour naviguer entre les sections
- Interface responsive et moderne
- Exemples interactifs

### Exemples de Code
- Code SQL pour la base de données
- Configuration Tailwind
- Formats CSV pour l'import

### Visualisation
- Couleurs avec codes hex
- Composants fonctionnels
- Layout complet

---

## 💡 Utilisation

### Pour les Designers
- Référence rapide pour les couleurs
- Exemples de composants
- Standards UI/UX

### Pour les Développeurs
- Code prêt à copier
- Structure de la base de données
- Formats d'import/export

### Pour les Utilisateurs
- Comprendre l'interface
- Formats de données attendus
- Guide d'utilisation visuel

---

## 🎨 Captures d'Écran

Le guide affiche :
- ✅ Palette de 8 couleurs avec usage
- ✅ 5 types de boutons
- ✅ 3 cards statistiques
- ✅ Formulaire élève complet
- ✅ Table de données interactive
- ✅ Sidebar avec navigation
- ✅ Barre d'actions complète
- ✅ Schéma de base de données
- ✅ Templates CSV

---

## 🔧 Personnalisation

Le guide est un composant React standard. Vous pouvez le modifier dans :
```
src/pages/DesignGuide.tsx
```

### Ajouter une Section

```typescript
// Dans le state
const [activeTab, setActiveTab] = useState('colors');

// Ajouter un onglet
<button onClick={() => setActiveTab('nouvelle-section')}>
  🆕 Nouvelle Section
</button>

// Ajouter le contenu
{activeTab === 'nouvelle-section' && (
  <div>
    {/* Votre contenu */}
  </div>
)}
```

---

## 📱 Responsive

Le guide est entièrement responsive :
- Mobile : 1 colonne
- Tablet : 2 colonnes
- Desktop : 3-4 colonnes

---

## 🎯 Prochaines Améliorations

- [ ] Mode sombre
- [ ] Export PDF du guide
- [ ] Copie de code en un clic
- [ ] Recherche dans le guide
- [ ] Favoris/bookmarks
- [ ] Historique de navigation

---

## 🐛 Problèmes Connus

Aucun problème connu pour le moment.

Si vous rencontrez un problème :
1. Vérifier que l'application est lancée
2. Vérifier l'URL : `/design-guide`
3. Rafraîchir la page (F5)

---

## 📚 Ressources

- **Tailwind CSS** : https://tailwindcss.com/
- **Lucide Icons** : https://lucide.dev/
- **React** : https://react.dev/

---

**Profitez du guide design interactif ! 🎨✨**
