import { Client } from '@/types/client';

export function getHoursSinceLastContact(client: Client): number {
  if (!client.last_contact) return Infinity;

  const diff = Date.now() - new Date(client.last_contact).getTime();
  return diff / (1000 * 60 * 60);
}

export function getDaysSinceLastContact(client: Client): number {
  const hours = getHoursSinceLastContact(client);
  if (!Number.isFinite(hours)) return Infinity;
  return hours / 24;
}

export function hasNoContact(client: Client): boolean {
  return !client.last_contact;
}

export function isWaiting(client: Client): boolean {
  return client.status === 'aguardando';
}

export function isLost(client: Client): boolean {
  return client.status === 'perdido';
}

export function isCustomer(client: Client): boolean {
  return client.status === 'cliente';
}

export function isVip(client: Client): boolean {
  return client.status === 'vip' || (client.total_spent || 0) >= 1000;
}

export function needsAttention(client: Client): boolean {
  if (isLost(client)) return false;
  if (isWaiting(client)) return true;
  if (hasNoContact(client)) return true;

  return getHoursSinceLastContact(client) > 48;
}

export function isForgotten(client: Client): boolean {
  if (isLost(client)) return false;
  if (!client.last_contact) return false;

  return getDaysSinceLastContact(client) >= 30;
}

export function isReactivationCandidate(client: Client): boolean {
  if (isLost(client) || isCustomer(client)) return false;
  return getDaysSinceLastContact(client) >= 7;
}

export function isRecurringOpportunity(client: Client): boolean {
  const purchases = client.purchase_count || 0;
  if (purchases < 2 || !client.last_purchase_date) return false;

  const daysSincePurchase =
    (Date.now() - new Date(client.last_purchase_date).getTime()) /
    (1000 * 60 * 60 * 24);

  return daysSincePurchase >= 20 && daysSincePurchase <= 90;
}

export function isHotOpportunity(client: Client): boolean {
  if (isLost(client) || isCustomer(client)) return false;
  return (client.score || 0) >= 70;
}

export function getAttentionReason(client: Client): string | null {
  if (isWaiting(client)) return 'Aguardando resposta';
  if (hasNoContact(client)) return 'Sem contato ainda';

  const hours = getHoursSinceLastContact(client);

  if (hours > 48) {
    const days = Math.floor(hours / 24);
    return days <= 1 ? 'Mais de 48h sem contato' : `${days} dias sem contato`;
  }

  return null;
}

export function getLastContactLabel(client: Client): string {
  if (!client.last_contact) return 'Nunca falou';

  const hours = getHoursSinceLastContact(client);

  if (hours < 24) return 'Hoje';

  const days = Math.floor(hours / 24);

  if (days === 1) return 'Ontem';
  if (days < 7) return `${days} dias atrás`;
  if (days < 30) return `${Math.floor(days / 7)} semana(s) atrás`;

  return new Date(client.last_contact).toLocaleDateString('pt-BR');
}

export function getContactRecencyLabel(client: Client): string {
  if (!client.last_contact) return 'Sem contato ainda';

  const hours = getHoursSinceLastContact(client);

  if (hours < 24) return 'Contato hoje';

  const days = Math.floor(hours / 24);

  if (days === 1) return '1 dia sem contato';
  return `${days} dias sem contato`;
}

export function getInterestLabel(score: number | null): string {
  if (score === null || score === undefined) return 'Não definido';
  if (score >= 80) return 'Muito alto';
  if (score >= 60) return 'Alto';
  if (score >= 40) return 'Médio';
  if (score >= 20) return 'Baixo';
  return 'Muito baixo';
}