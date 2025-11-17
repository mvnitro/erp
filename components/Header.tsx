import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LogoutIcon } from './icons';

interface HeaderProps {
  onMenuClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { currentUser, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  
  if (!currentUser) return null;

  return (
    <header className="flex items-center justify-between h-16 px-4 md:px-6 bg-white dark:bg-slate-800 border-b dark:border-slate-700 shadow-sm">
      <div className="flex items-center">
        <button
          onClick={onMenuClick}
          className="md:hidden text-slate-500 dark:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary rounded"
          aria-label="Abrir menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
        </button>
      </div>

      <div className="relative">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setDropdownOpen(!dropdownOpen)}>
          <div className="text-right">
            <p className="text-sm font-semibold text-dark dark:text-light">{currentUser.name}</p>
            <p className="text-xs text-muted">{currentUser.role.name}</p>
          </div>
          <img src={currentUser.avatarUrl} alt="User Avatar" className="w-10 h-10 rounded-full object-cover border-2 border-primary" />
        </div>
        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 rounded-md shadow-lg py-1 z-50">
            <button
              onClick={logout}
              className="flex items-center w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              <LogoutIcon className="w-5 h-5 mr-2" />
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;