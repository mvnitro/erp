import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import GeminiAssistant from './components/GeminiAssistant';
import ProposalsPage from './pages/ProposalsPage';
import RdosPage from './pages/RdosPage';
import OrdersPage from './pages/OrdersPage';
import InvoicesPage from './pages/InvoicesPage';
import UsersPage from './pages/UsersPage';
import RolesPage from './pages/RolesPage';
import AccessDeniedPage from './pages/AccessDeniedPage';
import ClientsPage from './pages/ClientsPage';
import ProjectsPage from './pages/ProjectsPage';
import PeoplePage from './pages/PeoplePage';
import { useAuth } from './context/AuthContext';
import { Page } from './types';

const MainLayout: React.FC = () => {
  const { currentUser } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>(currentUser?.role.pageAccess[0] || 'Dashboard');
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  
  const renderPage = () => {
    if (!currentUser?.role.pageAccess.includes(currentPage)) {
        return <AccessDeniedPage />;
    }

    switch (currentPage) {
      case 'Dashboard':
        return <Dashboard />;
      case 'Clientes':
        return <ClientsPage />;
      case 'Obras':
        return <ProjectsPage />;
      case 'Pessoas':
        return <PeoplePage />;
      case 'Propostas':
        return <ProposalsPage />;
      case 'RDOs':
        return <RdosPage />;
      case 'Pedidos':
        return <OrdersPage />;
      case 'Notas':
        return <InvoicesPage />;
      case 'Usuários':
        return <UsersPage />;
      case 'Funções':
        return <RolesPage />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900 overflow-hidden">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(!isSidebarOpen)} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 dark:bg-slate-900 p-4 md:p-6 lg:p-8">
          {renderPage()}
        </main>
      </div>
      <GeminiAssistant />
    </div>
  );
};

export default MainLayout;