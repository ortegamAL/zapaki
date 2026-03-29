'use client';

import { Client } from '@/types/client';
import { Flame, RefreshCw, Repeat2, ArrowRight } from 'lucide-react';
import styles from './SalesOpportunities.module.css';
import { getOpportunityBuckets } from '@/services/opportunityEngine';
import { getClientProfile } from '@/services/autoScore';

interface SalesOpportunitiesProps {
  clients: Client[];
  onGenerateAIMessage: (client: Client) => void;
  onMarkContact: (clientId: string) => void;
}

function getProfessionalProfileLabel(variant: string) {
  switch (variant) {
    case 'vip':
      return 'VIP';
    case 'loyal':
      return 'Bom comprador';
    case 'hot':
      return 'Alta chance';
    case 'warm':
      return 'Pode evoluir';
    default:
      return 'Ainda frio';
  }
}

export default function SalesOpportunities({
  clients,
  onGenerateAIMessage,
}: SalesOpportunitiesProps) {
  const buckets = getOpportunityBuckets(clients);

  const hot = buckets.hot.slice(0, 2);
  const recurring = buckets.recurring.slice(0, 2);
  const reactivate = buckets.reactivate.slice(0, 2);

  const hasAny = hot.length > 0 || recurring.length > 0 || reactivate.length > 0;

  if (!hasAny) {
    return (
      <div className={styles.container}>
        <div className={styles.header}>
          <h2 className={styles.title}>Oportunidades de venda</h2>
          <p className={styles.subtitle}>
            Nenhuma oportunidade forte apareceu ainda.
          </p>
        </div>

        <div className={styles.emptyState}>
          <span className={styles.emptyTitle}>Ainda sem oportunidades claras</span>
          <p className={styles.emptyText}>
            Continue registrando contatos, vendas e status para o ZapAki identificar
            oportunidades reais de avanço.
          </p>
        </div>
      </div>
    );
  }

  const renderReason = (client: Client) => {
    const profile = getClientProfile(client);
    const purchases = client.purchase_count || 0;

    if (profile.variant === 'vip') return 'Cliente VIP';
    if (profile.variant === 'loyal') return `Bom comprador • ${purchases} compras`;
    if (profile.variant === 'hot') return 'Maior chance de avançar agora';
    if (profile.variant === 'warm') return 'Pode evoluir com contato';
    return 'Precisa ser trabalhado';
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2 className={styles.title}>Oportunidades de venda</h2>
        <p className={styles.subtitle}>
          Quem vale abordar agora, quem recompra e quem merece retomada.
        </p>
      </div>

      <div className={styles.columns}>
        <div className={styles.column}>
          <div className={styles.columnHeader}>
            <div className={styles.columnTitle}>
              <Flame size={16} />
              <span>Quentes</span>
            </div>
            <span className={styles.count}>{hot.length}</span>
          </div>

          <div className={styles.items}>
            {hot.length === 0 ? (
              <div className={styles.emptyMini}>Nada forte aqui agora.</div>
            ) : (
              hot.map((client) => {
                const profile = getClientProfile(client);

                return (
                  <div key={client.id} className={styles.item}>
                    <div className={styles.itemInfo}>
                      <strong>{client.name || 'Sem nome'}</strong>

                      <div className={styles.itemMetaRow}>
                        <span
                          className={`${styles.profileBadge} ${styles[`profile-${profile.variant}`]}`}
                        >
                          {getProfessionalProfileLabel(profile.variant)}
                        </span>

                        <span className={styles.reasonText}>{renderReason(client)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={styles.primaryButton}
                      onClick={() => onGenerateAIMessage(client)}
                    >
                      Gerar mensagem
                      <ArrowRight size={14} />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className={styles.column}>
          <div className={styles.columnHeader}>
            <div className={styles.columnTitle}>
              <Repeat2 size={16} />
              <span>Recorrentes</span>
            </div>
            <span className={styles.count}>{recurring.length}</span>
          </div>

          <div className={styles.items}>
            {recurring.length === 0 ? (
              <div className={styles.emptyMini}>Nenhum comprador recorrente agora.</div>
            ) : (
              recurring.map((client) => (
                <div key={client.id} className={styles.item}>
                  <div className={styles.itemInfo}>
                    <strong>{client.name || 'Sem nome'}</strong>
                    <span className={styles.reasonText}>
                      {client.purchase_count || 0} compras já feitas
                    </span>
                  </div>

                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => onGenerateAIMessage(client)}
                  >
                    Recompra
                    <ArrowRight size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className={styles.column}>
          <div className={styles.columnHeader}>
            <div className={styles.columnTitle}>
              <RefreshCw size={16} />
              <span>Retomar</span>
            </div>
            <span className={styles.count}>{reactivate.length}</span>
          </div>

          <div className={styles.items}>
            {reactivate.length === 0 ? (
              <div className={styles.emptyMini}>Nenhum contato pedindo retomada.</div>
            ) : (
              reactivate.map((client) => (
                <div key={client.id} className={styles.item}>
                  <div className={styles.itemInfo}>
                    <strong>{client.name || 'Sem nome'}</strong>
                    <span className={styles.reasonText}>
                      Cliente parado que pode responder agora
                    </span>
                  </div>

                  <button
                    type="button"
                    className={styles.ghostButton}
                    onClick={() => onGenerateAIMessage(client)}
                  >
                    Retomar
                    <ArrowRight size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}