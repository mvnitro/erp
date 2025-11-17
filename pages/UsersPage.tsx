import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { User, Role } from '../types';
import { useAuth } from '../context/AuthContext';

const UsersPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [usersData, rolesData] = await Promise.all([
                getAll('users'),
                getAll('roles')
            ]);
            setUsers(usersData);
            setRoles(rolesData);
        } catch (error) {
            console.error("Failed to fetch user data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSave = async (item: User, isNew: boolean) => {
        await save('users', item, isNew);
        fetchData();
    };

    const handleDelete = async (id: string) => {
        if (id === currentUser?.id) {
            alert("Você não pode excluir a si mesmo.");
            return;
        }
        await remove('users', id);
        fetchData();
    };
    
    const getRoleName = (roleId: string) => {
        return roles.find(r => r.id === roleId)?.name || 'N/A';
    }

    const columns: Column<User>[] = [
        { header: 'Nome', accessor: 'name' },
        { header: 'Email', accessor: 'email' },
        { header: 'Função', accessor: (item) => getRoleName(item.roleId) },
    ];

    const formFields: FormField[] = [
        { name: 'name', label: 'Nome Completo', type: 'text', required: true },
        { name: 'email', label: 'Endereço de Email', type: 'text', required: true },
        { name: 'password', label: 'Senha', type: 'password' },
        {
            name: 'roleId',
            label: 'Função',
            type: 'select',
            options: roles.map(role => ({ value: role.id, label: role.name })),
            required: true,
        },
    ];

    if (isLoading) {
        return <div className="text-center p-8">Carregando Usuários...</div>;
    }

    return (
        <CrudTable
            title="Gerenciamento de Usuários"
            columns={columns}
            data={users}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default UsersPage;
