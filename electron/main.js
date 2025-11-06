const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const Database = require('better-sqlite3');

let mainWindow;
let db;

// Initialiser la base de données
function initDatabase() {
  const dbPath = path.join(app.getPath('userData'), 'oisillons.db');
  db = new Database(dbPath);
  
  // Activer les clés étrangères
  db.pragma('foreign_keys = ON');
  
  // Créer les tables si elles n'existent pas
  const schema = `
    -- Table des élèves
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nisu_code TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      date_of_birth TEXT NOT NULL,
      class TEXT NOT NULL,
      father_name TEXT,
      mother_name TEXT,
      guardian_phone TEXT,
      enrollment_date TEXT NOT NULL,
      status TEXT DEFAULT 'actif' CHECK(status IN ('actif', 'inactif')),
      photo_url TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Table des professeurs
    CREATE TABLE IF NOT EXISTS teachers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      subject TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      hire_date TEXT NOT NULL,
      salary REAL NOT NULL,
      status TEXT DEFAULT 'actif' CHECK(status IN ('actif', 'inactif')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Table des employés
    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT,
      hire_date TEXT NOT NULL,
      salary REAL NOT NULL,
      status TEXT DEFAULT 'actif' CHECK(status IN ('actif', 'inactif')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Table des paiements
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      person_type TEXT NOT NULL CHECK(person_type IN ('teacher', 'employee')),
      person_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      payment_date TEXT NOT NULL,
      payment_method TEXT DEFAULT 'espèces',
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Index pour améliorer les performances
    CREATE INDEX IF NOT EXISTS idx_students_class ON students(class);
    CREATE INDEX IF NOT EXISTS idx_students_status ON students(status);
    CREATE INDEX IF NOT EXISTS idx_teachers_status ON teachers(status);
    CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);
    CREATE INDEX IF NOT EXISTS idx_payments_person ON payments(person_type, person_id);
  `;

  db.exec(schema);
  
  // Migration : Ajouter la colonne 'status' si elle n'existe pas
  try {
    // Vérifier si la colonne existe dans students
    const studentsColumns = db.prepare("PRAGMA table_info(students)").all();
    if (!studentsColumns.find(col => col.name === 'status')) {
      db.exec("ALTER TABLE students ADD COLUMN status TEXT DEFAULT 'actif' CHECK(status IN ('actif', 'inactif'))");
      console.log('Colonne status ajoutée à students');
    }
    
    // Vérifier si la colonne existe dans teachers
    const teachersColumns = db.prepare("PRAGMA table_info(teachers)").all();
    if (!teachersColumns.find(col => col.name === 'status')) {
      db.exec("ALTER TABLE teachers ADD COLUMN status TEXT DEFAULT 'actif' CHECK(status IN ('actif', 'inactif'))");
      console.log('Colonne status ajoutée à teachers');
    }
    
    // Vérifier si la colonne existe dans employees
    const employeesColumns = db.prepare("PRAGMA table_info(employees)").all();
    if (!employeesColumns.find(col => col.name === 'status')) {
      db.exec("ALTER TABLE employees ADD COLUMN status TEXT DEFAULT 'actif' CHECK(status IN ('actif', 'inactif'))");
      console.log('Colonne status ajoutée à employees');
    }
  } catch (error) {
    console.log('Migration déjà effectuée ou erreur:', error.message);
  }
  
  console.log('Base de données initialisée avec succès');
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, '../public/icon.png'),
  });

  // Charger l'application
  if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

// Gestionnaires IPC pour la base de données

// STUDENTS
ipcMain.handle('db:students:getAll', () => {
  const stmt = db.prepare('SELECT * FROM students ORDER BY created_at DESC');
  return stmt.all();
});

ipcMain.handle('db:students:getById', (event, id) => {
  const stmt = db.prepare('SELECT * FROM students WHERE id = ?');
  return stmt.get(id);
});

ipcMain.handle('db:students:create', (event, student) => {
  const stmt = db.prepare(`
    INSERT INTO students (nisu_code, first_name, last_name, date_of_birth, class, 
                         father_name, mother_name, guardian_phone, enrollment_date, status)
    VALUES (@nisu_code, @first_name, @last_name, @date_of_birth, @class,
            @father_name, @mother_name, @guardian_phone, @enrollment_date, @status)
  `);
  const result = stmt.run(student);
  return { id: result.lastInsertRowid, ...student };
});

ipcMain.handle('db:students:update', (event, id, student) => {
  const stmt = db.prepare(`
    UPDATE students 
    SET nisu_code = @nisu_code, first_name = @first_name, last_name = @last_name,
        date_of_birth = @date_of_birth, class = @class, father_name = @father_name,
        mother_name = @mother_name, guardian_phone = @guardian_phone,
        status = @status, updated_at = CURRENT_TIMESTAMP
    WHERE id = @id
  `);
  stmt.run({ id, ...student });
  return { id, ...student };
});

ipcMain.handle('db:students:delete', (event, id) => {
  const stmt = db.prepare('DELETE FROM students WHERE id = ?');
  stmt.run(id);
  return { success: true };
});

ipcMain.handle('db:students:search', (event, query) => {
  const stmt = db.prepare(`
    SELECT * FROM students 
    WHERE first_name LIKE ? OR last_name LIKE ? OR nisu_code LIKE ? OR class LIKE ?
    ORDER BY created_at DESC
  `);
  const searchTerm = `%${query}%`;
  return stmt.all(searchTerm, searchTerm, searchTerm, searchTerm);
});

// TEACHERS
ipcMain.handle('db:teachers:getAll', () => {
  const stmt = db.prepare('SELECT * FROM teachers ORDER BY created_at DESC');
  return stmt.all();
});

ipcMain.handle('db:teachers:getById', (event, id) => {
  const stmt = db.prepare('SELECT * FROM teachers WHERE id = ?');
  return stmt.get(id);
});

ipcMain.handle('db:teachers:create', (event, teacher) => {
  const stmt = db.prepare(`
    INSERT INTO teachers (first_name, last_name, subject, phone, email, hire_date, salary, status)
    VALUES (@first_name, @last_name, @subject, @phone, @email, @hire_date, @salary, @status)
  `);
  const result = stmt.run(teacher);
  return { id: result.lastInsertRowid, ...teacher };
});

ipcMain.handle('db:teachers:update', (event, id, teacher) => {
  const stmt = db.prepare(`
    UPDATE teachers 
    SET first_name = @first_name, last_name = @last_name, subject = @subject,
        phone = @phone, email = @email, salary = @salary, status = @status,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = @id
  `);
  stmt.run({ id, ...teacher });
  return { id, ...teacher };
});

ipcMain.handle('db:teachers:delete', (event, id) => {
  const stmt = db.prepare('DELETE FROM teachers WHERE id = ?');
  stmt.run(id);
  return { success: true };
});

// EMPLOYEES
ipcMain.handle('db:employees:getAll', () => {
  const stmt = db.prepare('SELECT * FROM employees ORDER BY created_at DESC');
  return stmt.all();
});

ipcMain.handle('db:employees:getById', (event, id) => {
  const stmt = db.prepare('SELECT * FROM employees WHERE id = ?');
  return stmt.get(id);
});

ipcMain.handle('db:employees:create', (event, employee) => {
  const stmt = db.prepare(`
    INSERT INTO employees (first_name, last_name, role, phone, hire_date, salary, status)
    VALUES (@first_name, @last_name, @role, @phone, @hire_date, @salary, @status)
  `);
  const result = stmt.run(employee);
  return { id: result.lastInsertRowid, ...employee };
});

ipcMain.handle('db:employees:update', (event, id, employee) => {
  const stmt = db.prepare(`
    UPDATE employees 
    SET first_name = @first_name, last_name = @last_name, role = @role,
        phone = @phone, salary = @salary, status = @status,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = @id
  `);
  stmt.run({ id, ...employee });
  return { id, ...employee };
});

ipcMain.handle('db:employees:delete', (event, id) => {
  const stmt = db.prepare('DELETE FROM employees WHERE id = ?');
  stmt.run(id);
  return { success: true };
});

// PAYMENTS
ipcMain.handle('db:payments:getAll', () => {
  const stmt = db.prepare('SELECT * FROM payments ORDER BY payment_date DESC');
  return stmt.all();
});

ipcMain.handle('db:payments:getByPerson', (event, personType, personId) => {
  const stmt = db.prepare('SELECT * FROM payments WHERE person_type = ? AND person_id = ? ORDER BY payment_date DESC');
  return stmt.all(personType, personId);
});

ipcMain.handle('db:payments:create', (event, payment) => {
  const stmt = db.prepare(`
    INSERT INTO payments (person_type, person_id, amount, payment_date, payment_method, notes)
    VALUES (@person_type, @person_id, @amount, @payment_date, @payment_method, @notes)
  `);
  const result = stmt.run(payment);
  return { id: result.lastInsertRowid, ...payment };
});

// STATISTICS
ipcMain.handle('db:stats:getCounts', () => {
  const students = db.prepare("SELECT COUNT(*) as count FROM students WHERE status = 'actif'").get();
  const teachers = db.prepare("SELECT COUNT(*) as count FROM teachers WHERE status = 'actif'").get();
  const employees = db.prepare("SELECT COUNT(*) as count FROM employees WHERE status = 'actif'").get();
  
  return {
    students: students.count,
    teachers: teachers.count,
    employees: employees.count,
  };
});

ipcMain.handle('db:stats:getStudentsByClass', () => {
  const stmt = db.prepare(`
    SELECT class, COUNT(*) as count 
    FROM students 
    WHERE status = 'actif' 
    GROUP BY class 
    ORDER BY class
  `);
  return stmt.all();
});

app.whenReady().then(() => {
  initDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (db) db.close();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
