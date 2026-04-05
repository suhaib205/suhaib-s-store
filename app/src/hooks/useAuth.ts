import { useState, useEffect, useCallback } from 'react';
import type { User, AuthState } from '@/types';
import Database from '@/lib/db';

const generateId = () => Math.random().toString(36).substring(2, 15);

export function useAuth() {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Initialize auth state
  useEffect(() => {
    const initAuth = () => {
      const session = Database.getSession();
      if (session) {
        setState({
          user: session,
          isAuthenticated: true,
          isLoading: false,
        });
      } else {
        setState(prev => ({ ...prev, isLoading: false }));
      }
    };

    initAuth();
  }, []);

  // Login function
  const login = useCallback(async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    try {
      // For demo: admin@sohaibstore.com / admin123
      // For demo: any email with password "demo123"
      
      const user = Database.getUserByEmail(email);
      
      if (email === 'admin@sohaibstore.com' && password === 'admin123') {
        const adminUser: User = {
          id: 'admin-001',
          email: 'admin@sohaibstore.com',
          name: 'Sohaib Admin',
          role: 'admin',
          createdAt: new Date().toISOString(),
        };
        
        // Check if admin exists
        const existingAdmin = Database.getUserById('admin-001');
        if (!existingAdmin) {
          Database.createUser(adminUser);
        }
        
        Database.setSession(adminUser);
        setState({
          user: adminUser,
          isAuthenticated: true,
          isLoading: false,
        });
        
        return { success: true };
      }
      
      // Demo login for any user
      if (password === 'demo123') {
        let customer = user;
        if (!customer) {
          customer = {
            id: generateId(),
            email,
            name: email.split('@')[0],
            role: 'customer',
            createdAt: new Date().toISOString(),
          };
          Database.createUser(customer);
        }
        
        Database.setSession(customer);
        setState({
          user: customer,
          isAuthenticated: true,
          isLoading: false,
        });
        
        return { success: true };
      }
      
      return { success: false, message: 'Invalid email or password' };
    } catch (error) {
      return { success: false, message: 'Login failed. Please try again.' };
    }
  }, []);

  // Register function
  const register = useCallback(async (email: string, password: string, name: string): Promise<{ success: boolean; message?: string }> => {
    try {
      const existingUser = Database.getUserByEmail(email);
      if (existingUser) {
        return { success: false, message: 'Email already registered' };
      }

      const newUser: User = {
        id: generateId(),
        email,
        name,
        role: 'customer',
        createdAt: new Date().toISOString(),
      };

      Database.createUser(newUser);
      Database.setSession(newUser);
      
      setState({
        user: newUser,
        isAuthenticated: true,
        isLoading: false,
      });

      return { success: true };
    } catch (error) {
      return { success: false, message: 'Registration failed. Please try again.' };
    }
  }, []);

  // Logout function
  const logout = useCallback(() => {
    Database.clearSession();
    setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  }, []);

  // Update user profile
  const updateProfile = useCallback((updates: Partial<User>): boolean => {
    if (!state.user) return false;
    
    const updated = Database.updateUser(state.user.id, updates);
    if (updated) {
      Database.setSession(updated);
      setState(prev => ({
        ...prev,
        user: updated,
      }));
      return true;
    }
    return false;
  }, [state.user]);

  // Check if user is admin
  const isAdmin = state.user?.role === 'admin';

  return {
    ...state,
    isAdmin,
    login,
    logout,
    register,
    updateProfile,
  };
}
