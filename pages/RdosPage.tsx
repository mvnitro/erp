import React, { useState, useEffect } from 'react';
import { CrudTable, FormField, Column } from '../components/CrudTable';
import { getAll, save, remove } from '../services/apiService';
import { RDO, Proposal } from '../types';
import { useAuth } from '../context/AuthContext';

const RdosPage: React.FC = () => {
    const [rdos, setRdos] = useState<RDO[]>([]);
    const [proposals, setProposals] = useState<Proposal[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { currentUser } = useAuth();

    const fetchData = async () => {
        setIsLoading(true);
        try {
            const [rdosData, proposalsData] = await Promise.all([
                getAll('rdos'),
                getAll('proposals')
            ]);
            setRdos(rdosData);
            setProposals(proposalsData);
        } catch(error) {
            console.error("Failed to fetch RDO data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSave = async (item: RDO, isNew: boolean) => {
        await save('rdos', item, isNew);
        fetchData();
    };

    const handleDelete = async (id: string) => {
        await remove('rdos', id);
        fetchData();
    };

    const columns: Column<RDO>[] = [
        { header: 'Nº RDO', accessor: 'id' },
        { header: 'Proposta', accessor: 'proposalId' },
        { 
            header: 'Imagem', 
            accessor: (item: RDO) => item.imageUrl 
                ? <img src={item.imageUrl} alt={`RDO ${item.id}`} className="h-10 w-10 rounded-md object-cover" /> 
                : <span className="text-slate-400">N/A</span> 
        },
        { header: 'Valor da Medição', accessor: (item: RDO) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(item.measurementValue) },
        { header: 'Data Conclusão', accessor: 'completionDate' },
    ];
    
    const formFields: FormField[] = [
        { name: 'id', label: 'Nº RDO', type: 'text', required: true, disabled: (formData) => !!formData.id && rdos.some(p => p.id === formData.id) },
        { name: 'proposalId', label: 'Proposta', type: 'autocomplete', options: proposals.map(p => ({ value: p.id, label: `${p.id} - ${p.client}` })), required: true },
        { name: 'measurementValue', label: 'Valor da Medição', type: 'currency', required: true },
        { name: 'completionDate', label: 'Data Conclusão', type: 'date', required: true },
        { name: 'imageUrl', label: 'Anexar Imagem', type: 'file' },
    ];
    
    if (isLoading) {
        return <div className="text-center p-8">Carregando RDOs...</div>;
    }

    return (
        <CrudTable
            title="Relatórios Diários de Obra (RDOs)"
            columns={columns}
            data={rdos}
            formFields={formFields}
            onSave={handleSave}
            onDelete={handleDelete}
            canEdit={currentUser!.role.canEdit}
        />
    );
};

export default RdosPage;
