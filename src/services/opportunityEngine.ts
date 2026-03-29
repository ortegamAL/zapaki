import { Client } from '@/types/client';
import { calculateAutoScore, getClientProfile } from './autoScore';

export interface OpportunityBuckets {
  hot: Client[];
  recurring: Client[];
  reactivate: Client[];
}

function getDaysSince(dateStr?: string | null): number {
  if (!dateStr) return Infinity;

  const parsed = new Date(dateStr).getTime();
  if (Number.isNaN(parsed)) return Infinity;

  return (Date.now() - parsed) / (1000 * 60 * 60 * 24);
}

export function getOpportunityBuckets(clients: Client[]): OpportunityBuckets {
  const validClients = clients.filter((client) => client.status !== 'perdido');

  const hot = validClients.filter((client) => {
    const auto = calculateAutoScore(client);
    const profile = getClientProfile(client);

    return (
      auto.score >= 60 ||
      profile.variant === 'hot' ||
      profile.variant === 'vip'
    );
  });

  const recurring = validClients.filter((client) => {
    const purchases = client.purchase_count || 0;
    const spent = client.total_spent || 0;
    const profile = getClientProfile(client);

    return purchases >= 2 || spent >= 700 || profile.variant === 'loyal';
  });

  const reactivate = validClients.filter((client) => {
    const days = getDaysSince(client.last_contact);

    return (
      (!!client.last_contact && days >= 5) ||
      client.status === 'aguardando'
    );
  });

  return {
    hot,
    recurring,
    reactivate,
  };
}