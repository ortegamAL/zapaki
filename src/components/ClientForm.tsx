'use client';

import { useMemo, useState } from 'react';
import {
  UserRound,
  MessageCircle,
  Tag,
  FileText,
  BarChart3,
  Save,
} from 'lucide-react';
import { ClientFormData, ClientStatus } from '@/types/client';
import styles from './ClientForm.module.css';

interface ClientFormProps {
  onCreate: (data: ClientFormData) => void | Promise<void>;
  title?: string;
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

export default function ClientForm({
  onCreate,
  title = 'Cadastrar cliente',
}: ClientFormProps) {
  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [tag, setTag] = useState('');
  const [notes, setNotes] = useState('');
  const [score, setScore] = useState('');
  const [status, setStatus] = useState<ClientStatus>('novo');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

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

      await onCreate({
        name: trimmedName,
        whatsapp: normalizedPhone,
        tag: toNullIfEmpty(tag),
        notes: toNullIfEmpty(notes),
        score: parsedScore,
        status,
      });

      setName('');
      setWhatsapp('');
      setTag('');
      setNotes('');
      setScore('');
      setStatus('novo');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <div>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.subtitle}>
            Cadastre um contato e acompanhe o estágio dele no atendimento.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.grid}>
          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="client-name">
              Nome
            </label>

            <div className={styles.inputWrap}>
              <UserRound size={16} className={styles.inputIcon} />
              <input
                id="client-name"
                className={styles.input}
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Maria Oliveira"
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="client-whatsapp">
              WhatsApp
            </label>

            <div className={styles.inputWrap}>
              <MessageCircle size={16} className={styles.inputIcon} />
              <input
                id="client-whatsapp"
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
            <label className={styles.label} htmlFor="client-status">
              Status
            </label>

            <select
              id="client-status"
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
            <label className={styles.label} htmlFor="client-tag">
              Tag
            </label>

            <div className={styles.inputWrap}>
              <Tag size={16} className={styles.inputIcon} />
              <input
                id="client-tag"
                className={styles.input}
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="Ex: Premium, Retorno, Indicação"
              />
            </div>
          </div>

          <div className={styles.formGroup}>
            <label className={styles.label} htmlFor="client-score">
              Interesse (0 a 100)
            </label>

            <div className={styles.inputWrap}>
              <BarChart3 size={16} className={styles.inputIcon} />
              <input
                id="client-score"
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
            <label className={styles.label} htmlFor="client-notes">
              Observações
            </label>

            <div className={styles.textareaWrap}>
              <FileText size={16} className={styles.textareaIcon} />
              <textarea
                id="client-notes"
                className={styles.textarea}
                rows={5}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex: Gostou do modelo preto, pediu retorno amanhã, prefere tamanho 35, quer desconto no próximo contato..."
              />
            </div>
          </div>
        </div>

        {error && <div className={styles.errorBox}>{error}</div>}

        <div className={styles.footer}>
          <button
            type="submit"
            className={styles.primaryButton}
            disabled={saving}
          >
            <Save size={16} />
            {saving ? 'Salvando...' : 'Salvar cliente'}
          </button>
        </div>
      </form>
    </div>
  );
}