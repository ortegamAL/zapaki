'use client';

import { useMemo, useState } from 'react';
import { Client } from '@/types/client';
import {
  X,
  Sparkles,
  Copy,
  ExternalLink,
  RefreshCw,
  Check,
  MessageCircle,
} from 'lucide-react';
import styles from './AIReplyModal.module.css';

interface Props {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
}

const TEMPLATES = [
  (name: string) =>
    `Oi ${name}, tudo bem? Vi seu interesse e queria te ajudar a avançar nisso hoje 👀`,
  (name: string) =>
    `Oi ${name}, tudo certo? Passei para retomar seu atendimento e te mostrar o melhor caminho para isso.`,
  (name: string) =>
    `Oi ${name}, tudo bem? Não queria deixar isso esfriar, então resolvi te chamar agora para te ajudar.`,
  (name: string) =>
    `Oi ${name}, tudo certo? Se ainda fizer sentido para você, posso te ajudar a avançar nisso hoje de forma mais rápida.`,
  (name: string) =>
    `Oi ${name}, tudo bem? Quero te ajudar a resolver isso hoje de um jeito simples e direto.`,
];

export default function AIReplyModal({
  client,
  isOpen,
  onClose,
}: Props) {
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [templateIndex, setTemplateIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const firstName = useMemo(
    () => ((client?.name || '').split(' ')[0] || 'cliente').trim(),
    [client]
  );

  if (!isOpen || !client) return null;

  const generate = async (nextIndex?: number) => {
    setLoading(true);
    setCopied(false);

    const index =
      typeof nextIndex === 'number'
        ? nextIndex
        : templateIndex % TEMPLATES.length;

    setTimeout(() => {
      setReply(TEMPLATES[index](firstName));
      setLoading(false);
    }, 300);
  };

  const handleFirstGenerate = async () => {
    setTemplateIndex(0);
    await generate(0);
  };

  const handleRegenerate = async () => {
    const next = (templateIndex + 1) % TEMPLATES.length;
    setTemplateIndex(next);
    await generate(next);
  };

  const copy = async () => {
    if (!reply) return;
    await navigator.clipboard.writeText(reply);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const getWhatsApp = () => {
    if (!client.whatsapp || !reply) return '#';

    const clean = client.whatsapp.replace(/\D/g, '');
    const number = clean.startsWith('55') ? clean : `55${clean}`;
    const text = encodeURIComponent(reply);

    return `https://wa.me/${number}?text=${text}`;
  };

  return (
    <div className={styles.backdrop}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.titleBlock}>
            <div className={styles.titleRow}>
              <Sparkles size={18} />
              <h2>Mensagem pronta para vender</h2>
            </div>
            <p className={styles.subtitle}>
              Gere uma abordagem rápida para {client.name}.
            </p>
          </div>

          <button onClick={onClose} type="button" className={styles.iconButton}>
            <X size={18} />
          </button>
        </div>

        <div className={styles.clientCard}>
          <div className={styles.clientName}>{client.name}</div>
          <div className={styles.clientMeta}>
            {client.status} • {client.purchase_count || 0} compra
            {(client.purchase_count || 0) === 1 ? '' : 's'}
          </div>
        </div>

        <div className={styles.body}>
          {!reply && !loading && (
            <button className={styles.generate} onClick={handleFirstGenerate} type="button">
              <Sparkles size={16} />
              Gerar mensagem
            </button>
          )}

          {loading && <p className={styles.loadingText}>Montando abordagem...</p>}

          {reply && !loading && (
            <>
              <div className={styles.previewHeader}>
                <MessageCircle size={14} />
                <span>Mensagem sugerida</span>
              </div>

              <div className={styles.box}>{reply}</div>

              <div className={styles.actions}>
                <button onClick={copy} className={styles.copy} type="button">
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  {copied ? 'Copiado' : 'Copiar'}
                </button>

                <button onClick={handleRegenerate} className={styles.regenerate} type="button">
                  <RefreshCw size={16} />
                  Gerar outra
                </button>

                <a
                  href={getWhatsApp()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.whatsapp}
                >
                  <ExternalLink size={16} />
                  Abrir WhatsApp
                </a>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}