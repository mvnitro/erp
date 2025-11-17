import React from 'react';

interface CrudPlaceholderProps {
  title: string;
}

const CrudPlaceholder: React.FC<CrudPlaceholderProps> = ({ title }) => {
  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md flex flex-col items-center justify-center h-full text-center">
      <h2 className="text-2xl font-bold text-dark dark:text-light mb-4">{title}</h2>
      <p className="text-slate-500 dark:text-slate-400">Esta funcionalidade está em desenvolvimento.</p>
      <p className="text-slate-500 dark:text-slate-400 mt-2">Volte em breve para mais atualizações!</p>
    </div>
  );
};

export default CrudPlaceholder;
