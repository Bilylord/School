import { create } from 'zustand';
import { Student, Teacher, Employee, Payment, Stats } from '@/types';

interface AppState {
  // Students
  students: Student[];
  setStudents: (students: Student[]) => void;
  addStudent: (student: Student) => void;
  updateStudent: (id: number, student: Student) => void;
  removeStudent: (id: number) => void;

  // Teachers
  teachers: Teacher[];
  setTeachers: (teachers: Teacher[]) => void;
  addTeacher: (teacher: Teacher) => void;
  updateTeacher: (id: number, teacher: Teacher) => void;
  removeTeacher: (id: number) => void;

  // Employees
  employees: Employee[];
  setEmployees: (employees: Employee[]) => void;
  addEmployee: (employee: Employee) => void;
  updateEmployee: (id: number, employee: Employee) => void;
  removeEmployee: (id: number) => void;

  // Payments
  payments: Payment[];
  setPayments: (payments: Payment[]) => void;
  addPayment: (payment: Payment) => void;

  // Stats
  stats: Stats | null;
  setStats: (stats: Stats) => void;

  // UI State
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
}

export const useStore = create<AppState>((set) => ({
  // Students
  students: [],
  setStudents: (students) => set({ students }),
  addStudent: (student) => set((state) => ({ students: [student, ...state.students] })),
  updateStudent: (id, student) =>
    set((state) => ({
      students: state.students.map((s) => (s.id === id ? student : s)),
    })),
  removeStudent: (id) =>
    set((state) => ({
      students: state.students.filter((s) => s.id !== id),
    })),

  // Teachers
  teachers: [],
  setTeachers: (teachers) => set({ teachers }),
  addTeacher: (teacher) => set((state) => ({ teachers: [teacher, ...state.teachers] })),
  updateTeacher: (id, teacher) =>
    set((state) => ({
      teachers: state.teachers.map((t) => (t.id === id ? teacher : t)),
    })),
  removeTeacher: (id) =>
    set((state) => ({
      teachers: state.teachers.filter((t) => t.id !== id),
    })),

  // Employees
  employees: [],
  setEmployees: (employees) => set({ employees }),
  addEmployee: (employee) => set((state) => ({ employees: [employee, ...state.employees] })),
  updateEmployee: (id, employee) =>
    set((state) => ({
      employees: state.employees.map((e) => (e.id === id ? employee : e)),
    })),
  removeEmployee: (id) =>
    set((state) => ({
      employees: state.employees.filter((e) => e.id !== id),
    })),

  // Payments
  payments: [],
  setPayments: (payments) => set({ payments }),
  addPayment: (payment) => set((state) => ({ payments: [payment, ...state.payments] })),

  // Stats
  stats: null,
  setStats: (stats) => set({ stats }),

  // UI State
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
}));
