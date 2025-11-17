import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { Person } from '../types';
import { useAuth } from '../context/AuthContext';

const PeoplePage: React.FC = () => {
    const [people, setPeople] = useState<Person[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();
    
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const data = await getAll('people');
            setPeople(data);
        } catch (error) {
            console.error("Failed to fetch people:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSave = async (item: Person, isNew: boolean) => {
        await save('people', item, isNew);
        fetchData();
    };

    const handleDelete = async (id: string) => {
        await remove('people', id);
        fetchData();
    };

    const columns: Column<Person>[] = [
        { header: 'Nome', accessor: 'name' },
        { header: 'Função', accessor: 'role' },
        { header: 'Email', accessor: 'email' },
        { header: 'Telefone', accessor: 'phone' },
    ];
    
    const formFields: FormField[] = [
        { name: 'name', label: 'Nome Completo', type: 'text', required: true },
        { name: 'role', label: 'Função', type: 'text' },
        { name: 'email', label: 'Email', type: 'text', required: true },
        { name: 'phone', label: 'Telefone', type: 'text', mask: 'phone' },
    ];
    
    if (isLoading) {
        return <div className="text-center p-8">Carregando Pessoas...</div>;
    }

    return (
        <CrudTable
            title="Cadastro de Pessoas"
            columns={columns}
            data={people}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default PeoplePage;
