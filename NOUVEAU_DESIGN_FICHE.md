# Nouveau Design des Pages de Détails - Format Fiche

## Concept

Les pages de détails seront redesignées en format "fiche d'identité" élégante, similaire à une carte d'identité professionnelle.

## Layout

```
┌─────────────────────────────────────────────────────┐
│  [← Retour]                    [✏️ Modifier] [🗑️]   │
└─────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────┐
│                                                     │
│     ┌──────────────┐                               │
│     │              │      JEAN DUPONT               │
│     │    PHOTO     │      Élève • MS-A              │
│     │              │      Code NISU: ARIF...        │
│     └──────────────┘                               │
│                                                     │
│  ┌─────────────────────────────────────────────┐  │
│  │ 📋 INFORMATIONS PERSONNELLES                │  │
│  ├─────────────────────────────────────────────┤  │
│  │ Date de naissance    15 janvier 2018        │  │
│  │ Âge                  6 ans                  │  │
│  │ Genre                Garçon                 │  │
│  │ Classe               MS-A                   │  │
│  │ Date d'inscription   01 septembre 2023      │  │
│  │ Statut               ● Actif                │  │
│  └─────────────────────────────────────────────┘  │
│                                                     │
│  ┌─────────────────────────────────────────────┐  │
│  │ 👨‍👩‍👧 PARENTS / TUTEURS                        │  │
│  ├─────────────────────────────────────────────┤  │
│  │ Père                 Pierre Dupont          │  │
│  │ Mère                 Marie Dupont           │  │
│  │ Téléphone            +509 3XXX XXXX         │  │
│  └─────────────────────────────────────────────┘  │
│                                                     │
│  ┌─────────────────────────────────────────────┐  │
│  │ ⚡ ACTIONS RAPIDES                          │  │
│  ├─────────────────────────────────────────────┤  │
│  │ [💰 Voir les paiements]                     │  │
│  │ [✏️ Modifier les informations]              │  │
│  └─────────────────────────────────────────────┘  │
│                                                     │
└─────────────────────────────────────────────────────┘
```

## Caractéristiques

1. **Photo en haut** : Grande photo centrée avec nom et infos principales
2. **Sections claires** : Chaque section bien délimitée avec icône
3. **Layout simple** : Une seule colonne, facile à lire
4. **Actions en bas** : Boutons d'action facilement accessibles
5. **Design épuré** : Pas de surcharge visuelle

## Couleurs

- **Fond** : Blanc
- **Bordures** : Gris clair
- **Titres** : Bleu foncé
- **Icônes** : Couleur selon le type (bleu pour élèves, orange pour profs, vert pour employés)
- **Statut actif** : Vert
- **Statut inactif** : Gris

## Responsive

- **Desktop** : Fiche centrée, max-width 800px
- **Mobile** : Fiche pleine largeur
