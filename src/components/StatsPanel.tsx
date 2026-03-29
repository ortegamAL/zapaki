'use client';

import { Client } from '@/types/client';
import { DollarSign, Users, AlertCircle, ShoppingBag } from 'lucide-react';
import styles from './StatsPanel.module.css';
import { needsAttention } from '@/services/clientLogic';

interface StatsPanelProps {
  clients: Client[];
}

function formatCurrency(value: number) {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  });
}

export default function StatsPanel({ clients }: StatsPanelProps) {
  const today = new Date().toDateString();

  const salesToday = clients.filter(
    (client) =>
      client.last_purchase_date &&
      new Date(client.last_purchase_date).toDateString() === today
  ).length;

  const totalClients = clients.length;
  const needAttention = clients.filter((client) => needsAttention(client)).length;
  const totalRevenue = clients.reduce((acc, client) => acc + (client.total_spent || 0), 0);

  const stats = [
    {
      title: 'VENDAS HOJE',
      value: salesToday.toString(),
      subtitle:
        salesToday === 0 ? 'nenhuma venda registrada hoje' : `${salesToday} venda${salesToday > 1 ? 's' : ''} hoje`,
      icon: ShoppingBag,
      color: 'green',
    },
    {
      title: 'CLIENTES',
      value: totalClients.toString(),
      subtitle: 'na base atual',
      icon: Users,
      color: 'blue',
    },
    {
      title: 'PRECISAM AÇÃO',
      value: needAttention.toString(),
      subtitle: 'pedindo contato agora',
      icon: AlertCircle,
      color: 'orange',
    },
    {
      title: 'VALOR ACUMULADO',
      value: formatCurrency(totalRevenue),
      subtitle: 'gerado pelos clientes cadastrados',
      icon: DollarSign,
      color: 'purple',
    },
  ];

  return (
    <div className={styles.grid}>
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div key={stat.title} className={styles.card}>
            <div className={styles.cardTop}>
              <span className={styles.label}>{stat.title}</span>
              <div className={`${styles.iconBox} ${styles[stat.color]}`}>
                <Icon size={18} />
              </div>
            </div>

            <div className={styles.value}>{stat.value}</div>
            <div className={styles.subtitle}>{stat.subtitle}</div>
          </div>
        );
      })}
    </div>
  );
}