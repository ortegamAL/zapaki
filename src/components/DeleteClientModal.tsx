'use client';

import { AlertTriangle, Trash2, X } from 'lucide-react';
import { Client } from '@/types/client';
import styles from './DeleteClientModal.module.css';

interface DeleteClientModalProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (clientId: string) => Promise<void> | void;
}

export default function DeleteClientModal({
  client,
  isOpen,
  onClose,
  onConfirm,
}: DeleteClientModalProps) {
  if (!isOpen || !client) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleConfirm = async () => {
    await onConfirm(client.id);
    onClose();
  };

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <div className={styles.headerTitle}>
            <div className={styles.iconWrap}>
              <AlertTriangle size={20} />
            </div>

            <div>
              <h2 className={styles.modalTitle}>Excluir cliente</h2>
              <p className={styles.modalSubtitle}>
                Essa ação remove o cliente da sua base.
              </p>
            </div>
          </div>

          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fechar modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.warningBox}>
            <p className={styles.warningText}>
              Você está prestes a excluir <strong>{client.name || 'este cliente'}</strong>.
            </p>
            <p className={styles.warningSubtext}>
              Essa ação não poderá ser desfeita.
            </p>
          </div>

          <div className={styles.clientInfo}>
            <div className={styles.row}>
              <span className={styles.label}>Nome</span>
              <span className={styles.value}>{client.name || 'Sem nome'}</span>
            </div>

            <div className={styles.row}>
              <span className={styles.label}>WhatsApp</span>
              <span className={styles.value}>{client.whatsapp || 'Sem WhatsApp'}</span>
            </div>

            <div className={styles.row}>
              <span className={styles.label}>Status</span>
              <span className={styles.value}>{client.status}</span>
            </div>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={onClose}
          >
            Cancelar
          </button>

          <button
            type="button"
            className={styles.dangerButton}
            onClick={handleConfirm}
          >
            <Trash2 size={16} />
            Excluir cliente
          </button>
        </div>
      </div>
    </div>
  );
}