import { User } from '@/types';

const STORAGE_KEYS = {
  USERS: 'oisillons_users',
  CURRENT_USER: 'oisillons_current_user',
  AUTH_CONFIGURED: 'oisillons_auth_configured',
  LAST_USERNAME: 'oisillons_last_username',
};

class AuthService {
  // Vérifier si l'authentification est configurée
  isAuthConfigured(): boolean {
    const configured = localStorage.getItem(STORAGE_KEYS.AUTH_CONFIGURED);
    return configured === 'true';
  }

  // Marquer l'authentification comme configurée
  setAuthConfigured(value: boolean): void {
    localStorage.setItem(STORAGE_KEYS.AUTH_CONFIGURED, value.toString());
  }

  // Obtenir tous les utilisateurs
  getAllUsers(): User[] {
    const usersJson = localStorage.getItem(STORAGE_KEYS.USERS);
    if (!usersJson) return [];
    try {
      return JSON.parse(usersJson);
    } catch {
      return [];
    }
  }

  // Obtenir un utilisateur par email
  getUserByEmail(email: string): User | null {
    const users = this.getAllUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  // Obtenir un utilisateur par username
  getUserByUsername(username: string): User | null {
    const users = this.getAllUsers();
    return users.find(u => u.username?.toLowerCase() === username.toLowerCase()) || null;
  }

  // Obtenir un utilisateur par username OU email
  getUserByUsernameOrEmail(identifier: string): User | null {
    const users = this.getAllUsers();
    const lowerIdentifier = identifier.toLowerCase();
    return users.find(u => 
      u.email.toLowerCase() === lowerIdentifier || 
      u.username?.toLowerCase() === lowerIdentifier
    ) || null;
  }

  // Créer un nouvel utilisateur
  createUser(userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): User {
    const users = this.getAllUsers();
    
    // Vérifier si l'email existe déjà
    if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      throw new Error('Un utilisateur avec cet email existe déjà');
    }

    // Vérifier si le username existe déjà (si fourni)
    if (userData.username && users.some(u => u.username?.toLowerCase() === userData.username?.toLowerCase())) {
      throw new Error('Un utilisateur avec ce nom d\'utilisateur existe déjà');
    }

    const newUser: User = {
      ...userData,
      id: Date.now(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    users.push(newUser);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

    // Si c'est le premier utilisateur, marquer l'auth comme configurée
    if (users.length === 1) {
      this.setAuthConfigured(true);
    }

    return newUser;
  }

  // Mettre à jour un utilisateur
  updateUser(id: number, updates: Partial<User>): User {
    const users = this.getAllUsers();
    const index = users.findIndex(u => u.id === id);
    
    if (index === -1) {
      throw new Error('Utilisateur non trouvé');
    }

    users[index] = {
      ...users[index],
      ...updates,
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    return users[index];
  }

  // Supprimer un utilisateur
  deleteUser(id: number): void {
    const users = this.getAllUsers();
    const filteredUsers = users.filter(u => u.id !== id);
    
    if (filteredUsers.length === users.length) {
      throw new Error('Utilisateur non trouvé');
    }

    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(filteredUsers));

    // Si plus d'utilisateurs, désactiver l'auth
    if (filteredUsers.length === 0) {
      this.setAuthConfigured(false);
      this.logout();
    }
  }

  // Hasher un mot de passe (simple pour localStorage)
  private hashPassword(password: string): string {
    // Pour une vraie application, utiliser bcrypt ou similaire
    // Ici on fait un simple encodage pour la démo
    return btoa(password + 'oisillons_salt_2024');
  }

  // Vérifier un mot de passe
  private verifyPassword(password: string, hash: string): boolean {
    return this.hashPassword(password) === hash;
  }

  // Se connecter (avec email OU username)
  login(identifier: string, password: string): { success: boolean; user?: User; error?: string } {
    const user = this.getUserByUsernameOrEmail(identifier);
    
    if (!user) {
      return { success: false, error: 'Identifiant ou mot de passe incorrect' };
    }

    if (!user.is_active) {
      return { success: false, error: 'Ce compte est désactivé' };
    }

    if (!user.password_hash || !this.verifyPassword(password, user.password_hash)) {
      return { success: false, error: 'Identifiant ou mot de passe incorrect' };
    }

    // Mettre à jour la dernière connexion
    const updatedUser = {
      ...user,
      last_login: new Date().toISOString(),
    };
    this.updateUser(user.id!, { last_login: updatedUser.last_login });

    // Sauvegarder l'utilisateur connecté (sans le mot de passe)
    const userToStore = { ...updatedUser };
    delete userToStore.password_hash;
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userToStore));

    // Mémoriser le dernier identifiant utilisé (username ou email)
    const lastIdentifier = user.username || user.email;
    localStorage.setItem(STORAGE_KEYS.LAST_USERNAME, lastIdentifier);

    return { success: true, user: userToStore };
  }

  // Se déconnecter (garde le dernier username)
  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    // On ne supprime PAS STORAGE_KEYS.LAST_USERNAME pour le garder
  }

  // Obtenir le dernier identifiant utilisé
  getLastUsername(): string {
    return localStorage.getItem(STORAGE_KEYS.LAST_USERNAME) || '';
  }

  // Effacer le dernier identifiant (si l'utilisateur veut se connecter avec un autre compte)
  clearLastUsername(): void {
    localStorage.removeItem(STORAGE_KEYS.LAST_USERNAME);
  }

  // Obtenir l'utilisateur connecté
  getCurrentUser(): User | null {
    const userJson = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (!userJson) return null;
    try {
      return JSON.parse(userJson);
    } catch {
      return null;
    }
  }

  // Vérifier si un utilisateur est connecté
  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  // Créer un utilisateur avec mot de passe
  createUserWithPassword(
    userData: Omit<User, 'id' | 'created_at' | 'updated_at' | 'password_hash'>,
    password: string
  ): User {
    const hashedPassword = this.hashPassword(password);
    return this.createUser({
      ...userData,
      password_hash: hashedPassword,
    });
  }

  // Changer le mot de passe
  changePassword(userId: number, oldPassword: string, newPassword: string): { success: boolean; error?: string } {
    const users = this.getAllUsers();
    const user = users.find(u => u.id === userId);
    
    if (!user) {
      return { success: false, error: 'Utilisateur non trouvé' };
    }

    if (user.password_hash && !this.verifyPassword(oldPassword, user.password_hash)) {
      return { success: false, error: 'Ancien mot de passe incorrect' };
    }

    const hashedPassword = this.hashPassword(newPassword);
    this.updateUser(userId, { password_hash: hashedPassword });

    return { success: true };
  }

  // Réinitialiser le mot de passe (pour admin)
  resetPassword(userId: number, newPassword: string): void {
    const hashedPassword = this.hashPassword(newPassword);
    this.updateUser(userId, { password_hash: hashedPassword });
  }

  // Obtenir les permissions par défaut selon le rôle
  getDefaultPermissions(role: User['role']) {
    switch (role) {
      case 'super_admin':
        return {
          view_students: true,
          manage_students: true,
          delete_students: true,
          manage_student_payments: true,
          manage_staff_payments: true,
          view_reports: true,
          manage_settings: true,
        };
      case 'director':
        return {
          view_students: true,
          manage_students: true,
          delete_students: true,
          manage_student_payments: true,
          manage_staff_payments: true,
          view_reports: true,
          manage_settings: true,
        };
      case 'secretary':
        return {
          view_students: true,
          manage_students: true,
          delete_students: false,
          manage_student_payments: true,
          manage_staff_payments: false,
          view_reports: true,
          manage_settings: false,
        };
      case 'accountant':
        return {
          view_students: true,
          manage_students: false,
          delete_students: false,
          manage_student_payments: true,
          manage_staff_payments: true,
          view_reports: true,
          manage_settings: false,
        };
      case 'teacher':
        return {
          view_students: true,
          manage_students: false,
          delete_students: false,
          manage_student_payments: false,
          manage_staff_payments: false,
          view_reports: false,
          manage_settings: false,
        };
      default:
        return {
          view_students: false,
          manage_students: false,
          delete_students: false,
          manage_student_payments: false,
          manage_staff_payments: false,
          view_reports: false,
          manage_settings: false,
        };
    }
  }
}

export const authService = new AuthService();
