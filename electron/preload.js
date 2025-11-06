const { contextBridge, ipcRenderer } = require('electron');

// Exposer l'API de la base de données au renderer de manière sécurisée
contextBridge.exposeInMainWorld('electronAPI', {
  // Students
  students: {
    getAll: () => ipcRenderer.invoke('db:students:getAll'),
    getById: (id) => ipcRenderer.invoke('db:students:getById', id),
    create: (student) => ipcRenderer.invoke('db:students:create', student),
    update: (id, student) => ipcRenderer.invoke('db:students:update', id, student),
    delete: (id) => ipcRenderer.invoke('db:students:delete', id),
    search: (query) => ipcRenderer.invoke('db:students:search', query),
  },
  
  // Teachers
  teachers: {
    getAll: () => ipcRenderer.invoke('db:teachers:getAll'),
    getById: (id) => ipcRenderer.invoke('db:teachers:getById', id),
    create: (teacher) => ipcRenderer.invoke('db:teachers:create', teacher),
    update: (id, teacher) => ipcRenderer.invoke('db:teachers:update', id, teacher),
    delete: (id) => ipcRenderer.invoke('db:teachers:delete', id),
  },
  
  // Employees
  employees: {
    getAll: () => ipcRenderer.invoke('db:employees:getAll'),
    getById: (id) => ipcRenderer.invoke('db:employees:getById', id),
    create: (employee) => ipcRenderer.invoke('db:employees:create', employee),
    update: (id, employee) => ipcRenderer.invoke('db:employees:update', id, employee),
    delete: (id) => ipcRenderer.invoke('db:employees:delete', id),
  },
  
  // Payments
  payments: {
    getAll: () => ipcRenderer.invoke('db:payments:getAll'),
    getByPerson: (personType, personId) => ipcRenderer.invoke('db:payments:getByPerson', personType, personId),
    create: (payment) => ipcRenderer.invoke('db:payments:create', payment),
  },
  
  // Statistics
  stats: {
    getCounts: () => ipcRenderer.invoke('db:stats:getCounts'),
    getStudentsByClass: () => ipcRenderer.invoke('db:stats:getStudentsByClass'),
  },
});
