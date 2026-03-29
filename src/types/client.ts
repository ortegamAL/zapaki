export type ClientStatus =
  | 'novo'
  | 'lead'
  | 'em_contato'
  | 'aguardando'
  | 'cliente'
  | 'vip'
  | 'perdido';

export interface Client {
  id: string;
  store_id?: string | null;
  name: string;
  whatsapp: string | null;
  tag: string | null;
  notes: string | null;
  score: number | null;
  status: ClientStatus;
  last_contact: string | null;
  created_at: string;
  purchase_count: number;
  last_purchase_date: string | null;
  total_spent: number;
}

export interface ClientFormData {
  name: string;
  whatsapp: string;
  tag?: string | null;
  notes?: string | null;
  score?: number | null;
  status: ClientStatus;
}

export interface ClientUpdateData {
  name?: string;
  whatsapp?: string | null;
  tag?: string | null;
  notes?: string | null;
  score?: number | null;
  status?: ClientStatus;
  last_contact?: string | null;
  purchase_count?: number;
  last_purchase_date?: string | null;
  total_spent?: number;
}

export interface SaleData {
  productName?: string;
  amount: number;
  notes?: string;
}