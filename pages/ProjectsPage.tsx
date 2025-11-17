import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { Project, Client } from '../types';
import { useAuth } from '../context/AuthContext';

const ProjectsPage: React.FC = () => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [projectsData, clientsData] = await Promise.all([
                getAll('projects'),
                getAll('clients')
            ]);
            setProjects(projectsData);
            setClients(clientsData);
        } catch (error) {
            console.error("Failed to fetch data for projects:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const getClientName = (clientId: string) => {
        return clients.find(c => c.id === clientId)?.name || clientId;
    }
    
    const handleSave = async (item: Project, isNew: boolean) => {
        await save('projects', item, isNew);
        fetchData();
    };

    const handleDelete = async (id: string) => {
        await remove('projects', id);
        fetchData();
    };

    const columns: Column<Project>[] = [
        { header: 'Nome', accessor: 'name' },
        { header: 'Cliente', accessor: (item) => getClientName(item.clientId) },
        { header: 'Localização', accessor: (item) => `${item.city || ''} - ${item.state || ''}` },
        { header: 'Data Início', accessor: 'startDate' },
    ];
    
    const formFields: FormField[] = [
        { name: 'name', label: 'Nome da Obra', type: 'text', required: true },
        { name: 'clientId', label: 'Cliente', type: 'autocomplete', options: clients.map(c => ({ value: c.id, label: c.name })), required: true },
        { name: 'zipCode', label: 'CEP', type: 'text', mask: 'zipCode' },
        { name: 'street', label: 'Rua', type: 'text' },
        { name: 'neighborhood', label: 'Bairro', type: 'text' },
        { name: 'city', label: 'Cidade', type: 'text' },
        { name: 'state', label: 'Estado', type: 'text' },
        { name: 'startDate', label: 'Data de Início', type: 'date', required: true },
        { name: 'endDate', label: 'Data de Término', type: 'date' },
    ];
    
    if (isLoading) {
        return <div className="text-center p-8">Carregando Obras...</div>;
    }

    return (
        <CrudTable
            title="Cadastro de Obras"
            columns={columns}
            data={projects}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default ProjectsPage;
