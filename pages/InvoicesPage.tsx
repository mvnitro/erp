import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { Invoice, Status, Proposal, RDO } from '../types';
import { useAuth } from '../context/AuthContext';

const InvoicesPage: React.FC = () => {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [rdos, setRdos] = useState<RDO[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [invoicesData, proposalsData, rdosData] = await Promise.all([
                getAll('invoices'),
                getAll('proposals'),
                getAll('rdos'),
            ]);
            setInvoices(invoicesData);
            setProposals(proposalsData);
            setRdos(rdosData);
        } catch (error) {
            console.error("Failed to fetch invoice data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);
    
    const handleSave = async (item: Invoice, isNew: boolean) => {
        await save('invoices', item, isNew);
        fetchData();
    };

    const handleDelete = async (id: string) => {
        await remove('invoices', id);
        fetchData();
    };
    
    const [currentFormData, setCurrentFormData] = useState<Partial<Invoice>>({});

    const handleFormChange = (formData: Partial<Invoice>, fieldName: string): Partial<Invoice> => {
        if (fieldName === 'proposalId') {
            // Clear rdoId when proposal changes
            const { rdoId, ...rest } = formData;
            setCurrentFormData(rest);
            return rest;
        }
        setCurrentFormData(formData);
        return formData;
    };

    const rdoOptions = currentFormData.proposalId
        ? rdos
            .filter(r => r.proposalId === currentFormData.proposalId)
            .map(r => ({ value: r.id, label: r.id }))
        : [];

    const columns: Column<Invoice>[] = [
        { header: 'Nº Nota', accessor: 'id' },
        { header: 'Proposta', accessor: 'proposalId' },
        { header: 'OS (RDO)', accessor: 'rdoId' },
        { header: 'Valor Bruto', accessor: (item: Invoice) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.grossValue) },
        { header: 'Vencimento', accessor: 'dueDate' },
        { header: 'Status', accessor: 'status' },
    ];
    
    const formFields: FormField[] = [
        { name: 'id', label: 'Nº Nota', type: 'text', required: true, disabled: (formData) => !!formData.id && invoices.some(p => p.id === formData.id) },
        { name: 'proposalId', label: 'Proposta', type: 'autocomplete', options: proposals.map(p => ({ value: p.id, label: `${p.id} - ${p.client}` })), required: true },
        { name: 'rdoId', label: 'OS (RDO)', type: 'autocomplete', options: rdoOptions, required: true, disabled: (formData) => !formData.proposalId },
        { name: 'grossValue', label: 'Valor Bruto', type: 'currency', required: true },
        { name: 'dueDate', label: 'Vencimento', type: 'date', required: true },
        { name: 'status', label: 'Situação', type: 'select', options: Object.values(Status).map(s => ({ value: s, label: s })), required: true },
    ];
    
    if (isLoading) {
        return <div className="text-center p-8">Carregando Notas Fiscais...</div>;
    }

    return (
        <CrudTable
            title="Notas Fiscais"
            columns={columns}
            data={invoices}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            onFormChange={handleFormChange}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default InvoicesPage;
