import { Client } from '@/types/client';
import { calculateAutoScore, getClientProfile } from './autoScore';
import { needsAttention } from './clientLogic';

export interface PriorityClient {
  client: Client;
  score: number;
  reason: string[];
}

function getDaysSince(dateStr?: string | null): number {
  if (!dateStr) return Infinity;

  const parsed = new Date(dateStr).getTime();
  if (Number.isNaN(parsed)) return Infinity;

  return (Date.now() - parsed) / (1000 * 60 * 60 * 24);
}

export function getPriorityClients(clients: Client[]): PriorityClient[] {
  return clients
    .filter((client) => client.status !== 'perdido')
    .map((client) => {
      const auto = calculateAutoScore(client);
      const profile = getClientProfile(client);
      const reasons: string[] = [];
      let priority = auto.score;

      const days = getDaysSince(client.last_contact);
      const totalSpent = client.total_spent || 0;
      const purchases = client.purchase_count || 0;

      if (!client.last_contact) {
        priority += 20;
        reasons.push('sem contato ainda');
      }

      if (client.status === 'aguardando') {
        priority += 24;
        reasons.push('aguardando resposta');
      }

      if (days > 2 && days <= 7) {
        priority += 10;
        reasons.push('está esfriando');
      }

      if (days > 7) {
        priority += 12;
        reasons.push('precisa de retomada');
      }

      if (purchases >= 2) {
        priority += 10;
        reasons.push('já compra com frequência');
      }

      if (totalSpent >= 700) {
        priority += 10;
        reasons.push('já gera bom valor');
      }

      if (profile.variant === 'vip') {
        priority += 12;
        reasons.push('cliente VIP');
      }

      if (needsAttention(client)) {
        priority += 8;
      }

      if (reasons.length === 0) {
        reasons.push('boa chance de avanço');
      }

      return {
        client,
        score: priority,
        reason: reasons,
      };
    })
    .sort((a, b) => b.score - a.score);
}