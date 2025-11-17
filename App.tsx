import React from 'react';
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import MainLayout from './MainLayout';

const App: React.FC = () => {
  const { currentUser } = useAuth();

  return currentUser ? <MainLayout /> : <LoginPage />;
};

export default App;