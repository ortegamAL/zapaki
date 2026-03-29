'use client';

import { Client } from '@/types/client';
import { AlertTriangle, ArrowRight, MessageCircle, ListTodo } from 'lucide-react';
import styles from './PriorityActionsBanner.module.css';
import { getPriorityClients } from '@/services/priorityEngine';
import { getClientProfile } from '@/services/autoScore';

interface PriorityActionsBannerProps {
  clients: Client[];
  onGenerateAIReply?: (client: Client) => void;
  onOpenAttention?: () => void;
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

export default function PriorityActionsBanner({
  clients,
  onGenerateAIReply,
  onOpenAttention,
}: PriorityActionsBannerProps) {
  const priorityClients = getPriorityClients(clients);

  if (priorityClients.length === 0) return null;

  const topPriority = priorityClients[0];
  const client = topPriority.client;
  const profile = getClientProfile(client);
  const hasContact = !!client.last_contact;

  const title = hasContact
    ? `Você tem ${priorityClients.length} cliente${priorityClients.length > 1 ? 's' : ''} esfriando`
    : `Você tem ${priorityClients.length} cliente${priorityClients.length > 1 ? 's' : ''} sem resposta`;

  const description = hasContact
    ? `${client.name || 'Cliente'} está esfriando e pode ser retomado agora. ${getProfessionalProfileLabel(profile.variant)}.`
    : `${client.name || 'Cliente'} ainda não recebeu contato. Esse é o momento mais fácil para gerar resposta. ${getProfessionalProfileLabel(profile.variant)}.`;

  return (
    <div className={styles.banner}>
      <div className={styles.iconWrap}>
        <AlertTriangle size={20} />
      </div>

      <div className={styles.content}>
        <div className={styles.titleRow}>
          <h3 className={styles.title}>{title}</h3>

          <button
            type="button"
            className={styles.badgeButton}
            onClick={() => onOpenAttention?.()}
          >
            agir agora
          </button>
        </div>

        <p className={styles.description}>{description}</p>

        <div className={styles.footer}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => onGenerateAIReply?.(client)}
            disabled={!onGenerateAIReply}
          >
            <MessageCircle size={16} />
            {hasContact ? 'Retomar com mensagem' : 'Falar agora'}
          </button>

          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => onOpenAttention?.()}
            disabled={!onOpenAttention}
          >
            <ListTodo size={16} />
            Ver lista priorizada
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}