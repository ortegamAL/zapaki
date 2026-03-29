'use client';

import { ClientFormData } from '@/types/client';
import ClientForm from './ClientForm';
import { X, UserPlus } from 'lucide-react';
import styles from './NewClientModal.module.css';

interface NewClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (data: ClientFormData) => void;
}

export default function NewClientModal({
  isOpen,
  onClose,
  onCreate,
}: NewClientModalProps) {
  if (!isOpen) return null;

  const handleCreate = (data: ClientFormData) => {
    onCreate(data);
    onClose();
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <div className={styles.headerTitle}>
            <div className={styles.iconWrap}>
              <UserPlus size={20} />
            </div>

            <div>
              <h2 className={styles.modalTitle}>Novo cliente</h2>
              <p className={styles.modalSubtitle}>
                Cadastre um novo contato para acompanhar no funil.
              </p>
            </div>
          </div>

          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fechar modal"
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <ClientForm onCreate={handleCreate} title="Cadastrar cliente" />
        </div>
      </div>
    </div>
  );
}