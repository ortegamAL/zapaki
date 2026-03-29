'use client';

import { Client } from '@/types/client';
import { TrendingUp, Calendar, DollarSign, Sparkles } from 'lucide-react';
import styles from './OpportunityCard.module.css';
import { getDaysSinceLastContact } from '@/services/clientLogic';
import {
  calculateAutoScore,
  getEffectiveClientScore,
  getTemperatureVariant,
} from '@/services/autoScore';

interface OpportunityCardProps {
  client: Client;
  onClick: () => void;
}

export default function OpportunityCard({
  client,
  onClick,
}: OpportunityCardProps) {
  const rawDays = getDaysSinceLastContact(client);
  const days = Number.isFinite(rawDays) ? Math.ceil(rawDays) : null;

  const auto = calculateAutoScore(client);
  const effectiveScore = getEffectiveClientScore(client);
  const temperature = getTemperatureVariant(effectiveScore);

  const tempLabel =
    temperature === 'hot'
      ? 'Muito quente'
      : temperature === 'warm'
      ? 'Quente'
      : temperature === 'mild'
      ? 'Morno'
      : 'Frio';

  return (
    <div className={styles.card} onClick={onClick}>
      <div className={styles.header}>
        <div className={styles.icon}>
          <TrendingUp size={18} />
        </div>

        <div className={styles.headerInfo}>
          <h3 className={styles.name}>{client.name || 'Sem nome'}</h3>
          <span className={styles.tag}>{client.tag || 'Prospect'}</span>
        </div>

        <div className={styles.sparkle}>
          <Sparkles size={16} />
        </div>
      </div>

      <div className={styles.details}>
        {days !== null && (
          <div className={styles.detail}>
            <Calendar size={14} />
            <span>{days} dias sem contato</span>
          </div>
        )}

        {client.purchase_count > 0 && (
          <div className={styles.detail}>
            <DollarSign size={14} />
            <span>
              {client.purchase_count} compra
              {client.purchase_count > 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      <div className={styles.scoreBox}>
        <span
          className={`${styles.scoreBadge} ${
            styles[`scoreBadge-${temperature}`]
          }`}
        >
          {tempLabel}
        </span>

        <span className={styles.scoreValue}>
          {effectiveScore}/100
        </span>
      </div>

      {client.notes && <p className={styles.notes}>{client.notes}</p>}

      {!client.notes && auto.reasons[0] && (
        <p className={styles.notes}>{auto.reasons[0]}</p>
      )}

      <div className={styles.footer}>
        <button type="button" className={styles.actionButton}>
          Gerar ação
        </button>
      </div>
    </div>
  );
}