'use client';

import { useEffect, useState } from 'react';
import { Client, SaleData } from '@/types/client';
import { X, DollarSign, Package, FileText } from 'lucide-react';
import styles from './SaleModal.module.css';

interface SaleModalProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (saleData: SaleData) => Promise<void> | void;
}

export default function SaleModal({
  client,
  isOpen,
  onClose,
  onSave,
}: SaleModalProps) {
  const [productName, setProductName] = useState('');
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setProductName('');
      setAmount('');
      setNotes('');
      setSaving(false);
    }
  }, [isOpen, client]);

  if (!isOpen || !client) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const parsedAmount = Number(
      amount.replace(/\./g, '').replace(',', '.').trim()
    );

    if (!parsedAmount || Number.isNaN(parsedAmount) || parsedAmount <= 0) return;

    setSaving(true);

    try {
      await onSave({
        productName: productName.trim(),
        amount: parsedAmount,
        notes: notes.trim(),
      });

      onClose();
    } catch (error) {
      console.error('Erro ao salvar venda:', error);
    } finally {
      setSaving(false);
    }
  };

  const historyText = `${client.purchase_count || 0} compra${
    (client.purchase_count || 0) === 1 ? '' : 's'
  } • R$ ${(client.total_spent || 0).toFixed(2).replace('.', ',')}`;

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div>
            <h2 className={styles.title}>Registrar venda</h2>
            <p className={styles.subtitle}>
              Atualize o histórico de compras de <strong>{client.name}</strong>.
            </p>
          </div>

          <button type="button" className={styles.closeButton} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className={styles.clientCard}>
          <div className={styles.clientName}>{client.name}</div>
          <div className={styles.clientMeta}>Histórico atual: {historyText}</div>
        </div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>
              <Package size={16} />
              Produto / serviço <span className={styles.optional}>(opcional)</span>
            </span>
            <input
              type="text"
              className={styles.input}
              placeholder="Ex: Bolsa couro, consultoria, combo..."
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <DollarSign size={16} />
              Valor da venda
            </span>
            <input
              type="text"
              className={styles.input}
              placeholder="Ex: 350 ou 1.250,90"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>
              <FileText size={16} />
              Observação da venda
            </span>
            <textarea
              className={styles.textarea}
              placeholder="Ex: Cliente escolheu pagamento no Pix, pediu entrega sexta, demonstrou interesse em..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={4}
            />
          </label>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={onClose}
              disabled={saving}
            >
              Cancelar
            </button>

            <button type="submit" className={styles.saveButton} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar venda'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}