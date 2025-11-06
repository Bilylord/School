import { Student, Teacher, Employee, Payment, Stats, ClassDistribution } from '@/types';
import { localStorageService } from './localStorage.service';

/**
 * Service pour interagir avec la base de données
 * Utilise Electron API si disponible, sinon localStorage
 */
class DatabaseService {
  private isElectron(): boolean {
    return typeof window !== 'undefined' && window.electronAPI !== undefined;
  }

  // Students
  async getAllStudents(): Promise<Student[]> {
    if (this.isElectron()) {
      return window.electronAPI.students.getAll();
    }
    return Promise.resolve(localStorageService.getAllStudents());
  }

  async getStudentById(id: number): Promise<Student> {
    return window.electronAPI.students.getById(id);
  }

  async createStudent(student: Omit<Student, 'id' | 'created_at' | 'updated_at'>): Promise<Student> {
    return window.electronAPI.students.create(student);
  }

  async updateStudent(id: number, student: Partial<Student>): Promise<Student> {
    return window.electronAPI.students.update(id, student);
  }

  async deleteStudent(id: number): Promise<{ success: boolean }> {
    return window.electronAPI.students.delete(id);
  }

  async searchStudents(query: string): Promise<Student[]> {
    return window.electronAPI.students.search(query);
  }

  // Teachers
  async getAllTeachers(): Promise<Teacher[]> {
    return window.electronAPI.teachers.getAll();
  }

  async getTeacherById(id: number): Promise<Teacher> {
    return window.electronAPI.teachers.getById(id);
  }

  async createTeacher(teacher: Omit<Teacher, 'id' | 'created_at' | 'updated_at'>): Promise<Teacher> {
    return window.electronAPI.teachers.create(teacher);
  }

  async updateTeacher(id: number, teacher: Partial<Teacher>): Promise<Teacher> {
    return window.electronAPI.teachers.update(id, teacher);
  }

  async deleteTeacher(id: number): Promise<{ success: boolean }> {
    return window.electronAPI.teachers.delete(id);
  }

  // Employees
  async getAllEmployees(): Promise<Employee[]> {
    return window.electronAPI.employees.getAll();
  }

  async getEmployeeById(id: number): Promise<Employee> {
    return window.electronAPI.employees.getById(id);
  }

  async createEmployee(employee: Omit<Employee, 'id' | 'created_at' | 'updated_at'>): Promise<Employee> {
    return window.electronAPI.employees.create(employee);
  }

  async updateEmployee(id: number, employee: Partial<Employee>): Promise<Employee> {
    return window.electronAPI.employees.update(id, employee);
  }

  async deleteEmployee(id: number): Promise<{ success: boolean }> {
    return window.electronAPI.employees.delete(id);
  }

  // Payments
  async getAllPayments(): Promise<Payment[]> {
    return window.electronAPI.payments.getAll();
  }

  async getPaymentsByPerson(personType: 'teacher' | 'employee', personId: number): Promise<Payment[]> {
    return window.electronAPI.payments.getByPerson(personType, personId);
  }

  async createPayment(payment: Omit<Payment, 'id' | 'created_at'>): Promise<Payment> {
    return window.electronAPI.payments.create(payment);
  }

  // Statistics
  async getStats(): Promise<Stats> {
    return window.electronAPI.stats.getCounts();
  }

  async getStudentsByClass(): Promise<ClassDistribution[]> {
    return window.electronAPI.stats.getStudentsByClass();
  }
}

export const db = new DatabaseService();
