import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { Order, Status, Proposal } from '../types';
import { useAuth } from '../context/AuthContext';

const OrdersPage: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();
    
    const fetchData = async () => {
        setIsLoading(true);
        const [ordersData, proposalsData] = await Promise.all([
            getAll('orders'),
            getAll('proposals')
        ]);
        setOrders(ordersData);
        setProposals(proposalsData);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSave = async (item: Order, isNew: boolean) => {
        if (isNew) {
            const newOrderWithStatus = { ...item, status: Status.APPROVED };
            // FIX: Pass 'isNew' boolean (true) as the third argument to the 'save' function.
            await save('orders', newOrderWithStatus, true);
        } else {
            // FIX: Pass 'isNew' boolean (false) as the third argument to the 'save' function.
            await save('orders', item, false);
        }
        fetchData();
    };

    const handleDelete = async (id: string) => {
        await remove('orders', id);
        fetchData();
    };

    const handleFormChange = (formData: Partial<Order>, fieldName: string): Partial<Order> => {
        if (fieldName === 'proposalId') {
            const proposal = proposals.find(p => p.id === formData.proposalId);
            return {
                ...formData,
                client: proposal ? proposal.client : '',
            };
        }
        return formData;
    };


    const columns: Column<Order>[] = [
        { header: 'Nº Pedido', accessor: 'id' },
        { header: 'Proposta', accessor: 'proposalId' },
        { header: 'Cliente', accessor: 'client' },
        { header: 'Valor Pedido', accessor: (item: Order) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.orderValue) },
        { 
            header: 'Anexo', 
            accessor: (item: Order) => item.pdfUrl 
                ? <a href={item.pdfUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-semibold">Ver PDF</a> 
                : <span className="text-slate-400">N/A</span> 
        },
        { header: 'Data', accessor: 'date' },
        { header: 'Status', accessor: 'status' },
    ];
    
    const formFields: FormField[] = [
        { name: 'id', label: 'Nº Pedido', type: 'text', required: true, disabled: (formData) => !!formData.id && orders.some(p => p.id === formData.id) },
        { name: 'proposalId', label: 'Proposta', type: 'autocomplete', options: proposals.map(p => ({ value: p.id, label: `${p.id} - ${p.project}` })), required: true },
        { name: 'orderValue', label: 'Valor Pedido', type: 'currency', required: true },
        { name: 'date', label: 'Data do Pedido', type: 'date', required: true },
        { name: 'pdfUrl', label: 'Anexar Pedido (PDF)', type: 'file', accept: 'application/pdf' },
    ];
    
    if (isLoading) {
        return <div className="text-center p-8">Carregando Pedidos...</div>;
    }

    return (
        <CrudTable
            title="Pedidos de Faturamento"
            columns={columns}
            data={orders}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            onFormChange={handleFormChange}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default OrdersPage;
