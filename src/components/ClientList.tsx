'use client';

import { useEffect, useMemo, useState } from 'react';
import { Client, ClientUpdateData } from '@/types/client';
import ClientCard from './ClientCard';
import EditClientModal from './EditClientModal';
import DeleteClientModal from './DeleteClientModal';
import { Search, SlidersHorizontal } from 'lucide-react';
import styles from './ClientList.module.css';
import { needsAttention } from '@/services/clientLogic';
import { getPriorityClients } from '@/services/priorityEngine';
import { getEffectiveClientScore } from '@/services/autoScore';

interface ClientListProps {
  clients: Client[];
  onMarkContact: (clientId: string) => void;
  onUpdate: (clientId: string, data: ClientUpdateData) => Promise<void> | void;
  onDelete: (clientId: string) => Promise<void> | void;
  onRegisterSale: (client: Client) => void;
  onGenerateAIReply: (client: Client) => void;
  initialStatusFilter?: StatusFilter;
  filterVersion?: number;
}

type StatusFilter =
  | 'all'
  | 'attention'
  | 'novo'
  | 'lead'
  | 'em_contato'
  | 'aguardando'
  | 'cliente'
  | 'vip'
  | 'perdido';

type SortOption =
  | 'recent'
  | 'score'
  | 'last_contact'
  | 'value';

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Todos' },
  { value: 'attention', label: 'Atenção' },
  { value: 'novo', label: 'Novo' },
  { value: 'lead', label: 'Lead' },
  { value: 'em_contato', label: 'Em contato' },
  { value: 'aguardando', label: 'Aguardando' },
  { value: 'cliente', label: 'Cliente' },
  { value: 'vip', label: 'VIP' },
  { value: 'perdido', label: 'Perdido' },
];

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'recent', label: 'Mais recentes' },
  { value: 'score', label: 'Maior chance de venda' },
  { value: 'last_contact', label: 'Último contato' },
  { value: 'value', label: 'Maior valor gasto' },
];

function normalizeText(value?: string | null) {
  return (value || '').trim().toLowerCase();
}

export default function ClientList({
  clients,
  onMarkContact,
  onUpdate,
  onDelete,
  onRegisterSale,
  onGenerateAIReply,
  initialStatusFilter = 'all',
  filterVersion,
}: ClientListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(initialStatusFilter);
  const [sortOption, setSortOption] = useState<SortOption>('recent');
  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [deletingClient, setDeletingClient] = useState<Client | null>(null);

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
  }, [initialStatusFilter, filterVersion]);

  const priorityMap = useMemo(() => {
    const priorityClients = getPriorityClients(clients);
    return new Map(priorityClients.map((item) => [item.client.id, item.score]));
  }, [clients]);

  const filteredAndSortedClients = useMemo(() => {
    let filtered = [...clients];

    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase();

      filtered = filtered.filter((client) => {
        return (
          normalizeText(client.name).includes(query) ||
          normalizeText(client.whatsapp).includes(query) ||
          normalizeText(client.tag).includes(query) ||
          normalizeText(client.notes).includes(query)
        );
      });
    }

    if (statusFilter === 'attention') {
      filtered = filtered.filter((client) => needsAttention(client));
    } else if (statusFilter !== 'all') {
      filtered = filtered.filter((client) => client.status === statusFilter);
    }

    filtered.sort((a, b) => {
      switch (sortOption) {
        case 'score':
          return getEffectiveClientScore(b) - getEffectiveClientScore(a);

        case 'last_contact': {
          const aTime = a.last_contact ? new Date(a.last_contact).getTime() : 0;
          const bTime = b.last_contact ? new Date(b.last_contact).getTime() : 0;
          return bTime - aTime;
        }

        case 'value':
          return (b.total_spent || 0) - (a.total_spent || 0);

        case 'recent':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return filtered;
  }, [clients, searchQuery, statusFilter, sortOption]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: clients.length,
      attention: clients.filter((c) => needsAttention(c)).length,
    };

    clients.forEach((c) => {
      counts[c.status] = (counts[c.status] || 0) + 1;
    });

    return counts;
  }, [clients]);

  return (
    <>
      <div className={styles.listContainer}>
        <div className={styles.listHeader}>

          {/* 🔥 HEADER */}
          <div className={styles.titleRow}>
            <div>
              <h2 className={styles.listTitle}>Clientes</h2>
              <p className={styles.listSubtitle}>
                Veja rapidamente quem deve ser sua próxima ação.
              </p>
            </div>

            <span className={styles.clientCount}>
              {filteredAndSortedClients.length} clientes
            </span>
          </div>

          {/* 🔍 SEARCH */}
          <div className={styles.searchBar}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Buscar cliente..."
              className={styles.searchInput}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* 🎯 FILTER + SORT */}
          <div className={styles.filtersRow}>

            <div className={styles.statusFilters}>
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  className={`${styles.filterChip} ${
                    statusFilter === filter.value ? styles.filterChipActive : ''
                  }`}
                  onClick={() => setStatusFilter(filter.value)}
                >
                  {filter.label}
                  {statusCounts[filter.value] > 0 && (
                    <span className={styles.filterCount}>
                      {statusCounts[filter.value]}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className={styles.sortBox}>
              <SlidersHorizontal size={16} />
              <select
                className={styles.sortSelect}
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value as SortOption)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* GRID */}
        <div className={styles.clientGrid}>
          {filteredAndSortedClients.map((client) => (
            <ClientCard
              key={client.id}
              client={client}
              onMarkContact={onMarkContact}
              onEdit={setEditingClient}
              onDelete={() => setDeletingClient(client)}
              onUpdate={onUpdate}
              onRegisterSale={onRegisterSale}
              onGenerateAIReply={onGenerateAIReply}
            />
          ))}
        </div>
      </div>

      <EditClientModal
        client={editingClient}
        isOpen={!!editingClient}
        onClose={() => setEditingClient(null)}
        onUpdate={onUpdate}
      />

      <DeleteClientModal
        client={deletingClient}
        isOpen={!!deletingClient}
        onClose={() => setDeletingClient(null)}
        onConfirm={onDelete}
      />
    </>
  );
}