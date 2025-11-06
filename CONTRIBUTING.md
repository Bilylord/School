# 🤝 Guide de Contribution - Oisillons Bleu

Merci de votre intérêt pour contribuer au projet Oisillons Bleu ! Ce guide vous aidera à démarrer.

## 📋 Table des Matières

- [Code de Conduite](#code-de-conduite)
- [Comment Contribuer](#comment-contribuer)
- [Standards de Code](#standards-de-code)
- [Structure du Projet](#structure-du-projet)
- [Processus de Développement](#processus-de-développement)
- [Tests](#tests)
- [Documentation](#documentation)

---

## 📜 Code de Conduite

### Notre Engagement

Nous nous engageons à faire de la participation à ce projet une expérience exempte de harcèlement pour tout le monde.

### Nos Standards

**Comportements encouragés :**
- Utiliser un langage accueillant et inclusif
- Respecter les points de vue et expériences différents
- Accepter gracieusement les critiques constructives
- Se concentrer sur ce qui est meilleur pour la communauté

**Comportements inacceptables :**
- Langage ou images à connotation sexuelle
- Commentaires insultants ou désobligeants
- Harcèlement public ou privé
- Publication d'informations privées sans permission

---

## 🚀 Comment Contribuer

### Signaler un Bug

1. Vérifier que le bug n'a pas déjà été signalé
2. Créer un rapport de bug détaillé avec :
   - Description claire du problème
   - Étapes pour reproduire
   - Comportement attendu vs actuel
   - Captures d'écran si applicable
   - Environnement (OS, version Node, etc.)

### Proposer une Fonctionnalité

1. Vérifier que la fonctionnalité n'est pas déjà planifiée (voir ROADMAP.md)
2. Créer une proposition avec :
   - Description de la fonctionnalité
   - Cas d'usage
   - Bénéfices attendus
   - Exemples d'implémentation si possible

### Soumettre une Pull Request

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

---

## 💻 Standards de Code

### TypeScript

```typescript
// ✅ BON
interface Student {
  id: number;
  firstName: string;
  lastName: string;
}

function getFullName(student: Student): string {
  return `${student.firstName} ${student.lastName}`;
}

// ❌ MAUVAIS
function getName(s: any) {
  return s.firstName + ' ' + s.lastName;
}
```

### React Components

```typescript
// ✅ BON - Composant fonctionnel avec types
interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

export const Button: React.FC<ButtonProps> = ({ 
  onClick, 
  children, 
  variant = 'primary' 
}) => {
  return (
    <button onClick={onClick} className={`btn-${variant}`}>
      {children}
    </button>
  );
};

// ❌ MAUVAIS - Sans types
export const Button = ({ onClick, children }) => {
  return <button onClick={onClick}>{children}</button>;
};
```

### Naming Conventions

**Fichiers :**
- Composants React : `PascalCase.tsx` (ex: `StudentForm.tsx`)
- Utilitaires : `camelCase.ts` (ex: `formatters.ts`)
- Types : `index.ts` dans le dossier `types/`

**Variables :**
- Variables : `camelCase` (ex: `studentName`)
- Constantes : `UPPER_SNAKE_CASE` (ex: `MAX_STUDENTS`)
- Composants : `PascalCase` (ex: `StudentCard`)
- Fonctions : `camelCase` (ex: `getStudentById`)

**CSS/Tailwind :**
- Utiliser les classes Tailwind existantes
- Préférer `cn()` pour fusionner les classes
- Éviter les styles inline sauf nécessaire

### Commentaires

```typescript
// ✅ BON - Commentaire utile
/**
 * Calcule l'âge d'un élève à partir de sa date de naissance
 * @param dateOfBirth - Date de naissance au format ISO
 * @returns L'âge en années
 */
export function calculateAge(dateOfBirth: string): number {
  // Implementation
}

// ❌ MAUVAIS - Commentaire inutile
// Cette fonction calcule l'âge
function calculateAge(dateOfBirth: string): number {
  // Implementation
}
```

---

## 🏗️ Structure du Projet

### Organisation des Dossiers

```
src/
├── components/
│   ├── common/          # Composants réutilisables
│   ├── layout/          # Layout (Sidebar, Header)
│   └── [module]/        # Composants spécifiques à un module
├── pages/               # Pages de l'application
├── services/            # Services (DB, API, etc.)
├── store/               # State management
├── types/               # Types TypeScript
├── utils/               # Fonctions utilitaires
└── assets/              # Images, fonts, etc.
```

### Où Ajouter du Code

**Nouveau composant réutilisable :**
- `src/components/common/ComponentName.tsx`

**Nouveau composant spécifique :**
- `src/components/[module]/ComponentName.tsx`

**Nouvelle page :**
- `src/pages/PageName.tsx`
- Ajouter la route dans `App.tsx`
- Ajouter l'item dans `Sidebar.tsx`

**Nouveau service :**
- `src/services/serviceName.service.ts`

**Nouveaux types :**
- `src/types/index.ts` (ou créer un fichier séparé)

**Nouvelles fonctions utilitaires :**
- `src/utils/utilityName.ts`

---

## 🔄 Processus de Développement

### 1. Setup Initial

```bash
# Cloner le repo
git clone https://github.com/votre-org/oisillons-bleu.git
cd oisillons-bleu

# Installer les dépendances
npm install

# Lancer en dev
npm run dev
```

### 2. Créer une Branche

```bash
# Feature
git checkout -b feature/nom-de-la-feature

# Bug fix
git checkout -b fix/nom-du-bug

# Documentation
git checkout -b docs/nom-de-la-doc
```

### 3. Développer

- Écrire du code propre et commenté
- Suivre les standards de code
- Tester localement
- Commit régulièrement avec des messages clairs

### 4. Commit Messages

Format : `type(scope): description`

**Types :**
- `feat`: Nouvelle fonctionnalité
- `fix`: Correction de bug
- `docs`: Documentation
- `style`: Formatage, point-virgules, etc.
- `refactor`: Refactoring de code
- `test`: Ajout de tests
- `chore`: Maintenance

**Exemples :**
```bash
git commit -m "feat(students): add search functionality"
git commit -m "fix(database): correct NISU validation"
git commit -m "docs(readme): update installation steps"
```

### 5. Push et Pull Request

```bash
# Push vers votre branche
git push origin feature/nom-de-la-feature

# Créer une Pull Request sur GitHub
# Décrire les changements
# Lier les issues si applicable
```

---

## 🧪 Tests

### Tests Manuels

Avant de soumettre une PR, vérifier :

- [ ] L'application démarre sans erreur
- [ ] Toutes les pages sont accessibles
- [ ] Les formulaires fonctionnent
- [ ] La validation fonctionne
- [ ] Les données sont sauvegardées
- [ ] Pas d'erreurs dans la console
- [ ] L'UI est responsive

### Tests Automatisés (À venir)

```bash
# Lancer les tests
npm test

# Tests avec couverture
npm run test:coverage
```

---

## 📚 Documentation

### Documenter le Code

**Fonctions :**
```typescript
/**
 * Description de la fonction
 * @param paramName - Description du paramètre
 * @returns Description du retour
 * @throws Description des erreurs possibles
 */
```

**Composants :**
```typescript
/**
 * Composant pour afficher un élève
 * 
 * @example
 * ```tsx
 * <StudentCard student={student} onClick={handleClick} />
 * ```
 */
```

### Mettre à Jour la Documentation

Lors de l'ajout de fonctionnalités :

1. Mettre à jour `README.md` si nécessaire
2. Mettre à jour `ROADMAP.md` si applicable
3. Ajouter une entrée dans `CHANGELOG.md`
4. Créer/mettre à jour la documentation utilisateur

---

## 🎨 Design Guidelines

### Couleurs

Utiliser les couleurs définies dans `tailwind.config.js` :

```tsx
// ✅ BON
<Button variant="primary">Ajouter</Button>
<div className="bg-primary text-white">...</div>

// ❌ MAUVAIS
<div style={{ backgroundColor: '#1DA1F2' }}>...</div>
```

### Composants

Utiliser les composants existants :

```tsx
// ✅ BON
import { Button } from '@/components/common/Button';
<Button onClick={handleClick}>Cliquer</Button>

// ❌ MAUVAIS
<button onClick={handleClick} className="...">Cliquer</button>
```

### Responsive Design

Toujours penser mobile-first :

```tsx
// ✅ BON
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
  {/* Content */}
</div>

// ❌ MAUVAIS
<div className="grid grid-cols-3">
  {/* Content */}
</div>
```

---

## 🐛 Debugging

### Outils

- **React DevTools** : Inspecter les composants
- **Electron DevTools** : Console, Network, etc.
- **VSCode Debugger** : Points d'arrêt

### Logs

```typescript
// ✅ BON - Logs informatifs
console.log('Loading students:', students.length);
console.error('Failed to save student:', error);

// ❌ MAUVAIS - Logs inutiles
console.log('test');
console.log(data);
```

---

## ✅ Checklist Avant PR

- [ ] Le code compile sans erreur
- [ ] Pas d'erreurs ESLint
- [ ] Le code suit les standards
- [ ] Les fonctions sont documentées
- [ ] Les tests passent (quand disponibles)
- [ ] L'UI est responsive
- [ ] Pas de console.log inutiles
- [ ] Les fichiers sont bien nommés
- [ ] Le commit message est clair
- [ ] La PR a une description

---

## 🙏 Remerciements

Merci à tous les contributeurs qui aident à améliorer Oisillons Bleu !

---

## 📞 Contact

Pour toute question :
- Créer une issue sur GitHub
- Contacter l'équipe de développement

---

**Bonne contribution ! 🚀**
