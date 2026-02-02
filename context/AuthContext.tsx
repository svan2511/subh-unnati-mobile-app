import { APIURL } from '@/siteconfig/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

type AuthContextType = {
  isLoggedIn: boolean;
  token: string | null;
  login: (phone: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    // Load persisted token on app start
    const loadAuth = async () => {
      const storedToken = await AsyncStorage.getItem('authToken');
      if (storedToken) {
        setToken(storedToken);
        setIsLoggedIn(true);
      }
    };
    loadAuth();
  }, []);

  const login = async (phone: string, password: string) => {
    try {
      const response = await fetch(`${APIURL}/member/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          mem_phone: phone,    // ← changed to match backend expectation
          password 
        }),
      });

      const responseData = await response.json();

      if (responseData.success && responseData.data.access_token) {
        await AsyncStorage.setItem('authToken', responseData.data.access_token);
        setToken(responseData.data.access_token);
        setIsLoggedIn(true);
        return { success: true };
      } else {
        return { success: false, error: responseData.message || 'Invalid credentials' };
      }
    } catch (err) {
      return { success: false, error: 'Network error – please try again' };
    }
  };

  const logout = async () => {
    await AsyncStorage.removeItem('authToken');
    setToken(null);
    setIsLoggedIn(false);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}