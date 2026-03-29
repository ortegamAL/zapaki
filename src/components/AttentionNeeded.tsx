'use client';

import { Client } from '@/types/client';
import { AlertTriangle, ArrowRight, MessageCircle } from 'lucide-react';
import styles from './AttentionNeeded.module.css';
import { getPriorityClients } from '@/services/priorityEngine';
import { getClientProfile } from '@/services/autoScore';

interface AttentionNeededProps {
  clients: Client[];
  onGenerateAIReply: (client: Client) => void;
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

export default function AttentionNeeded({
  clients,
  onGenerateAIReply,
}: AttentionNeededProps) {
  const priorityClients = getPriorityClients(clients).slice(0, 3);

  if (priorityClients.length === 0) return null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon}>
            <AlertTriangle size={18} />
          </div>

          <div>
            <h2 className={styles.title}>Quem precisa da sua ação agora</h2>
            <p className={styles.subtitle}>
              Esses contatos têm maior chance de resposta ou risco de esfriar.
            </p>
          </div>
        </div>

        <span className={styles.counter}>
          {priorityClients.length} prioridade{priorityClients.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className={styles.list}>
        {priorityClients.map((item, index) => {
          const profile = getClientProfile(item.client);

          return (
            <div key={item.client.id} className={styles.card}>
              <div className={styles.cardTop}>
                <div className={styles.order}>{index + 1}</div>

                <div className={styles.info}>
                  <div className={styles.nameRow}>
                    <h3 className={styles.name}>{item.client.name || 'Sem nome'}</h3>

                    <span
                      className={`${styles.profileBadge} ${styles[`profile-${profile.variant}`]}`}
                    >
                      {getProfessionalProfileLabel(profile.variant)}
                    </span>
                  </div>

                  <p className={styles.reason}>
                    {item.reason?.[0] || 'Boa oportunidade de avanço'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className={styles.actionButton}
                onClick={() => onGenerateAIReply(item.client)}
              >
                <MessageCircle size={16} />
                Gerar mensagem
                <ArrowRight size={14} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}