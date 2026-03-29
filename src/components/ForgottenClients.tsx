'use client';

import { Client } from '@/types/client';
import { Clock, RefreshCw, ExternalLink } from 'lucide-react';
import styles from './ForgottenClients.module.css';
import {
  getDaysSinceLastContact,
  isForgotten,
} from '@/services/clientLogic';

interface ForgottenClientsProps {
  clients: Client[];
  onGenerateAIReply?: (client: Client) => void;
}

function getWhatsAppLink(phone: string | null, name: string | null) {
  if (!phone) return '#';

  const cleaned = phone.replace(/\D/g, '');
  const normalized = cleaned.startsWith('55') ? cleaned : `55${cleaned}`;
  const firstName = (name || '').trim().split(' ')[0];
  const text = encodeURIComponent(
    firstName ? `Oi, ${firstName}! Tudo bem?` : 'Oi! Tudo bem?'
  );

  return `https://wa.me/${normalized}?text=${text}`;
}

export default function ForgottenClients({
  clients,
  onGenerateAIReply,
}: ForgottenClientsProps) {
  const forgottenClients = [...clients]
    .filter((client) => isForgotten(client))
    .sort((a, b) => getDaysSinceLastContact(b) - getDaysSinceLastContact(a));

  if (forgottenClients.length === 0) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.headerIcon}>
            <RefreshCw size={20} />
          </div>

          <div>
            <h2 className={styles.title}>Clientes esquecidos</h2>
            <p className={styles.subtitle}>
              Retome contatos antigos antes que esfriem de vez.
            </p>
          </div>
        </div>

        <span className={styles.counter}>
          {forgottenClients.length}{' '}
          {forgottenClients.length === 1 ? 'cliente' : 'clientes'}
        </span>
      </div>

      <div className={styles.list}>
        {forgottenClients.map((client) => {
          const rawDays = getDaysSinceLastContact(client);
          const days = Number.isFinite(rawDays) ? Math.ceil(rawDays) : null;

          return (
            <div key={client.id} className={styles.card}>
              <div className={styles.cardLeft}>
                <div className={styles.clientInfo}>
                  <h3 className={styles.name}>{client.name || 'Sem nome'}</h3>

                  <div className={styles.meta}>
                    <div className={styles.metaItem}>
                      <Clock size={14} />
                      <span>
                        {days === null ? 'Sem contato' : `${days} dias sem contato`}
                      </span>
                    </div>

                    {client.tag && (
                      <span className={styles.tag}>{client.tag}</span>
                    )}
                  </div>
                </div>

                {client.notes && (
                  <p className={styles.notes}>{client.notes}</p>
                )}
              </div>

              <div className={styles.actions}>
                <a
                  href={getWhatsAppLink(client.whatsapp, client.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.primaryButton}
                >
                  <ExternalLink size={15} />
                  Abrir WhatsApp
                </a>

                {onGenerateAIReply && (
                  <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => onGenerateAIReply(client)}
                  >
                    Gerar resposta IA
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}