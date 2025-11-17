import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { Client } from '../types';
import { useAuth } from '../context/AuthContext';

const ClientsPage: React.FC = () => {
    const [clients, setClients] = useState<Client[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();
    
    const fetchData = async () => {
        setIsLoading(true);
        try {
            const data = await getAll('clients');
            setClients(data);
        } catch (error) {
            console.error("Failed to fetch clients:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSave = async (item: Client, isNew: boolean) => {
        await save('clients', item, isNew);
        fetchData();
    };

    const handleDelete = async (id: string) => {
        await remove('clients', id);
        fetchData();
    };

    const columns: Column<Client>[] = [
        { header: 'Nome', accessor: 'name' },
        { header: 'CNPJ', accessor: 'cnpj' },
        { header: 'Contato', accessor: 'contactPerson' },
        { header: 'Email', accessor: 'email' },
        { header: 'Localização', accessor: (item) => `${item.city || ''} - ${item.state || ''}` },
    ];
    
    const formFields: FormField[] = [
        { name: 'name', label: 'Nome Fantasia', type: 'text', required: true },
        { name: 'cnpj', label: 'CNPJ', type: 'text', required: true, mask: 'cnpj' },
        { name: 'contactPerson', label: 'Pessoa de Contato', type: 'text' },
        { name: 'email', label: 'Email', type: 'text', required: true },
        { name: 'phone', label: 'Telefone', type: 'text', mask: 'phone' },
        { name: 'zipCode', label: 'CEP', type: 'text', mask: 'zipCode' },
        { name: 'street', label: 'Rua', type: 'text' },
        { name: 'neighborhood', label: 'Bairro', type: 'text' },
        { name: 'city', label: 'Cidade', type: 'text' },
        { name: 'state', label: 'Estado', type: 'text' },
    ];

    if (isLoading) {
        return <div className="text-center p-8">Carregando Clientes...</div>;
    }

    return (
        <CrudTable
            title="Cadastro de Clientes"
            columns={columns}
            data={clients}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default ClientsPage;
