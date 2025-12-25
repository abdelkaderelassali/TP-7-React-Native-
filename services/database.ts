import * as SQLite from 'expo-sqlite';

// Open or create the database
const db = SQLite.openDatabaseSync('students.db');

// Student interface
export interface Student {
  id?: number;
  nom: string;
  prenom: string;
  email: string;
  age: number;
  filiere: string;
}

// Initialize the database table
export const initDatabase = async (): Promise<void> => {
  try {
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nom TEXT NOT NULL,
        prenom TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        age INTEGER NOT NULL,
        filiere TEXT NOT NULL
      );
    `);
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

// Add a new student
export const addStudent = async (student: Omit<Student, 'id'>): Promise<number> => {
  try {
    const result = await db.runAsync(
      'INSERT INTO students (nom, prenom, email, age, filiere) VALUES (?, ?, ?, ?, ?)',
      [student.nom, student.prenom, student.email, student.age, student.filiere]
    );
    console.log('Student added with ID:', result.lastInsertRowId);
    return result.lastInsertRowId;
  } catch (error) {
    console.error('Error adding student:', error);
    throw error;
  }
};

// Get all students
export const getAllStudents = async (): Promise<Student[]> => {
  try {
    const result = await db.getAllAsync<Student>('SELECT * FROM students ORDER BY nom ASC');
    return result;
  } catch (error) {
    console.error('Error getting students:', error);
    throw error;
  }
};

// Get a student by ID
export const getStudentById = async (id: number): Promise<Student | null> => {
  try {
    const result = await db.getFirstAsync<Student>('SELECT * FROM students WHERE id = ?', [id]);
    return result;
  } catch (error) {
    console.error('Error getting student:', error);
    throw error;
  }
};

// Update a student
export const updateStudent = async (id: number, student: Omit<Student, 'id'>): Promise<void> => {
  try {
    await db.runAsync(
      'UPDATE students SET nom = ?, prenom = ?, email = ?, age = ?, filiere = ? WHERE id = ?',
      [student.nom, student.prenom, student.email, student.age, student.filiere, id]
    );
    console.log('Student updated successfully');
  } catch (error) {
    console.error('Error updating student:', error);
    throw error;
  }
};

// Delete a student
export const deleteStudent = async (id: number): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM students WHERE id = ?', [id]);
    console.log('Student deleted successfully');
  } catch (error) {
    console.error('Error deleting student:', error);
    throw error;
  }
};

// Search students by name
export const searchStudents = async (query: string): Promise<Student[]> => {
  try {
    const result = await db.getAllAsync<Student>(
      'SELECT * FROM students WHERE nom LIKE ? OR prenom LIKE ? ORDER BY nom ASC',
      [`%${query}%`, `%${query}%`]
    );
    return result;
  } catch (error) {
    console.error('Error searching students:', error);
    throw error;
  }
};

// Get students by filiere
export const getStudentsByFiliere = async (filiere: string): Promise<Student[]> => {
  try {
    const result = await db.getAllAsync<Student>(
      'SELECT * FROM students WHERE filiere = ? ORDER BY nom ASC',
      [filiere]
    );
    return result;
  } catch (error) {
    console.error('Error getting students by filiere:', error);
    throw error;
  }
};

// Get student count
export const getStudentCount = async (): Promise<number> => {
  try {
    const result = await db.getFirstAsync<{ count: number }>('SELECT COUNT(*) as count FROM students');
    return result?.count ?? 0;
  } catch (error) {
    console.error('Error getting student count:', error);
    throw error;
  }
};

// Delete all students (for testing)
export const deleteAllStudents = async (): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM students');
    console.log('All students deleted');
  } catch (error) {
    console.error('Error deleting all students:', error);
    throw error;
  }
};
