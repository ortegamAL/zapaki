'use client';

import { Client } from '@/types/client';
import { MessageCircle, Repeat, ArrowRight } from 'lucide-react';
import styles from './NextActionsPanel.module.css';

interface Props {
  clients: Client[];
  onGenerateAIReply?: (client: Client) => void;
  onOpenAttention?: () => void;
}

export default function NextActionsPanel({
  clients,
  onGenerateAIReply,
  onOpenAttention,
}: Props) {
  if (!clients || clients.length === 0) return null;

  const noContact = clients.filter((c) => !c.last_contact);
  const inactive = clients.filter((c) => !!c.last_contact);

  const primary = noContact[0] || null;
  const secondary = inactive[0] || null;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>O que fazer agora</h2>
        <p>Ações diretas para gerar vendas agora</p>
      </div>

      <div className={styles.list}>
        {primary && (
          <div className={styles.item}>
            <div className={styles.info}>
              <span className={styles.badge}>prioridade</span>
              <h3>
                Falar com <strong>{primary.name}</strong>
              </h3>
              <p>Sem contato inicial — maior chance de resposta</p>
            </div>

            <button
              type="button"
              className={styles.action}
              onClick={() => onGenerateAIReply?.(primary)}
              disabled={!onGenerateAIReply}
            >
              <MessageCircle size={16} />
              Gerar mensagem
            </button>
          </div>
        )}

        {secondary && (
          <div className={styles.itemSecondary}>
            <div className={styles.info}>
              <span className={styles.badgeSoft}>reativar</span>
              <h3>
                Retomar <strong>{secondary.name}</strong>
              </h3>
              <p>Cliente parado — pode virar venda agora</p>
            </div>

            <button
              type="button"
              className={styles.actionSecondary}
              onClick={() => onGenerateAIReply?.(secondary)}
              disabled={!onGenerateAIReply}
            >
              <Repeat size={16} />
              Reativar
            </button>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.viewAll}
          onClick={() => onOpenAttention?.()}
          disabled={!onOpenAttention}
        >
          Ver lista completa
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}