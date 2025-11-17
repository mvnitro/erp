import React from 'react';
import { AccessDeniedIcon } from '../components/icons';

const AccessDeniedPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center bg-white dark:bg-slate-800 rounded-xl shadow-md p-6">
      <AccessDeniedIcon className="w-24 h-24 text-red-500 mb-6" />
      <h1 className="text-4xl font-extrabold text-dark dark:text-light mb-2">Acesso Negado</h1>
      <p className="text-lg text-muted">
        Você não tem permissão para visualizar esta página.
      </p>
      <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
        Por favor, entre em contato com o administrador do sistema se você acredita que isso é um erro.
      </p>
    </div>
  );
};

export default AccessDeniedPage;
