import React, { createContext, useState, useContext, useEffect } from 'react';
import { authService } from '../services/auth.service';
import api from '../services/api';
import { registerFCMToken } from '../services/fcm.service';

interface User {
  id: string;
  email: string;
  name: string;
  mobile?: string;
  role?: string;
  firmId?: string;
  firm?: {
    id: string;
    name: string;
  };
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (emailOrMobile: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string, mobile?: string) => Promise<void>;
  googleLogin: (accessToken?: string, idToken?: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

const saveSession = (user: User, token: string, refreshToken: string) => {
  localStorage.setItem('token', token);
  localStorage.setItem('refreshToken', refreshToken);
  localStorage.setItem('user', JSON.stringify(user));
};

const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const login = async (emailOrMobile: string, password: string) => {
    const response = await authService.login(emailOrMobile, password);
    setUser(response.user);
    setToken(response.token);
    saveSession(response.user, response.token, response.refreshToken);
    registerFCMToken();
  };

  const register = async (email: string, password: string, name: string, mobile?: string) => {
    const response = await authService.register(email, password, name, mobile);
    setUser(response.user);
    setToken(response.token);
    saveSession(response.user, response.token, response.refreshToken);
    registerFCMToken();
  };

  const googleLogin = async (accessToken?: string, idToken?: string) => {
    const response = await authService.googleLogin(accessToken, idToken);
    setUser(response.user);
    setToken(response.token);
    saveSession(response.user, response.token, response.refreshToken);
    registerFCMToken();
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        // Tell the server to invalidate this refresh token
        await api.post('/auth/logout', { refreshToken });
      }
    } catch {
      // Continue logout even if the server call fails
    } finally {
      setUser(null);
      setToken(null);
      clearSession();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        googleLogin,
        logout,
        isAuthenticated: !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
