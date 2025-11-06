import { Student, Teacher, Employee } from '@/types';
import { db } from './database.service';
import { cache } from '@/utils/cache';

/**
 * Service de base de données avec cache intégré
 * Améliore les performances en réduisant les requêtes répétées
 */
class CachedDatabaseService {
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  // ============ STUDENTS ============

  async getAllStudents(useCache = true): Promise<Student[]> {
    const cacheKey = 'students:all';

    if (useCache) {
      const cached = cache.get<Student[]>(cacheKey);
      if (cached) return cached;
    }

    const students = await db.getAllStudents();
    cache.set(cacheKey, students, this.CACHE_TTL);
    return students;
  }

  async getStudentById(id: number, useCache = true): Promise<Student | null> {
    const cacheKey = `students:${id}`;

    if (useCache) {
      const cached = cache.get<Student | null>(cacheKey);
      if (cached !== null) return cached;
    }

    const student = await db.getStudentById(id);
    if (student) {
      cache.set(cacheKey, student, this.CACHE_TTL);
    }
    return student;
  }

  async createStudent(student: Omit<Student, 'id' | 'created_at' | 'updated_at'>): Promise<Student> {
    const created = await db.createStudent(student);
    
    // Invalider le cache de la liste
    cache.delete('students:all');
    
    // Mettre en cache le nouvel élève
    if (created.id) {
      cache.set(`students:${created.id}`, created, this.CACHE_TTL);
    }
    
    return created;
  }

  async updateStudent(id: number, student: Partial<Student>): Promise<Student | null> {
    const updated = await db.updateStudent(id, student);
    
    // Invalider les caches
    cache.delete('students:all');
    cache.delete(`students:${id}`);
    
    // Mettre en cache la version mise à jour
    if (updated) {
      cache.set(`students:${id}`, updated, this.CACHE_TTL);
    }
    
    return updated;
  }

  async deleteStudent(id: number): Promise<{ success: boolean }> {
    const result = await db.deleteStudent(id);
    
    // Invalider les caches
    cache.delete('students:all');
    cache.delete(`students:${id}`);
    
    return result;
  }

  async searchStudents(query: string): Promise<Student[]> {
    // Pour la recherche, on utilise toujours les données fraîches
    // car le cache pourrait ne pas inclure tous les résultats
    return db.searchStudents(query);
  }

  // ============ TEACHERS ============

  async getAllTeachers(useCache = true): Promise<Teacher[]> {
    const cacheKey = 'teachers:all';

    if (useCache) {
      const cached = cache.get<Teacher[]>(cacheKey);
      if (cached) return cached;
    }

    const teachers = await db.getAllTeachers();
    cache.set(cacheKey, teachers, this.CACHE_TTL);
    return teachers;
  }

  async getTeacherById(id: number, useCache = true): Promise<Teacher | null> {
    const cacheKey = `teachers:${id}`;

    if (useCache) {
      const cached = cache.get<Teacher | null>(cacheKey);
      if (cached !== null) return cached;
    }

    const teacher = await db.getTeacherById(id);
    if (teacher) {
      cache.set(cacheKey, teacher, this.CACHE_TTL);
    }
    return teacher;
  }

  async createTeacher(teacher: Omit<Teacher, 'id' | 'created_at' | 'updated_at'>): Promise<Teacher> {
    const created = await db.createTeacher(teacher);
    
    cache.delete('teachers:all');
    
    if (created.id) {
      cache.set(`teachers:${created.id}`, created, this.CACHE_TTL);
    }
    
    return created;
  }

  async updateTeacher(id: number, teacher: Partial<Teacher>): Promise<Teacher | null> {
    const updated = await db.updateTeacher(id, teacher);
    
    cache.delete('teachers:all');
    cache.delete(`teachers:${id}`);
    
    if (updated) {
      cache.set(`teachers:${id}`, updated, this.CACHE_TTL);
    }
    
    return updated;
  }

  async deleteTeacher(id: number): Promise<{ success: boolean }> {
    const result = await db.deleteTeacher(id);
    
    cache.delete('teachers:all');
    cache.delete(`teachers:${id}`);
    
    return result;
  }

  // ============ EMPLOYEES ============

  async getAllEmployees(useCache = true): Promise<Employee[]> {
    const cacheKey = 'employees:all';

    if (useCache) {
      const cached = cache.get<Employee[]>(cacheKey);
      if (cached) return cached;
    }

    const employees = await db.getAllEmployees();
    cache.set(cacheKey, employees, this.CACHE_TTL);
    return employees;
  }

  async getEmployeeById(id: number, useCache = true): Promise<Employee | null> {
    const cacheKey = `employees:${id}`;

    if (useCache) {
      const cached = cache.get<Employee | null>(cacheKey);
      if (cached !== null) return cached;
    }

    const employee = await db.getEmployeeById(id);
    if (employee) {
      cache.set(cacheKey, employee, this.CACHE_TTL);
    }
    return employee;
  }

  async createEmployee(employee: Omit<Employee, 'id' | 'created_at' | 'updated_at'>): Promise<Employee> {
    const created = await db.createEmployee(employee);
    
    cache.delete('employees:all');
    
    if (created.id) {
      cache.set(`employees:${created.id}`, created, this.CACHE_TTL);
    }
    
    return created;
  }

  async updateEmployee(id: number, employee: Partial<Employee>): Promise<Employee | null> {
    const updated = await db.updateEmployee(id, employee);
    
    cache.delete('employees:all');
    cache.delete(`employees:${id}`);
    
    if (updated) {
      cache.set(`employees:${id}`, updated, this.CACHE_TTL);
    }
    
    return updated;
  }

  async deleteEmployee(id: number): Promise<{ success: boolean }> {
    const result = await db.deleteEmployee(id);
    
    cache.delete('employees:all');
    cache.delete(`employees:${id}`);
    
    return result;
  }

  // ============ CACHE MANAGEMENT ============

  /**
   * Invalide tout le cache
   */
  clearCache(): void {
    cache.clear();
  }

  /**
   * Invalide le cache pour un type spécifique
   */
  clearCacheFor(type: 'students' | 'teachers' | 'employees'): void {
    cache.deletePattern(`^${type}:`);
  }

  /**
   * Précharge les données dans le cache
   */
  async preloadCache(): Promise<void> {
    await Promise.all([
      this.getAllStudents(false),
      this.getAllTeachers(false),
      this.getAllEmployees(false),
    ]);
  }

  /**
   * Obtient les statistiques du cache
   */
  getCacheStats() {
    return cache.getStats();
  }
}

export const cachedDb = new CachedDatabaseService();
