'use client';

import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import styles from './Toast.module.css';

export type ToastType = 'success' | 'error';

interface ToastProps {
  open: boolean;
  type: ToastType;
  message: string;
  onClose: () => void;
}

export default function Toast({
  open,
  type,
  message,
  onClose,
}: ToastProps) {
  if (!open) return null;

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.toast} ${styles[type]}`}>
        <div className={styles.iconWrap}>
          {type === 'success' ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
        </div>

        <p className={styles.message}>{message}</p>

        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Fechar aviso"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}