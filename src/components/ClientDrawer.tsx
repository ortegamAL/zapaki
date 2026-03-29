'use client';

import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { Client, ClientFormData, ClientStatus, ClientUpdateData } from '@/types/client';
import styles from './ClientDrawer.module.css';

type Mode = 'create' | 'edit';

interface ClientDrawerProps {
  isOpen: boolean;
  mode: Mode;
  client: Client | null;

  onClose: () => void;

  // create
  onCreate: (data: ClientFormData) => Promise<void> | void;

  // edit
  onUpdate: (clientId: string, data: ClientUpdateData) => Promise<void> | void;
}

const STATUS_OPTIONS: { value: ClientStatus; label: string }[] = [
  { value: 'novo', label: 'Novo' },
  { value: 'lead', label: 'Lead' },
  { value: 'em_contato', label: 'Em Contato' },
  { value: 'aguardando', label: 'Aguardando' },
  { value: 'cliente', label: 'Cliente' },
  { value: 'vip', label: 'VIP' },
  { value: 'perdido', label: 'Perdido' },
];

export default function ClientDrawer({
  isOpen,
  mode,
  client,
  onClose,
  onCreate,
  onUpdate,
}: ClientDrawerProps) {
  const [form, setForm] = useState<ClientFormData>({
    name: '',
    whatsapp: '',
    status: 'novo',
    tag: '',
    notes: '',
    score: null,
  });

  const [editForm, setEditForm] = useState<ClientUpdateData>({
    status: 'novo',
    tag: null,
    notes: null,
    score: null,
  });

  const [errors, setErrors] = useState<{ name?: string; whatsapp?: string }>({});

  const title = useMemo(() => (mode === 'create' ? 'Novo cliente' : 'Editar cliente'), [mode]);

  // trava scroll quando abre
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // carrega dados quando troca modo/cliente
  useEffect(() => {
    if (!isOpen) return;

    if (mode === 'create') {
      setForm({
        name: '',
        whatsapp: '',
        status: 'novo',
        tag: '',
        notes: '',
        score: null,
      });
      setErrors({});
      return;
    }

    if (mode === 'edit' && client) {
      setEditForm({
        status: client.status,
        tag: client.tag,
        notes: client.notes,
        score: client.score,
      });
      setErrors({});
    }
  }, [isOpen, mode, client]);

  if (!isOpen) return null;

  const closeIfBackdrop = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (mode === 'create') {
      const newErrors: { name?: string; whatsapp?: string } = {};
      if (!form.name?.trim()) newErrors.name = 'Nome é obrigatório';
      if (!form.whatsapp?.trim()) newErrors.whatsapp = 'WhatsApp é obrigatório';

      if (Object.keys(newErrors).length) {
        setErrors(newErrors);
        return;
      }

      await onCreate({
        ...form,
        name: form.name?.trim() || '',
        whatsapp: form.whatsapp?.trim() || '',
        tag: form.tag?.trim() || '',
        notes: form.notes?.trim() || '',
      });

      onClose();
      return;
    }

    if (mode === 'edit' && client) {
      await onUpdate(client.id, {
        status: editForm.status,
        score: editForm.score ?? null,
        tag: typeof editForm.tag === 'string' ? editForm.tag.trim() : null,
        notes: typeof editForm.notes === 'string' ? editForm.notes.trim() : null,
      });

      onClose();
    }
  };

  return (
    <div className={styles.backdrop} onClick={closeIfBackdrop}>
      <aside className={styles.drawer}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>{title}</h2>
            {mode === 'edit' && client && (
              <p className={styles.subtitle}>
                {client.name} • {client.whatsapp}
              </p>
            )}
          </div>

          <button className={styles.closeBtn} onClick={onClose} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          {mode === 'create' ? (
            <>
              <div className={styles.grid}>
                <div className={styles.field}>
                  <label className={styles.label}>Nome *</label>
                  <input
                    className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                    value={form.name || ''}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, name: e.target.value }));
                      if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder="Ex: João Silva"
                  />
                  {errors.name && <span className={styles.error}>{errors.name}</span>}
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>WhatsApp *</label>
                  <input
                    className={`${styles.input} ${errors.whatsapp ? styles.inputError : ''}`}
                    value={form.whatsapp || ''}
                    onChange={(e) => {
                      setForm((p) => ({ ...p, whatsapp: e.target.value }));
                      if (errors.whatsapp) setErrors((p) => ({ ...p, whatsapp: undefined }));
                    }}
                    placeholder="Ex: 11999999999"
                  />
                  {errors.whatsapp && <span className={styles.error}>{errors.whatsapp}</span>}
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Status</label>
                  <select
                    className={styles.select}
                    value={form.status}
                    onChange={(e) => setForm((p) => ({ ...p, status: e.target.value as ClientStatus }))}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Tag</label>
                  <input
                    className={styles.input}
                    value={form.tag || ''}
                    onChange={(e) => setForm((p) => ({ ...p, tag: e.target.value }))}
                    placeholder="Ex: Premium, Urgente"
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Score (0-100)</label>
                  <input
                    className={styles.input}
                    type="number"
                    min="0"
                    max="100"
                    value={form.score ?? ''}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, score: e.target.value ? Number(e.target.value) : null }))
                    }
                    placeholder="0"
                  />
                </div>

                <div className={`${styles.field} ${styles.full}`}>
                  <label className={styles.label}>Observações</label>
                  <textarea
                    className={styles.textarea}
                    rows={4}
                    value={form.notes || ''}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Anotações sobre o cliente..."
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className={styles.grid}>
                <div className={styles.field}>
                  <label className={styles.label}>Status</label>
                  <select
                    className={styles.select}
                    value={editForm.status}
                    onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value as ClientStatus }))}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Tag</label>
                  <input
                    className={styles.input}
                    value={(editForm.tag as any) ?? ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, tag: e.target.value }))}
                    placeholder="Ex: Premium, Urgente"
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>Score (0-100)</label>
                  <input
                    className={styles.input}
                    type="number"
                    min="0"
                    max="100"
                    value={editForm.score ?? ''}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, score: e.target.value ? Number(e.target.value) : null }))
                    }
                    placeholder="0"
                  />
                </div>

                <div className={`${styles.field} ${styles.full}`}>
                  <label className={styles.label}>Observações</label>
                  <textarea
                    className={styles.textarea}
                    rows={5}
                    value={(editForm.notes as any) ?? ''}
                    onChange={(e) => setEditForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Anotações sobre o cliente..."
                  />
                </div>
              </div>
            </>
          )}

          <div className={styles.footer}>
            <button type="button" className={styles.btnGhost} onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className={styles.btnPrimary}>
              {mode === 'create' ? 'Salvar cliente' : 'Salvar alterações'}
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}
