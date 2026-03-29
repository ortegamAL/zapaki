import { Client } from '@/types/client';

export interface AutoScoreResult {
  score: number;
  label: 'Muito quente' | 'Quente' | 'Morno' | 'Frio';
  reasons: string[];
}

export type ClientProfileVariant = 'cold' | 'warm' | 'hot' | 'loyal' | 'vip';

export interface ClientProfileResult {
  label: string;
  emoji: string;
  variant: ClientProfileVariant;
}

function getDaysSince(dateStr?: string | null): number {
  if (!dateStr) return Infinity;

  const parsed = new Date(dateStr).getTime();
  if (Number.isNaN(parsed)) return Infinity;

  return (Date.now() - parsed) / (1000 * 60 * 60 * 24);
}

export function calculateAutoScore(client: Client): AutoScoreResult {
  let score = 0;
  const reasons: string[] = [];
  const days = getDaysSince(client.last_contact);

  if (client.status === 'aguardando') {
    score += 28;
    reasons.push('aguardando resposta');
  }

  if (!client.last_contact) {
    score += 18;
    reasons.push('sem contato inicial');
  } else if (days <= 2) {
    score += 18;
    reasons.push('contato recente');
  } else if (days <= 7) {
    score += 10;
    reasons.push('contato ainda aproveitável');
  } else if (days <= 21) {
    score += 4;
    reasons.push('contato esfriando');
  }

  if ((client.purchase_count || 0) >= 1) {
    score += 18;
    reasons.push('já comprou antes');
  }

  if ((client.purchase_count || 0) >= 2) {
    score += 10;
    reasons.push('potencial recorrente');
  }

  if ((client.total_spent || 0) >= 300) {
    score += 8;
    reasons.push('já gerou valor');
  }

  if ((client.total_spent || 0) >= 1000) {
    score += 14;
    reasons.push('alto valor acumulado');
  }

  if (client.status === 'vip') {
    score += 16;
    reasons.push('cliente VIP');
  }

  if (client.status === 'cliente') {
    score += 10;
    reasons.push('já é cliente');
  }

  if (
    client.status === 'lead' ||
    client.status === 'novo' ||
    client.status === 'em_contato'
  ) {
    score += 8;
  }

  if ((client.notes || '').trim()) {
    score += 4;
    reasons.push('tem contexto salvo');
  }

  if (client.status === 'perdido') {
    score -= 60;
    reasons.push('marcado como perdido');
  }

  const clamped = Math.max(0, Math.min(100, Math.round(score)));

  let label: AutoScoreResult['label'] = 'Frio';

  if (clamped >= 80) label = 'Muito quente';
  else if (clamped >= 60) label = 'Quente';
  else if (clamped >= 35) label = 'Morno';

  return {
    score: clamped,
    label,
    reasons,
  };
}

export function getEffectiveClientScore(client: Client): number {
  if (client.score !== null && client.score !== undefined) {
    return Math.max(0, Math.min(100, client.score));
  }

  return calculateAutoScore(client).score;
}

export function getTemperatureVariant(
  score: number
): 'hot' | 'warm' | 'mild' | 'cold' {
  if (score >= 80) return 'hot';
  if (score >= 60) return 'warm';
  if (score >= 35) return 'mild';
  return 'cold';
}

export function getClientProfile(client: Client): ClientProfileResult {
  const totalSpent = client.total_spent || 0;
  const purchaseCount = client.purchase_count || 0;
  const score = getEffectiveClientScore(client);

  if (client.status === 'vip' || totalSpent >= 2000 || purchaseCount >= 5) {
    return {
      label: 'Cliente VIP',
      emoji: '👑',
      variant: 'vip',
    };
  }

  if (purchaseCount >= 2 || totalSpent >= 700) {
    return {
      label: 'Bom comprador',
      emoji: '💰',
      variant: 'loyal',
    };
  }

  if (score >= 70) {
    return {
      label: 'Cliente quente',
      emoji: '🔥',
      variant: 'hot',
    };
  }

  if (score >= 40) {
    return {
      label: 'Pode evoluir',
      emoji: '⚡',
      variant: 'warm',
    };
  }

  return {
    label: 'Ainda frio',
    emoji: '🧊',
    variant: 'cold',
  };
}