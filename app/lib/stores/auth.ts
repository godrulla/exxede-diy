import { map } from 'nanostores';
import Cookies from 'js-cookie';
import { clearProfile } from './profile';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  createdAt: string;
  role?: 'user' | 'admin';
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
}

// Initialize auth state - always start with unauthenticated state to avoid hydration issues
const getInitialAuthState = (): AuthState => {
  return {
    isAuthenticated: false,
    user: null,
    isLoading: false,
  };
};

export const authStore = map<AuthState>(getInitialAuthState());

// Initialize auth state from localStorage after hydration
const initializeAuthFromStorage = () => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    const storedAuth = localStorage.getItem('exxede_auth');

    if (storedAuth) {
      const parsedAuth = JSON.parse(storedAuth);

      authStore.set({
        isAuthenticated: parsedAuth.isAuthenticated || false,
        user: parsedAuth.user || null,
        isLoading: false,
      });

      return;
    }
  } catch (error) {
    console.error('Error loading auth state:', error);

    // Clear corrupted data
    localStorage.removeItem('exxede_auth');
  }

  // For development, create a default admin user to test admin features
  const isDevelopment = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  if (isDevelopment) {
    authStore.set({
      isAuthenticated: true,
      user: {
        id: 'dev-admin-user',
        email: 'admin@exxede.dev',
        firstName: 'Admin',
        lastName: 'User',
        createdAt: new Date().toISOString(),
        role: 'admin',
      },
      isLoading: false,
    });
  }
};

// Initialize auth state after component mounts (client-side only)
if (typeof window !== 'undefined') {
  // Use setTimeout to ensure this runs after initial render
  setTimeout(initializeAuthFromStorage, 0);
}

// Actions
export const authActions = {
  login: (user: User) => {
    const newState = {
      isAuthenticated: true,
      user,
      isLoading: false,
    };

    authStore.set(newState);

    // Persist to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('exxede_auth', JSON.stringify(newState));
    }
  },

  signup: (user: User) => {
    // Same as login for now
    authActions.login(user);
  },

  logout: async () => {
    const newState = {
      isAuthenticated: false,
      user: null,
      isLoading: false,
    };

    authStore.set(newState);

    // Clear profile store
    clearProfile();

    // Clear workbench state
    try {
      const { workbenchStore } = await import('./workbench');
      workbenchStore.resetAllFileModifications();
      workbenchStore.showWorkbench.set(false);
    } catch (error) {
      console.warn('Could not clear workbench state:', error);
    }

    // Clear persisted data
    if (typeof window !== 'undefined') {
      localStorage.removeItem('exxede_auth');

      // Also clear any auth-related cookies
      Cookies.remove('auth_token');

      // Clear chat-related data
      localStorage.removeItem('exxede_chat_id');
      localStorage.removeItem('exxede_messages');
      localStorage.removeItem('exxede_workbench');

      // Clear all chat snapshots
      const keysToRemove: string[] = [];

      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);

        if (key && (key.startsWith('snapshot:') || key.startsWith('chat:') || key.startsWith('exxede_'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key));

      // Clear API keys and other user-specific data
      Cookies.remove('apiKeys');

      // Clear IndexedDB if it exists
      try {
        if ('indexedDB' in window) {
          // This will clear the chat history database
          indexedDB.deleteDatabase('ChatHistory');
        }
      } catch (error) {
        console.warn('Could not clear IndexedDB:', error);
      }
    }
  },

  setLoading: (isLoading: boolean) => {
    authStore.setKey('isLoading', isLoading);
  },

  updateUser: (userData: Partial<User>) => {
    const currentState = authStore.get();

    if (currentState.user) {
      const updatedUser = { ...currentState.user, ...userData };
      const newState = {
        ...currentState,
        user: updatedUser,
      };

      authStore.set(newState);

      // Persist to localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('exxede_auth', JSON.stringify(newState));
      }
    }
  },
};

// Helper functions
export const getUser = () => authStore.get().user;
export const isAuthenticated = () => authStore.get().isAuthenticated;
export const isAdmin = () => {
  const user = getUser();
  return user?.role === 'admin';
};
export const hasRole = (role: 'user' | 'admin') => {
  const user = getUser();
  return user?.role === role;
};
