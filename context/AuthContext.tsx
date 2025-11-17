import React, { createContext, useState, useContext, ReactNode } from 'react';
import { UserWithRole } from '../types';
import { loginUser } from '../services/apiService';

interface AuthContextType {
  currentUser: UserWithRole | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserWithRole | null>(null);

  const login = async (email: string, password: string): Promise<void> => {
    const userWithRole = await loginUser(email, password);
    setCurrentUser(userWithRole);
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
