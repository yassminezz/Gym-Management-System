import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';

interface User {
  userId: number | string;
  email: string;
  name: string;
  role: 'Client' | 'Trainer' | 'Admin';
}

// Fixed Interface to match Step 2 registration
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (userData: any) => Promise<string>; // Changed from 4 strings to 1 object
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    const tokens = api.getTokens();
    if (stored && tokens) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        api.clearTokens();
        localStorage.removeItem('user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.post<any>('/Auth/login', { email, password });
    
    api.setTokens({ accessToken: res.accessToken, refreshToken: res.refreshToken });

    // Casing must match your User interface exactly
    let normalizedRole: 'Client' | 'Trainer' | 'Admin';
    const rawRole = (res.role || '').toLowerCase();

    if (rawRole === 'admin') normalizedRole = 'Admin';
    else if (rawRole === 'trainer') normalizedRole = 'Trainer';
    else normalizedRole = 'Client';

    const userData: User = {
      userId: res.userId,
      email: email,
      name: res.name || email,
      role: normalizedRole,
    };

    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    return userData;
  }, []);

  const register = useCallback(async (userData: any) => {
    // Sends the multi-step formData (bio, specialization, height, weight, etc.)
    const res = await api.post<any>('/Auth/register', userData);
    return res.message || 'Registration successful. Please check your email.';
  }, []);

  const logout = useCallback(() => {
    api.clearTokens();
    localStorage.removeItem('user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, isLoading, isAuthenticated: !!user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};