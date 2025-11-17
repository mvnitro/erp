import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { Proposal, ProposalStatus, Client, Project, Person } from '../types';
import { useAuth } from '../context/AuthContext';

const ProposalsPage: React.FC = () => {
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);
    const [people, setPeople] = useState<Person[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();

    const fetchData = async () => {
        setIsLoading(true);
        const [proposalsData, clientsData, projectsData, peopleData] = await Promise.all([
            getAll('proposals'),
            getAll('clients'),
            getAll('projects'),
            getAll('people'),
        ]);
        setProposals(proposalsData);
        setClients(clientsData);
        setProjects(projectsData);
        setPeople(peopleData);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);
    
    const handleSave = async (item: Proposal, isNew: boolean) => {
        if (isNew) {
            const newProposalWithStatus = { ...item, status: ProposalStatus.SENT };
            // FIX: Pass 'isNew' boolean (true) as the third argument to the 'save' function.
            await save('proposals', newProposalWithStatus, true);
        } else {
            // FIX: Pass 'isNew' boolean (false) as the third argument to the 'save' function.
            await save('proposals', item, false);
        }
        fetchData();
    };

    const handleDelete = async (id: string) => {
        await remove('proposals', id);
        fetchData();
    };

    const columns: Column<Proposal>[] = [
        { header: 'Nº Proposta', accessor: 'id' },
        { header: 'Cliente', accessor: 'client' },
        { header: 'Valor Total', accessor: (item: Proposal) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.totalValue) },
        { header: 'Obra', accessor: 'project' },
        { header: 'Data Envio', accessor: 'sentDate' },
        { header: 'Situação', accessor: 'status' },
    ];
    
    const formFields: FormField[] = [
        { name: 'id', label: 'Nº Proposta', type: 'text', required: true, disabled: (formData) => !!formData.id && proposals.some(p => p.id === formData.id) },
        { 
            name: 'client', 
            label: 'Cliente', 
            type: 'autocomplete', 
            options: clients.map(c => ({ value: c.name, label: c.name })), 
            required: true 
        },
        { name: 'totalValue', label: 'Valor Total', type: 'currency', required: true },
        { 
            name: 'project', 
            label: 'Obra', 
            type: 'autocomplete', 
            options: projects.map(p => ({ 
                value: p.name, 
                label: `${p.name} (${clients.find(c => c.id === p.clientId)?.name || 'Cliente desconhecido'})`
            })), 
            required: true 
        },
        { 
            name: 'type', 
            label: 'Tipo', 
            type: 'select', 
            options: [
                { value: 'Mão de Obra', label: 'Mão de Obra' },
                { value: 'Locação', label: 'Locação' }
            ] 
        },
        { 
            name: 'requester', 
            label: 'Solicitante', 
            type: 'autocomplete',
            options: people.map(p => ({ value: p.name, label: p.name }))
        },
        { name: 'sentDate', label: 'Data Envio', type: 'date', required: true },
        { name: 'description', label: 'Descrição', type: 'textarea' },
    ];

    if (isLoading) {
        return <div className="text-center p-8">Carregando Propostas...</div>;
    }

    return (
        <CrudTable
            title="Propostas Comerciais"
            columns={columns}
            data={proposals}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default ProposalsPage;
