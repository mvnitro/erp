
import React, { useState, useEffect } from 'react';
import { getDashboardData } from '../services/apiService';
import { Status, Invoice, ProposalStatus, Proposal, RDO, Order } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const InfoCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
  <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md flex items-center space-x-4 transition-transform hover:scale-105">
    <div className="bg-primary/10 p-3 rounded-full">
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-muted">{title}</p>
      <p className="text-2xl font-bold text-dark dark:text-light">{value}</p>
    </div>
  </div>
);

const statusColorMap: { [key in Status]: string } = {
    [Status.PENDING]: 'bg-yellow-500',
    [Status.APPROVED]: 'bg-blue-500',
    [Status.INVOICED]: 'bg-indigo-500',
    [Status.PAID]: 'bg-green-500',
    [Status.REJECTED]: 'bg-red-500',
    [Status.COMPLETED]: 'bg-teal-500',
};

const RecentInvoicesTable: React.FC<{ invoices: Invoice[] }> = ({ invoices }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md">
        <h3 className="text-lg font-semibold text-dark dark:text-light mb-4">Faturas Recentes</h3>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-slate-500 dark:text-slate-400">
                <thead className="text-xs text-slate-700 uppercase bg-slate-50 dark:bg-slate-700 dark:text-slate-300">
                    <tr>
                        <th scope="col" className="px-6 py-3">Número</th>
                        <th scope="col" className="px-6 py-3">Valor Bruto</th>
                        <th scope="col" className="px-6 py-3">Vencimento</th>
                        <th scope="col" className="px-6 py-3">Status</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.slice(0, 5).map((invoice) => (
                        <tr key={invoice.id} className="bg-white dark:bg-slate-800 border-b dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600">
                            <td className="px-6 py-4 font-medium text-dark dark:text-light whitespace-nowrap">{invoice.id}</td>
                            <td className="px-6 py-4">{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(invoice.grossValue)}</td>
                            <td className="px-6 py-4">{invoice.dueDate}</td>
                            <td className="px-6 py-4">
                                <span className={`px-2 py-1 text-xs font-medium text-white rounded-full ${statusColorMap[invoice.status]}`}>{invoice.status}</span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);


const Dashboard: React.FC = () => {
  const [data, setData] = useState<{ proposals: Proposal[], rdos: RDO[], orders: Order[], invoices: Invoice[]} | null>(null);

  useEffect(() => {
    const fetchData = async () => {
        const dashboardData = await getDashboardData();
        setData(dashboardData);
    };
    fetchData();
  }, []);

  if (!data) {
    return <div className="text-center p-8">Carregando Dashboard...</div>
  }

  const { proposals, rdos, orders, invoices } = data;
  
  const totalInvoiced = invoices
    .filter(inv => inv.status === Status.PAID || inv.status === Status.INVOICED)
    .reduce((sum, inv) => sum + inv.grossValue, 0);

  const negotiationProposals = proposals.filter(p => p.status === ProposalStatus.NEGOTIATION).length;
  const invoicedRdoIds = new Set(invoices.map(inv => inv.rdoId));
  const pendingRdos = rdos.filter(rdo => !invoicedRdoIds.has(rdo.id)).length;
  const pendingOrders = orders.filter(o => o.status === Status.APPROVED).length;


  const chartData = [
    { name: 'Jan', Faturado: 40000, Previsto: 24000 },
    { name: 'Fev', Faturado: 30000, Previsto: 13980 },
    { name: 'Mar', Faturado: 20000, Previsto: 98000 },
    { name: 'Abr', Faturado: 27800, Previsto: 39080 },
    { name: 'Mai', Faturado: 18900, Previsto: 48000 },
    { name: 'Jun', Faturado: 23900, Previsto: 38000 },
    { name: 'Jul', Faturado: totalInvoiced, Previsto: 85000 },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-dark dark:text-light">Dashboard</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <InfoCard title="Total Faturado (mês)" value={new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalInvoiced)} icon={<svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01"></path></svg>} />
        <InfoCard title="Propostas em Negociação" value={String(negotiationProposals)} icon={<svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a2 2 0 01-2-2V7a2 2 0 012-2h4l4-4v4z"></path></svg>} />
        <InfoCard title="RDOs Pendentes" value={String(pendingRdos)} icon={<svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>} />
        <InfoCard title="Pedidos a Faturar" value={String(pendingOrders)} icon={<svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 p-6 rounded-xl shadow-md">
           <h3 className="text-lg font-semibold text-dark dark:text-light mb-4">Visão Geral de Faturamento</h3>
           <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" stroke="rgb(100 116 139)" />
                <YAxis stroke="rgb(100 116 139)" />
                <Tooltip contentStyle={{ backgroundColor: 'rgb(15 23 42)', border: 'none', borderRadius: '0.5rem' }}/>
                <Legend />
                <Bar dataKey="Previsto" fill="#64748b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Faturado" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
        </div>
        <div className="lg:col-span-1">
             <RecentInvoicesTable invoices={invoices} />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;