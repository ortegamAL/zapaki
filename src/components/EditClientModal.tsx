'use client';

import { useEffect, useMemo, useState } from 'react';
import { X, UserRound, MessageCircle, Tag, FileText, BarChart3 } from 'lucide-react';
import { Client, ClientStatus, ClientUpdateData } from '@/types/client';
import styles from './EditClientModal.module.css';

interface EditClientModalProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (clientId: string, data: ClientUpdateData) => Promise<void> | void;
}

const STATUS_OPTIONS: { value: ClientStatus; label: string }[] = [
  { value: 'novo', label: 'Novo' },
  { value: 'lead', label: 'Lead' },
  { value: 'em_contato', label: 'Em contato' },
  { value: 'aguardando', label: 'Aguardando' },
  { value: 'cliente', label: 'Cliente' },
  { value: 'vip', label: 'VIP' },
  { value: 'perdido', label: 'Perdido' },
];

function normalizeWhatsApp(v: string) {
  return v.replace(/\D/g, '').trim();
}

function toNullIfEmpty(v?: string | null) {
  const t = (v ?? '').trim();
  return t ? t : null;
}

export default function EditClientModal({
  client,
  isOpen,
  onClose,
  onUpdate,
}: EditClientModalProps) {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [status, setStatus] = useState<ClientStatus>('novo');
  const [tag, setTag] = useState('');
  const [notes, setNotes] = useState('');
  const [score, setScore] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!client || !isOpen) return;

    setName(client.name || '');
    setWhatsapp(client.whatsapp || '');
    setStatus(client.status);
    setTag(client.tag || '');
    setNotes(client.notes || '');
    setScore(client.score !== null && client.score !== undefined ? String(client.score) : '');
    setError('');
    setSaving(false);
  }, [client, isOpen]);

  const whatsappPreview = useMemo(() => {
    const digits = normalizeWhatsApp(whatsapp);

    if (!digits) return '';

    const local = digits.startsWith('55') && digits.length > 11 ? digits.slice(2) : digits;

    if (local.length === 11) {
      return `(${local.slice(0, 2)}) ${local.slice(2, 7)}-${local.slice(7)}`;
    }

    if (local.length === 10) {
      return `(${local.slice(0, 2)}) ${local.slice(2, 6)}-${local.slice(6)}`;
    }

    return digits;
  }, [whatsapp]);

  if (!isOpen || !client) return null;

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedName = name.trim();
    const normalizedPhone = normalizeWhatsApp(whatsapp);

    if (!trimmedName) {
      setError('Nome é obrigatório.');
      return;
    }

    if (!normalizedPhone || normalizedPhone.length < 10 || normalizedPhone.length > 13) {
      setError('Informe um WhatsApp válido com DDD.');
      return;
    }

    let parsedScore: number | null = null;
    if (score.trim()) {
      const n = Number(score);
      if (Number.isNaN(n) || n < 0 || n > 100) {
        setError('O interesse deve ficar entre 0 e 100.');
        return;
      }
      parsedScore = Math.round(n);
    }

    try {
      setSaving(true);

      await onUpdate(client.id, {
        name: trimmedName,
        whatsapp: normalizedPhone,
        status,
        tag: toNullIfEmpty(tag),
        notes: toNullIfEmpty(notes),
        score: parsedScore,
      });

      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.backdrop} onClick={handleBackdropClick}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <div className={styles.headerTitle}>
            <div className={styles.iconWrap}>
              <UserRound size={20} />
            </div>

            <div>
              <h2 className={styles.modalTitle}>Editar cliente</h2>
              <p className={styles.modalSubtitle}>
                Atualize os dados e o estágio atual do atendimento.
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

        <form onSubmit={handleSubmit}>
          <div className={styles.modalBody}>
            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="edit-name">
                  Nome
                </label>

                <div className={styles.inputWrap}>
                  <UserRound size={16} className={styles.inputIcon} />
                  <input
                    id="edit-name"
                    className={styles.input}
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Maria Oliveira"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="edit-whatsapp">
                  WhatsApp
                </label>

                <div className={styles.inputWrap}>
                  <MessageCircle size={16} className={styles.inputIcon} />
                  <input
                    id="edit-whatsapp"
                    className={styles.input}
                    type="tel"
                    inputMode="numeric"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="Ex: 11999999999"
                  />
                </div>

                {whatsappPreview && (
                  <span className={styles.helperText}>Prévia: {whatsappPreview}</span>
                )}
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="edit-status">
                  Status
                </label>

                <select
                  id="edit-status"
                  className={styles.select}
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ClientStatus)}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="edit-tag">
                  Tag
                </label>

                <div className={styles.inputWrap}>
                  <Tag size={16} className={styles.inputIcon} />
                  <input
                    id="edit-tag"
                    className={styles.input}
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="Ex: Premium, Retorno, Indicação"
                  />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label} htmlFor="edit-score">
                  Interesse (0 a 100)
                </label>

                <div className={styles.inputWrap}>
                  <BarChart3 size={16} className={styles.inputIcon} />
                  <input
                    id="edit-score"
                    className={styles.input}
                    type="number"
                    min="0"
                    max="100"
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    placeholder="Ex: 80"
                  />
                </div>
              </div>

              <div className={`${styles.formGroup} ${styles.formGroupFull}`}>
                <label className={styles.label} htmlFor="edit-notes">
                  Observações
                </label>

                <div className={styles.textareaWrap}>
                  <FileText size={16} className={styles.textareaIcon} />
                  <textarea
                    id="edit-notes"
                    className={styles.textarea}
                    rows={4}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Ex: Gostou do modelo preto, pediu retorno amanhã, prefere tamanho 35..."
                  />
                </div>
              </div>
            </div>

            {error && <div className={styles.errorBox}>{error}</div>}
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
              type="submit"
              className={styles.primaryButton}
              disabled={saving}
            >
              {saving ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}