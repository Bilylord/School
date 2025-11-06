import { Student, Teacher, Employee, MonthlyPayment, PaymentStatus, PaymentStats, Stats, ClassDistribution } from '@/types';
import { localStorageService } from './localStorage.service';

/**
 * Service pour interagir avec la base de données
 * Utilise Electron API si disponible, sinon localStorage (mode navigateur)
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

  async getStudentById(id: number): Promise<Student | null> {
    if (this.isElectron()) {
      return window.electronAPI.students.getById(id);
    }
    return Promise.resolve(localStorageService.getStudentById(id));
  }

  async createStudent(student: Omit<Student, 'id' | 'created_at' | 'updated_at'>): Promise<Student> {
    if (this.isElectron()) {
      return window.electronAPI.students.create(student);
    }
    return Promise.resolve(localStorageService.createStudent(student));
  }

  async updateStudent(id: number, student: Partial<Student>): Promise<Student | null> {
    if (this.isElectron()) {
      return window.electronAPI.students.update(id, student);
    }
    return Promise.resolve(localStorageService.updateStudent(id, student));
  }

  async deleteStudent(id: number): Promise<{ success: boolean }> {
    if (this.isElectron()) {
      return window.electronAPI.students.delete(id);
    }
    const success = localStorageService.deleteStudent(id);
    return Promise.resolve({ success });
  }

  async searchStudents(query: string): Promise<Student[]> {
    if (this.isElectron()) {
      return window.electronAPI.students.search(query);
    }
    return Promise.resolve(localStorageService.searchStudents(query));
  }

  // Teachers
  async getAllTeachers(): Promise<Teacher[]> {
    if (this.isElectron()) {
      return window.electronAPI.teachers.getAll();
    }
    return Promise.resolve(localStorageService.getAllTeachers());
  }

  async getTeacherById(id: number): Promise<Teacher | null> {
    if (this.isElectron()) {
      return window.electronAPI.teachers.getById(id);
    }
    return Promise.resolve(localStorageService.getTeacherById(id));
  }

  async createTeacher(teacher: Omit<Teacher, 'id' | 'created_at' | 'updated_at'>): Promise<Teacher> {
    if (this.isElectron()) {
      return window.electronAPI.teachers.create(teacher);
    }
    return Promise.resolve(localStorageService.createTeacher(teacher));
  }

  async updateTeacher(id: number, teacher: Partial<Teacher>): Promise<Teacher | null> {
    if (this.isElectron()) {
      return window.electronAPI.teachers.update(id, teacher);
    }
    return Promise.resolve(localStorageService.updateTeacher(id, teacher));
  }

  async deleteTeacher(id: number): Promise<{ success: boolean }> {
    if (this.isElectron()) {
      return window.electronAPI.teachers.delete(id);
    }
    const success = localStorageService.deleteTeacher(id);
    return Promise.resolve({ success });
  }

  // Employees
  async getAllEmployees(): Promise<Employee[]> {
    if (this.isElectron()) {
      return window.electronAPI.employees.getAll();
    }
    return Promise.resolve(localStorageService.getAllEmployees());
  }

  async getEmployeeById(id: number): Promise<Employee | null> {
    if (this.isElectron()) {
      return window.electronAPI.employees.getById(id);
    }
    return Promise.resolve(localStorageService.getEmployeeById(id));
  }

  async createEmployee(employee: Omit<Employee, 'id' | 'created_at' | 'updated_at'>): Promise<Employee> {
    if (this.isElectron()) {
      return window.electronAPI.employees.create(employee);
    }
    return Promise.resolve(localStorageService.createEmployee(employee));
  }

  async updateEmployee(id: number, employee: Partial<Employee>): Promise<Employee | null> {
    if (this.isElectron()) {
      return window.electronAPI.employees.update(id, employee);
    }
    return Promise.resolve(localStorageService.updateEmployee(id, employee));
  }

  async deleteEmployee(id: number): Promise<{ success: boolean }> {
    if (this.isElectron()) {
      return window.electronAPI.employees.delete(id);
    }
    const success = localStorageService.deleteEmployee(id);
    return Promise.resolve({ success });
  }

  // Monthly Payments
  async getMonthlyPayments(year: number, month: number, personType: 'teacher' | 'employee'): Promise<PaymentStatus[]> {
    if (this.isElectron()) {
      return window.electronAPI.payments.getMonthlyPayments(year, month, personType);
    }
    return Promise.resolve(localStorageService.getMonthlyPayments(year, month, personType));
  }

  async markAsPaid(payment: Omit<MonthlyPayment, 'id' | 'created_at' | 'updated_at'>): Promise<MonthlyPayment> {
    if (this.isElectron()) {
      return window.electronAPI.payments.markAsPaid(payment);
    }
    return Promise.resolve(localStorageService.markAsPaid(payment));
  }

  async getPaymentHistory(personType: 'teacher' | 'employee', personId: number): Promise<MonthlyPayment[]> {
    if (this.isElectron()) {
      return window.electronAPI.payments.getPaymentHistory(personType, personId);
    }
    return Promise.resolve(localStorageService.getPaymentHistory(personType, personId));
  }

  async getMonthlyStats(year: number, month: number): Promise<PaymentStats> {
    if (this.isElectron()) {
      return window.electronAPI.payments.getMonthlyStats(year, month);
    }
    return Promise.resolve(localStorageService.getMonthlyStats(year, month));
  }

  async updatePayment(id: number, payment: Partial<MonthlyPayment>): Promise<MonthlyPayment | null> {
    if (this.isElectron()) {
      return window.electronAPI.payments.updatePayment(id, payment);
    }
    return Promise.resolve(localStorageService.updatePayment(id, payment));
  }

  // Statistics
  async getStats(): Promise<Stats> {
    if (this.isElectron()) {
      return window.electronAPI.stats.getCounts();
    }
    return Promise.resolve(localStorageService.getStats());
  }

  async getStudentsByClass(): Promise<ClassDistribution[]> {
    if (this.isElectron()) {
      return window.electronAPI.stats.getStudentsByClass();
    }
    return Promise.resolve(localStorageService.getClassDistribution());
  }
}

export const db = new DatabaseService();
