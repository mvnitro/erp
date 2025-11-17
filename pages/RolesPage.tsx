import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { Role, Page } from '../types';
import { useAuth } from '../context/AuthContext';

const allPages: Page[] = ['Dashboard', 'Clientes', 'Obras', 'Pessoas', 'Propostas', 'RDOs', 'Pedidos', 'Notas', 'Usuários', 'Funções'];

const RolesPage: React.FC = () => {
    const [roles, setRoles] = useState<Role[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const data = await getAll('roles');
            setRoles(data);
        } catch (error) {
            console.error("Failed to fetch roles:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSave = async (item: Role, isNew: boolean) => {
        await save('roles', item, isNew);
        fetchData();
    };

    const handleDelete = async (id: string) => {
        if (id === 'role-admin') {
            alert("A função de Administrador não pode ser excluída.");
            return;
        }
        await remove('roles', id);
        fetchData();
    };

    const columns: Column<Role>[] = [
        { header: 'Nome da Função', accessor: 'name' },
        { 
            header: 'Pode Editar?', 
            accessor: (item) => item.canEdit 
                ? <span className="px-2 py-1 text-xs font-medium text-white rounded-full bg-green-500">Sim</span>
                : <span className="px-2 py-1 text-xs font-medium text-white rounded-full bg-red-500">Não</span> 
        },
        { 
            header: 'Páginas Acessíveis', 
            accessor: (item) => <div className="flex flex-wrap gap-1">{item.pageAccess.map(p => <span key={p} className="text-xs bg-slate-200 dark:bg-slate-700 px-2 py-1 rounded">{p}</span>)}</div>
        },
    ];

    const formFields: FormField[] = [
        { name: 'name', label: 'Nome da Função', type: 'text', required: true },
        { name: 'canEdit', label: 'Permitir edição, criação e exclusão de registros', type: 'checkbox' },
        { 
            name: 'pageAccess', 
            label: 'Acesso às Páginas', 
            type: 'checkbox',
            pages: allPages
        },
    ];

    if (isLoading) {
        return <div className="text-center p-8">Carregando Funções...</div>;
    }

    return (
        <CrudTable
            title="Gerenciamento de Funções"
            columns={columns}
            data={roles}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default RolesPage;
