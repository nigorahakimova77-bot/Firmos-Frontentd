import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import api from '../lib/api';
import { Language } from '../lib/translations';

interface User {
  id: number;
  email: string;
  full_name: string;
  company_id: number;
  company_name: string;
  subscription_plan: string;
  trial_started_at: string | null;
  trial_days_left: number;
  preferred_language: Language;
  is_active: boolean;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  language: Language;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (data: { email: string; password: string; full_name: string; company_name: string; preferred_language: Language }) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  setLanguage: (lang: Language) => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
  const [language, setLanguageState] = useState<Language>((localStorage.getItem('language') as Language) || 'uz');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (token) {
      refreshUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  const refreshUser = async () => {
    try {
      const response = await api.auth.me();
      if (response.data) {
        const userData = response.data as User;
        setUser(userData);
        setLanguageState(userData.preferred_language);
        localStorage.setItem('language', userData.preferred_language);
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    const response = await api.auth.login({ email, password });
    if (response.data) {
      const data = response.data as { access_token: string; user: User };
      localStorage.setItem('token', data.access_token);
      setToken(data.access_token);
      setUser(data.user);
      setLanguageState(data.user.preferred_language);
      localStorage.setItem('language', data.user.preferred_language);
      return { success: true };
    }
    return { success: false, error: response.error };
  };

  const signup = async (data: { email: string; password: string; full_name: string; company_name: string; preferred_language: Language }) => {
    const response = await api.auth.signup(data);
    if (response.data) {
      const respData = response.data as { access_token: string; user: User };
      localStorage.setItem('token', respData.access_token);
      setToken(respData.access_token);
      setUser(respData.user);
      setLanguageState(respData.user.preferred_language);
      localStorage.setItem('language', respData.user.preferred_language);
      return { success: true };
    }
    return { success: false, error: response.error };
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
    if (user) {
      await api.auth.updateLanguage(lang);
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, language, isLoading, login, signup, logout, setLanguage, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
