export enum ProposalStatus {
    SENT = 'Enviada',
    APPROVED = 'Aprovada',
    REJECTED = 'Rejeitada',
    NEGOTIATION = 'Em Negociação'
}

export enum Status {
  PENDING = 'Pendente',
  APPROVED = 'Aprovado',
  INVOICED = 'Faturado',
  PAID = 'Pago',
  REJECTED = 'Rejeitado',
  COMPLETED = 'Concluído',
}

export type Page = 'Dashboard' | 'Clientes' | 'Obras' | 'Pessoas' | 'Propostas' | 'RDOs' | 'Pedidos' | 'Notas' | 'Usuários' | 'Funções';

export interface Role {
  id: string;
  name: string;
  canEdit: boolean;
  pageAccess: Page[];
}

export interface Client {
  id: string;
  name: string;
  cnpj: string;
  contactPerson: string;
  email: string;
  phone: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface Project { // Obra
  id: string;
  name: string;
  clientId: string;
  startDate: string;
  endDate?: string;
  street?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}

export interface Person { // Pessoa
  id: string;
  name: string;
  role: string; // e.g., Engenheiro, Mestre de Obras
  email: string;
  phone: string;
}

export interface Proposal {
  id: string; // Nº Proposta
  client: string;
  totalValue: number;
  project: string; // Obra
  type: string;
  requester: string;
  sentDate: string;
  status: ProposalStatus;
  description: string;
}

export interface RDO {
  id: string; // nº RDO
  proposalId: string;
  measurementValue: number; // Valor da medição
  completionDate: string; // Data conclusão
  imageUrl?: string;
}

export interface Order {
  id: string; // nº Pedido
  proposalId: string;
  orderValue: number; // Valor pedido
  client: string;
  status: Status;
  date: string;
  pdfUrl?: string;
}

export interface Invoice {
  id: string; // nº Nota
  proposalId: string;
  rdoId: string; // OS
  grossValue: number; // Valor bruto
  dueDate: string; // Vencimento
  status: Status;
}

export interface User {
    id: string;
    email: string;
    password?: string;
    name: string;
    roleId: string;
    avatarUrl: string;
}

export interface UserWithRole extends Omit<User, 'password'> {
  role: Role;
}


export interface MockData {
    proposals: Proposal[];
    rdos: RDO[];
    orders: Order[];
    invoices: Invoice[];
    users: User[];
    roles: Role[];
    clients: Client[];
    projects: Project[];
    people: Person[];
}

// FIX: Export ResourceKey type to be used across the application for identifying data resources.
export type ResourceKey = keyof MockData;
