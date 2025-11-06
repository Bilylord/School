# Module Notifications & Alertes

## ✅ Implémentation Complète

Le module **Notifications & Alertes** est maintenant entièrement fonctionnel dans les paramètres. Il permet de configurer tous les types de notifications et alertes du système.

## 🎯 Fonctionnalités

### 1. ⚙️ Paramètres Généraux
- **Activer/désactiver les notifications** : Interrupteur principal
- **Son des notifications** : Jouer un son lors des alertes
- **Notifications bureau** : Afficher sur le bureau Windows

### 2. 💰 Notifications de Paiement
- **Rappels de paiement** : Notifier avant l'échéance
  - Configurable : nombre de jours avant (1-30 jours)
  - Par défaut : 7 jours
- **Alertes de retard** : Notifier les paiements en retard

### 3. 📚 Notifications Académiques
- **Alertes d'absence** : Notifier les absences répétées
  - Seuil configurable (1-20 absences)
  - Par défaut : 3 absences
- **Notifications de notes** : Notifier l'ajout de nouvelles notes

### 4. 🎂 Notifications d'Anniversaire
- **Rappels d'anniversaire** : Notifier les anniversaires à venir
  - Configurable : nombre de jours avant (0-7 jours)
  - Par défaut : 1 jour avant

### 5. ⚡ Notifications Système
- **Alertes de capacité** : Notifier quand une classe approche sa capacité max
  - Seuil configurable (50-100%)
  - Par défaut : 90%
- **Nouvelles inscriptions** : Notifier les nouvelles inscriptions d'élèves

### 6. 📢 Canaux de Notification
- **📧 Email** : Envoyer par email
- **📱 SMS** : Envoyer par SMS
- **💬 WhatsApp** : Envoyer via WhatsApp

### 7. 👥 Destinataires
- **👨‍💼 Administrateurs** : Notifier les admins
- **👨‍🏫 Enseignants** : Notifier les enseignants
- **👨‍👩‍👧 Parents** : Notifier les parents d'élèves

## 📋 Configuration Par Défaut

```javascript
{
  // Paramètres généraux
  enable_notifications: true,
  enable_sound: true,
  enable_desktop: true,
  
  // Paiements
  payment_reminders: true,
  payment_reminder_days: 7,
  payment_overdue_alerts: true,
  
  // Académique
  absence_alerts: true,
  absence_threshold: 3,
  grade_notifications: false,
  
  // Anniversaires
  birthday_notifications: true,
  birthday_reminder_days: 1,
  
  // Système
  low_capacity_alerts: true,
  capacity_threshold: 90,
  new_registration_alerts: true,
  
  // Canaux
  email_notifications: false,
  sms_notifications: false,
  whatsapp_notifications: false,
  
  // Destinataires
  notify_admin: true,
  notify_teachers: false,
  notify_parents: true
}
```

## 🎨 Interface Utilisateur

### Couleurs par Catégorie
- **Général** : Gris (`bg-gray-50`)
- **Paiement** : Jaune/Rouge (`bg-yellow-50`, `bg-red-50`)
- **Académique** : Orange/Bleu (`bg-orange-50`, `bg-blue-50`)
- **Anniversaire** : Rose (`bg-pink-50`)
- **Système** : Violet/Vert (`bg-purple-50`, `bg-green-50`)

### Toggles Interactifs
- Toggle bleu quand activé
- Désactivé automatiquement si notifications principales désactivées
- Champs de configuration conditionnels

### Champs Numériques
- **Jours de rappel paiement** : 1-30 jours
- **Seuil d'absence** : 1-20 absences
- **Jours rappel anniversaire** : 0-7 jours
- **Seuil de capacité** : 50-100%

## 📁 Fichiers Modifiés

### 1. Types (`src/types/index.ts`)
```typescript
export interface NotificationConfig {
  enable_notifications: boolean;
  enable_sound: boolean;
  enable_desktop: boolean;
  payment_reminders: boolean;
  payment_reminder_days: number;
  payment_overdue_alerts: boolean;
  absence_alerts: boolean;
  absence_threshold: number;
  grade_notifications: boolean;
  birthday_notifications: boolean;
  birthday_reminder_days: number;
  low_capacity_alerts: boolean;
  capacity_threshold: number;
  new_registration_alerts: boolean;
  email_notifications: boolean;
  sms_notifications: boolean;
  whatsapp_notifications: boolean;
  notify_admin: boolean;
  notify_teachers: boolean;
  notify_parents: boolean;
}
```

### 2. Settings (`src/pages/Settings.tsx`)
- Section `NotificationsSection` complète
- 7 catégories de notifications
- Gestion des états avec `useState`
- Sauvegarde avec `localStorageService`

### 3. Service (`src/services/localStorage.service.ts`)
- `getNotificationConfig()` : Récupérer la configuration
- `saveNotificationConfig(config)` : Sauvegarder la configuration

## 💾 Sauvegarde

Les données sont sauvegardées dans `localStorage` :
- **Clé** : `oisillons_settings`
- **Catégorie** : `notification`
- **Format** : Chaque paramètre est une clé séparée

## 📊 Exemples d'Utilisation

### Exemple 1 : École Basique
```
✅ Notifications activées
✅ Rappels de paiement (7 jours avant)
✅ Alertes de retard
✅ Alertes d'absence (3 absences)
✅ Anniversaires (1 jour avant)
❌ Email/SMS/WhatsApp désactivés
✅ Notifier admin et parents
```

### Exemple 2 : École Avancée
```
✅ Toutes les notifications activées
✅ Rappels de paiement (14 jours avant)
✅ Alertes d'absence (5 absences)
✅ Notifications de notes
✅ Alertes de capacité (85%)
✅ Email + WhatsApp activés
✅ Notifier admin, enseignants et parents
```

### Exemple 3 : Mode Silencieux
```
❌ Notifications désactivées
(Tous les autres paramètres sont grisés)
```

## 🔄 Logique Conditionnelle

### Dépendances
- Si `enable_notifications` = false → Tous les autres toggles sont désactivés
- Si `payment_reminders` = false → Champ "jours avant" caché
- Si `absence_alerts` = false → Champ "seuil" caché
- Si `birthday_notifications` = false → Champ "jours avant" caché
- Si `low_capacity_alerts` = false → Champ "seuil" caché

## 🎯 Cas d'Usage

### Rappels de Paiement
1. Activer `payment_reminders`
2. Définir `payment_reminder_days` = 7
3. Le système notifiera 7 jours avant chaque échéance

### Alertes d'Absence
1. Activer `absence_alerts`
2. Définir `absence_threshold` = 3
3. Le système alertera après 3 absences

### Anniversaires
1. Activer `birthday_notifications`
2. Définir `birthday_reminder_days` = 1
3. Le système notifiera 1 jour avant chaque anniversaire

### Capacité des Classes
1. Activer `low_capacity_alerts`
2. Définir `capacity_threshold` = 90
3. Le système alertera quand une classe atteint 90% de sa capacité

## ✨ Avantages

### Pour l'Administration
- ✅ **Contrôle total** : Activer/désactiver chaque type de notification
- ✅ **Personnalisation** : Ajuster les seuils selon les besoins
- ✅ **Flexibilité** : Choisir les canaux et destinataires

### Pour la Gestion
- ✅ **Proactivité** : Anticiper les problèmes (absences, retards)
- ✅ **Organisation** : Ne rien oublier (anniversaires, paiements)
- ✅ **Efficacité** : Alertes automatiques

### Pour les Parents
- ✅ **Information** : Être notifié des événements importants
- ✅ **Transparence** : Suivi en temps réel
- ✅ **Réactivité** : Agir rapidement

## 🧪 Test de Vérification

1. **Aller dans Paramètres > Notifications**
2. **Désactiver les notifications principales**
   - ✅ Tous les toggles doivent être grisés
3. **Réactiver les notifications**
   - ✅ Les toggles redeviennent actifs
4. **Activer les rappels de paiement**
   - ✅ Le champ "jours avant" apparaît
5. **Changer à 14 jours**
   - ✅ La valeur est acceptée
6. **Cliquer sur "Enregistrer"**
   - ✅ Message de succès
7. **Recharger la page** (F5)
8. **Retourner dans Paramètres > Notifications**
   - ✅ La configuration est conservée

## 🚀 Évolutions Futures

### Phase 2 (À venir)
- Historique des notifications envoyées
- Templates de messages personnalisables
- Planification d'envoi (heures spécifiques)
- Groupes de destinataires personnalisés

### Phase 3 (À venir)
- Intégration email réelle (SMTP)
- Intégration SMS (Twilio, etc.)
- Intégration WhatsApp Business API
- Statistiques d'envoi et de lecture

## 📝 Notes Techniques

- Les notifications sont actuellement configurées mais pas encore envoyées
- L'implémentation de l'envoi réel nécessitera des services externes
- Les canaux (Email, SMS, WhatsApp) sont préparés pour l'intégration future

## 🎉 Résultat Final

Le module **Notifications & Alertes** est maintenant **100% fonctionnel** avec :
- ✅ 7 catégories de notifications
- ✅ 20 paramètres configurables
- ✅ Interface intuitive avec toggles
- ✅ Champs conditionnels
- ✅ Sauvegarde persistante
- ✅ Configuration par défaut intelligente

L'école peut maintenant gérer toutes ses notifications de manière centralisée ! 🔔
