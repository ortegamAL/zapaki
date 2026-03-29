'use client';

import { Client } from '@/types/client';
import { Flame, ChevronRight } from 'lucide-react';
import styles from './WaitingClientsAlert.module.css';

interface WaitingClientsAlertProps {
  clients: Client[];
  onClick?: () => void;
}

export default function WaitingClientsAlert({
  clients,
  onClick,
}: WaitingClientsAlertProps) {
  const waitingClients = clients.filter((client) => {
    if (!client.last_contact) return false;

    const lastContact = new Date(client.last_contact);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - lastContact.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays >= 3 && client.status !== 'perdido' && client.status !== 'cliente';
  });

  if (waitingClients.length === 0) return null;

  return (
    <div className={styles.alert} onClick={onClick}>
      <div className={styles.iconContainer}>
        <Flame size={24} />
      </div>

      <div className={styles.content}>
        <h3 className={styles.title}>
          <span className={styles.count}>{waitingClients.length}</span>
          {waitingClients.length === 1
            ? ' cliente esperando resposta'
            : ' clientes esperando resposta'}
        </h3>

        <p className={styles.description}>
          {waitingClients.length === 1
            ? 'Há um cliente sem contato há mais de 3 dias'
            : `Há ${waitingClients.length} clientes sem contato há mais de 3 dias`}
        </p>
      </div>

      <ChevronRight size={22} className={styles.arrow} />
    </div>
  );
}