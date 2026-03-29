'use client';

import { Inbox, MessageCircle, Sparkles, UserPlus } from 'lucide-react';
import styles from './EmptyDashboardState.module.css';

interface EmptyDashboardStateProps {
  onNewClient: () => void;
  onOpenWhatsApp: () => void;
}

export default function EmptyDashboardState({
  onNewClient,
  onOpenWhatsApp,
}: EmptyDashboardStateProps) {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <div className={styles.iconWrap}>
          <Inbox size={34} />
        </div>

        <div className={styles.heroContent}>
          <span className={styles.badge}>Primeiros passos</span>
          <h2 className={styles.title}>Seu dashboard ainda está vazio</h2>
          <p className={styles.description}>
            Comece cadastrando clientes para o ZapAki identificar oportunidades,
            contatos parados e próximos passos comerciais.
          </p>
        </div>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.primaryButton} onClick={onNewClient}>
          <UserPlus size={16} />
          Cadastrar primeiro cliente
        </button>

        <button type="button" className={styles.secondaryButton} onClick={onOpenWhatsApp}>
          <MessageCircle size={16} />
          Ver integração WhatsApp
        </button>
      </div>

      <div className={styles.grid}>
        <div className={styles.card}>
          <div className={styles.cardIcon}>
            <UserPlus size={18} />
          </div>
          <h3 className={styles.cardTitle}>1. Cadastre contatos</h3>
          <p className={styles.cardText}>
            Adicione nome, WhatsApp, interesse e observações para construir sua base.
          </p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardIcon}>
            <MessageCircle size={18} />
          </div>
          <h3 className={styles.cardTitle}>2. Registre contatos</h3>
          <p className={styles.cardText}>
            Marque quando respondeu alguém para o sistema entender quem está esfriando.
          </p>
        </div>

        <div className={styles.card}>
          <div className={styles.cardIcon}>
            <Sparkles size={18} />
          </div>
          <h3 className={styles.cardTitle}>3. Use a IA</h3>
          <p className={styles.cardText}>
            Gere mensagens, descubra prioridades e transforme organização em vendas.
          </p>
        </div>
      </div>
    </div>
  );
}