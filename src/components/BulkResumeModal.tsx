'use client';

import { useMemo, useState } from 'react';
import { Client } from '@/types/client';
import { PlayCircle, X, ExternalLink, RefreshCw, Copy, Check } from 'lucide-react';
import styles from './BulkResumeModal.module.css';

interface BulkResumeModalProps {
  clients: Client[];
  isOpen: boolean;
  onClose: () => void;
}

const MESSAGE_TEMPLATES = [
  (name: string) =>
    `Oi ${name}, tudo bem? Passei para retomar seu atendimento e te ajudar a avançar nisso hoje.`,
  (name: string) =>
    `Oi ${name}, tudo certo? Não queria deixar isso esfriar, então resolvi te chamar agora.`,
  (name: string) =>
    `Oi ${name}, tudo bem? Se ainda fizer sentido para você, posso te ajudar a resolver isso hoje de forma simples.`,
  (name: string) =>
    `Oi ${name}, tudo certo? Vi aqui seu contato e achei um bom momento para retomar com você.`,
];

function getDaysSince(dateStr?: string | null): number {
  if (!dateStr) return Infinity;
  const parsed = new Date(dateStr).getTime();
  if (Number.isNaN(parsed)) return Infinity;
  return (Date.now() - parsed) / (1000 * 60 * 60 * 24);
}

function getResumeCandidates(clients: Client[]) {
  return clients
    .filter((client) => client.status !== 'perdido')
    .map((client) => {
      let score = 0;
      const days = getDaysSince(client.last_contact);

      if (client.status === 'aguardando') score += 30;
      if (!client.last_contact) score += 16;
      if (days >= 3 && days <= 10) score += 20;
      if (days > 10) score += 14;
      if ((client.purchase_count || 0) >= 1) score += 10;
      if ((client.total_spent || 0) >= 500) score += 10;

      return { client, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}

export default function BulkResumeModal({
  clients,
  isOpen,
  onClose,
}: BulkResumeModalProps) {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [templateIndex, setTemplateIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const candidates = useMemo(() => getResumeCandidates(clients).slice(0, 8), [clients]);

  const selectedClient =
    candidates.find((item) => item.client.id === selectedClientId)?.client ||
    candidates[0]?.client ||
    null;

  const currentMessage = useMemo(() => {
    if (!selectedClient) return '';
    const firstName = (selectedClient.name || '').split(' ')[0] || 'cliente';
    return MESSAGE_TEMPLATES[templateIndex % MESSAGE_TEMPLATES.length](firstName);
  }, [selectedClient, templateIndex]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!currentMessage) return;
    await navigator.clipboard.writeText(currentMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleNextMessage = () => {
    setTemplateIndex((prev) => (prev + 1) % MESSAGE_TEMPLATES.length);
    setCopied(false);
  };

  const getWhatsAppLink = (client: Client | null) => {
    if (!client?.whatsapp || !currentMessage) return '#';

    const cleaned = client.whatsapp.replace(/\D/g, '');
    const normalized = cleaned.startsWith('55') ? cleaned : `55${cleaned}`;
    const text = encodeURIComponent(currentMessage);

    return `https://wa.me/${normalized}?text=${text}`;
  };

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.titleRow}>
            <PlayCircle size={22} />
            <div>
              <h2>Retomar clientes parados</h2>
              <p>Escolha um contato para retomar com mensagem pronta.</p>
            </div>
          </div>

          <button type="button" className={styles.closeButton} onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {candidates.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>Nenhum cliente pedindo retomada agora</h3>
            <p>
              Continue registrando contatos e o ZapAki vai apontar quem merece
              ser retomado.
            </p>
          </div>
        ) : (
          <div className={styles.content}>
            <div className={styles.leftPanel}>
              <div className={styles.sectionTitle}>Sugestões de retomada</div>

              <div className={styles.clientList}>
                {candidates.map((item) => (
                  <button
                    key={item.client.id}
                    type="button"
                    className={`${styles.clientItem} ${
                      selectedClient?.id === item.client.id ? styles.clientItemActive : ''
                    }`}
                    onClick={() => {
                      setSelectedClientId(item.client.id);
                      setCopied(false);
                      setTemplateIndex(0);
                    }}
                  >
                    <strong>{item.client.name || 'Sem nome'}</strong>
                    <span>
                      {item.client.purchase_count || 0} compra
                      {(item.client.purchase_count || 0) === 1 ? '' : 's'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.rightPanel}>
              <div className={styles.sectionTitle}>Mensagem sugerida</div>

              {selectedClient && (
                <div className={styles.selectedCard}>
                  <div className={styles.selectedName}>{selectedClient.name}</div>
                  <div className={styles.selectedMeta}>
                    {selectedClient.purchase_count || 0} compra
                    {(selectedClient.purchase_count || 0) === 1 ? '' : 's'} •{' '}
                    {selectedClient.last_contact ? 'já teve contato' : 'sem contato ainda'}
                  </div>
                </div>
              )}

              <div className={styles.messageBox}>{currentMessage}</div>

              <div className={styles.actions}>
                <button type="button" className={styles.copyButton} onClick={handleCopy}>
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'Copiado' : 'Copiar'}
                </button>

                <button
                  type="button"
                  className={styles.regenerateButton}
                  onClick={handleNextMessage}
                >
                  <RefreshCw size={16} />
                  Outra versão
                </button>

                <a
                  className={styles.whatsappButton}
                  href={getWhatsAppLink(selectedClient)}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={16} />
                  Abrir WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}