# Système d'Authentification - Oisillons Bleu

## Vue d'ensemble

Le système d'authentification a été intégré pour sécuriser l'accès à l'application. Il permet de créer plusieurs utilisateurs avec différents rôles et niveaux d'accès.

## Fonctionnalités

### 1. **Première Configuration**
- Au premier lancement, l'application est accessible sans authentification
- Allez dans **Paramètres > Utilisateurs** pour créer votre premier compte
- Une fois le premier utilisateur créé, l'authentification devient obligatoire

### 2. **Page de Connexion**
- Apparaît automatiquement si l'authentification est configurée
- Demande l'email et le mot de passe
- Affiche un splash screen après connexion réussie

### 3. **Gestion des Utilisateurs**
Dans **Paramètres > Utilisateurs**, vous pouvez :
- ✅ Créer de nouveaux utilisateurs
- ✅ Modifier les informations des utilisateurs existants
- ✅ Changer les mots de passe
- ✅ Activer/Désactiver des comptes
- ✅ Supprimer des utilisateurs
- ✅ Attribuer des rôles

### 4. **Rôles Disponibles**

#### 🟣 Super Admin
- Accès complet à toutes les fonctionnalités
- Peut gérer tous les paramètres

#### 🔵 Directeur
- Accès complet similaire au Super Admin
- Gestion complète de l'école

#### 🟢 Secrétaire
- Gestion des élèves (ajout, modification)
- Gestion des paiements élèves
- Consultation des rapports
- Pas d'accès aux paramètres système

#### 🟡 Comptable
- Consultation des élèves
- Gestion complète des paiements (élèves et staff)
- Accès aux rapports financiers
- Pas de modification des élèves

#### ⚪ Enseignant
- Consultation uniquement des élèves
- Accès limité en lecture seule

## Flux d'Utilisation

### Premier Démarrage
```
1. Lancer l'application
2. Aller dans Paramètres > Utilisateurs
3. Cliquer sur "Ajouter un utilisateur"
4. Remplir les informations :
   - Prénom et Nom
   - Email (servira d'identifiant)
   - Mot de passe (minimum 6 caractères)
   - Rôle
5. Cliquer sur "Créer"
6. L'authentification est maintenant activée
7. Redémarrer l'application pour voir la page de connexion
```

### Connexion Quotidienne
```
1. Lancer l'application
2. Page de connexion s'affiche automatiquement
3. Entrer email et mot de passe
4. Cliquer sur "Se connecter"
5. Splash screen s'affiche (2 secondes)
6. Accès au dashboard
```

### Déconnexion
```
1. Cliquer sur le bouton "Déconnexion" en bas de la sidebar
2. Confirmer la déconnexion
3. Retour à la page de connexion
```

## Sécurité

### Stockage des Mots de Passe
- Les mots de passe sont hashés avant stockage
- Utilisation d'un salt pour renforcer la sécurité
- Stockage dans localStorage (pour une application Electron locale)

### Bonnes Pratiques
- ✅ Utilisez des mots de passe d'au moins 8 caractères
- ✅ Combinez lettres, chiffres et caractères spéciaux
- ✅ Ne partagez jamais vos identifiants
- ✅ Changez régulièrement votre mot de passe
- ✅ Désactivez les comptes inutilisés

## Gestion des Utilisateurs

### Créer un Utilisateur
1. Paramètres > Utilisateurs
2. "Ajouter un utilisateur"
3. Remplir le formulaire
4. Choisir le rôle approprié
5. Créer

### Modifier un Utilisateur
1. Paramètres > Utilisateurs
2. Cliquer sur "Modifier" à côté de l'utilisateur
3. Modifier les informations
4. Pour changer le mot de passe, entrer un nouveau mot de passe
5. Enregistrer

### Supprimer un Utilisateur
1. Paramètres > Utilisateurs
2. Cliquer sur "Supprimer" à côté de l'utilisateur
3. Confirmer la suppression
4. ⚠️ Vous ne pouvez pas supprimer votre propre compte

### Réinitialiser un Mot de Passe
1. Paramètres > Utilisateurs
2. Modifier l'utilisateur concerné
3. Entrer un nouveau mot de passe
4. Enregistrer

## Désactiver l'Authentification

Si vous souhaitez désactiver l'authentification :
1. Paramètres > Utilisateurs
2. Supprimer tous les utilisateurs
3. L'authentification sera automatiquement désactivée
4. L'application redeviendra accessible sans connexion

## Dépannage

### J'ai oublié mon mot de passe
- Si vous êtes le seul utilisateur, vous devrez réinitialiser les données
- Ouvrir les DevTools (F12) > Application > Local Storage
- Supprimer la clé `oisillons_users`
- Recharger l'application

### La page de connexion ne s'affiche pas
- Vérifier que vous avez bien créé au moins un utilisateur
- Vérifier dans Local Storage : `oisillons_auth_configured` doit être `true`

### Je ne peux pas me connecter
- Vérifier que votre compte est actif
- Vérifier l'email et le mot de passe
- Les mots de passe sont sensibles à la casse

## Informations Techniques

### Services
- `authService` : Gestion de l'authentification
  - `login()` : Connexion
  - `logout()` : Déconnexion
  - `createUser()` : Créer un utilisateur
  - `updateUser()` : Modifier un utilisateur
  - `deleteUser()` : Supprimer un utilisateur
  - `getCurrentUser()` : Obtenir l'utilisateur connecté
  - `isAuthenticated()` : Vérifier si connecté
  - `isAuthConfigured()` : Vérifier si l'auth est activée

### Composants
- `Login` : Page de connexion
- `SplashScreen` : Écran de chargement après connexion
- `FirstTimeSetup` : Guide de première configuration

### Stockage
- `oisillons_users` : Liste des utilisateurs
- `oisillons_current_user` : Utilisateur connecté
- `oisillons_auth_configured` : État de l'authentification

## Support

Pour toute question ou problème, contactez l'administrateur système.
