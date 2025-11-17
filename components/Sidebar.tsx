import React from 'react';
import type { Page } from '../types';
import { DashboardIcon, ProposalIcon, RdoIcon, OrderIcon, InvoiceIcon, UsersIcon, SparklesIcon, RolesIcon, ClientIcon, ProjectIcon, PersonIcon } from './icons';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const NavItem: React.FC<{
  label: Page;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => (
  <li>
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`flex items-center p-2 rounded-lg transition-colors duration-200 ${
        isActive
          ? 'bg-primary text-white shadow-lg'
          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
      }`}
    >
      {icon}
      <span className="ml-3 font-medium">{label}</span>
    </a>
  </li>
);

const allNavGroups: { title: string; items: { label: Page; icon: React.ReactNode }[] }[] = [
    {
        title: 'Gestão de contratos',
        items: [
            { label: 'Dashboard', icon: <DashboardIcon className="w-6 h-6" /> },
            { label: 'Propostas', icon: <ProposalIcon className="w-6 h-6" /> },
            { label: 'RDOs', icon: <RdoIcon className="w-6 h-6" /> },
            { label: 'Pedidos', icon: <OrderIcon className="w-6 h-6" /> },
            { label: 'Notas', icon: <InvoiceIcon className="w-6 h-6" /> },
        ]
    },
    {
        title: 'Cadastro',
        items: [
            { label: 'Clientes', icon: <ClientIcon className="w-6 h-6" /> },
            { label: 'Obras', icon: <ProjectIcon className="w-6 h-6" /> },
            { label: 'Pessoas', icon: <PersonIcon className="w-6 h-6" /> },
        ]
    },
    {
        title: 'Admin page',
        items: [
            { label: 'Usuários', icon: <UsersIcon className="w-6 h-6" /> },
            { label: 'Funções', icon: <RolesIcon className="w-6 h-6" /> },
        ]
    },
];


const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, isOpen, setIsOpen }) => {
    const { currentUser } = useAuth();
    
    const accessibleNavGroups = allNavGroups
        .map(group => ({
            ...group,
            items: group.items.filter(item => currentUser?.role.pageAccess.includes(item.label))
        }))
        .filter(group => group.items.length > 0);
        
    const handleNavigation = (page: Page) => {
        setCurrentPage(page);
        if (window.innerWidth < 768) {
            setIsOpen(false);
        }
    };

  return (
    <>
      <div
        className={`fixed inset-0 z-20 bg-black bg-opacity-50 transition-opacity md:hidden ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsOpen(false)}
      ></div>
      <aside
        className={`fixed md:relative z-30 flex flex-col w-64 h-full bg-white dark:bg-slate-800 shadow-xl transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0`}
      >
        <div className="flex items-center justify-center h-20 border-b dark:border-slate-700">
          <SparklesIcon className="w-8 h-8 text-primary" />
          <h1 className="ml-2 text-2xl font-bold text-dark dark:text-light">IntelliERP</h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <ul className="space-y-4">
            {accessibleNavGroups.map(group => (
                <li key={group.title}>
                    <h3 className="px-2 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                        {group.title}
                    </h3>
                    <ul className="mt-2 space-y-2">
                        {group.items.map(item => (
                            <NavItem 
                                key={item.label}
                                label={item.label}
                                icon={item.icon}
                                isActive={currentPage === item.label}
                                onClick={() => handleNavigation(item.label)}
                            />
                        ))}
                    </ul>
                </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t dark:border-slate-700">
            <p className="text-xs text-center text-muted">© 2024 IntelliERP</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;