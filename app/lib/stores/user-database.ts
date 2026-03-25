import type { User } from './auth';

interface StoredUser extends User {
  password: string; // In a real app, this would be hashed
}

interface UserDatabase {
  users: StoredUser[];
}

const DB_KEY = 'exxede_user_database';

// Simple password hashing (in production, use bcrypt or similar)
const hashPassword = (password: string): string => {
  // Simple hash for demo purposes - DO NOT use in production
  return btoa(password + 'exxede_salt');
};

const verifyPassword = (password: string, hash: string): boolean => {
  return hashPassword(password) === hash;
};

export const userDatabase = {
  // Get all users from localStorage
  getDatabase: (): UserDatabase => {
    if (typeof window === 'undefined') {
      return { users: [] };
    }

    try {
      const stored = localStorage.getItem(DB_KEY);
      return stored ? JSON.parse(stored) : { users: [] };
    } catch (error) {
      console.error('Error reading user database:', error);
      return { users: [] };
    }
  },

  // Save database to localStorage
  saveDatabase: (db: UserDatabase): void => {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch (error) {
      console.error('Error saving user database:', error);
    }
  },

  // Check if email exists
  emailExists: (email: string): boolean => {
    const db = userDatabase.getDatabase();
    return db.users.some(user => user.email.toLowerCase() === email.toLowerCase());
  },

  // Create new user
  createUser: (userData: Omit<User, 'id'> & { password: string }): User | null => {
    const db = userDatabase.getDatabase();

    // Check if email already exists
    if (userDatabase.emailExists(userData.email)) {
      return null; // Email already exists
    }

    const newUser: StoredUser = {
      id: Math.random().toString(36).substr(2, 9),
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      createdAt: new Date().toISOString(),
      password: hashPassword(userData.password),
    };

    db.users.push(newUser);
    userDatabase.saveDatabase(db);

    // Return user without password
    const { password, ...userWithoutPassword } = newUser;
    return userWithoutPassword;
  },

  // Authenticate user
  authenticateUser: (email: string, password: string): User | null => {
    const db = userDatabase.getDatabase();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return null; // User not found
    }

    if (!verifyPassword(password, user.password)) {
      return null; // Invalid password
    }

    // Return user without password
    const { password: _, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  // Get user by email (without password)
  getUserByEmail: (email: string): User | null => {
    const db = userDatabase.getDatabase();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      return null;
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  },

  // Update user (for profile changes)
  updateUser: (userId: string, updates: Partial<Omit<User, 'id'>>): User | null => {
    const db = userDatabase.getDatabase();
    const userIndex = db.users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return null;
    }

    db.users[userIndex] = {
      ...db.users[userIndex],
      ...updates,
    };

    userDatabase.saveDatabase(db);

    const { password, ...userWithoutPassword } = db.users[userIndex];
    return userWithoutPassword;
  },

  // Get all users (for debugging - remove in production)
  getAllUsers: (): Omit<StoredUser, 'password'>[] => {
    const db = userDatabase.getDatabase();
    return db.users.map(({ password, ...user }) => user);
  },

  // Clear all users (for testing)
  clearDatabase: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(DB_KEY);
  },
};