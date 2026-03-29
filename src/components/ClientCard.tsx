'use client';

import { Client, ClientUpdateData } from '@/types/client';
import {
  Copy,
  ExternalLink,
  MessageCircle,
  MoreVertical,
  Edit,
  Trash2,
  Sparkles,
  ShoppingBag,
  Clock3,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import styles from './ClientCard.module.css';
import {
  needsAttention,
  getAttentionReason,
  getLastContactLabel,
  getContactRecencyLabel,
} from '@/services/clientLogic';
import { getClientProfile } from '@/services/autoScore';

interface ClientCardProps {
  client: Client;
  onMarkContact: (clientId: string) => void;
  onEdit: (client: Client) => void;
  onDelete: (clientId: string) => void;
  onUpdate: (clientId: string, data: ClientUpdateData) => void;
  onRegisterSale: (client: Client) => void;
  onGenerateAIReply: (client: Client) => void;
}

const STATUS_LABELS: Record<string, string> = {
  novo: 'Novo',
  lead: 'Lead',
  em_contato: 'Em contato',
  aguardando: 'Aguardando',
  cliente: 'Cliente',
  vip: 'VIP',
  perdido: 'Perdido',
};

function getProfessionalProfileLabel(variant: string) {
  switch (variant) {
    case 'vip':
      return 'VIP';
    case 'loyal':
      return 'Bom comprador';
    case 'hot':
      return 'Alta chance';
    case 'warm':
      return 'Pode evoluir';
    default:
      return 'Ainda frio';
  }
}

export default function ClientCard({
  client,
  onMarkContact,
  onEdit,
  onDelete,
  onRegisterSale,
  onGenerateAIReply,
}: ClientCardProps) {
  const [showMenu, setShowMenu] = useState(false);
  const [copied, setCopied] = useState(false);

  const attention = needsAttention(client);
  const attentionReason = getAttentionReason(client);
  const profile = useMemo(() => getClientProfile(client), [client]);

  useEffect(() => {
    if (!showMenu) return;

    const handleClickOutside = () => {
      setShowMenu(false);
    };

    const timeout = setTimeout(() => {
      document.addEventListener('click', handleClickOutside);
    }, 0);

    return () => {
      clearTimeout(timeout);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [showMenu]);

  const formatWhatsApp = (phone: string | null) => {
    if (!phone) return 'Sem WhatsApp';

    const cleaned = phone.replace(/\D/g, '');

    if (cleaned.length === 13 && cleaned.startsWith('55')) {
      const local = cleaned.slice(2);
      return `(${local.substring(0, 2)}) ${local.substring(2, 7)}-${local.substring(7)}`;
    }

    if (cleaned.length === 11) {
      return `(${cleaned.substring(0, 2)}) ${cleaned.substring(2, 7)}-${cleaned.substring(7)}`;
    }

    return phone;
  };

  const getWhatsAppLink = (phone: string | null, name: string | null) => {
    if (!phone) return '#';

    const cleaned = phone.replace(/\D/g, '');
    const normalized = cleaned.startsWith('55') ? cleaned : `55${cleaned}`;
    const firstName = (name || '').trim().split(' ')[0];
    const text = encodeURIComponent(
      firstName ? `Oi, ${firstName}! Tudo bem?` : 'Oi! Tudo bem?'
    );

    return `https://wa.me/${normalized}?text=${text}`;
  };

  const copyToClipboard = async (text: string) => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const handleOpenWhatsApp = () => {
    const url = getWhatsAppLink(client.whatsapp, client.name);

    if (url !== '#') {
      window.open(url, '_blank', 'noopener,noreferrer');
      onMarkContact(client.id);
    }
  };

  const cardClass = [
    styles.card,
    client.status === 'perdido' ? styles.cardLost : '',
    client.status === 'vip' ? styles.cardVip : '',
    attention ? styles.cardAttention : '',
  ]
    .filter(Boolean)
    .join(' ');

  const contactRecencyLabel = useMemo(
    () => getContactRecencyLabel(client),
    [client]
  );

  const purchaseCount = client.purchase_count || 0;
  const professionalProfileLabel = getProfessionalProfileLabel(profile.variant);

  return (
    <div className={cardClass}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitleRow}>
          <div className={styles.nameBlock}>
            <h3 className={styles.clientName}>
              {attention && (
                <span
                  className={styles.attentionDot}
                  title="Cliente precisa de atenção"
                >
                  ●
                </span>
              )}
              {client.name || 'Sem nome'}
            </h3>

            <div className={styles.contactHint}>{contactRecencyLabel}</div>
          </div>

          <div className={styles.menuContainer}>
            <button
              type="button"
              className={styles.menuButton}
              onClick={(e) => {
                e.stopPropagation();
                setShowMenu(!showMenu);
              }}
              aria-label="Menu"
            >
              <MoreVertical size={18} />
            </button>

            {showMenu && (
              <div
                className={styles.dropdown}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  className={styles.dropdownItem}
                  onClick={() => {
                    onEdit(client);
                    setShowMenu(false);
                  }}
                >
                  <Edit size={16} />
                  Editar
                </button>

                <button
                  type="button"
                  className={`${styles.dropdownItem} ${styles.dropdownItemDanger}`}
                  onClick={() => {
                    onDelete(client.id);
                    setShowMenu(false);
                  }}
                >
                  <Trash2 size={16} />
                  Excluir
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={styles.badges}>
          <span className={`${styles.badge} ${styles[`badge-${client.status}`]}`}>
            {STATUS_LABELS[client.status]}
          </span>

          {attention && <span className={styles.badgeAttention}>Atenção</span>}

          <span
            className={`${styles.profileBadge} ${styles[`profile-${profile.variant}`]}`}
          >
            {professionalProfileLabel}
          </span>
        </div>

        {attentionReason && (
          <div className={styles.attentionReason}>{attentionReason}</div>
        )}
      </div>

      <div className={styles.cardBody}>
        <div className={styles.whatsappRow}>
          <div className={styles.whatsappInfo}>
            <MessageCircle size={16} className={styles.icon} />
            <span className={styles.whatsappNumber}>
              {formatWhatsApp(client.whatsapp)}
            </span>
          </div>

          {!!client.whatsapp && (
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => copyToClipboard(client.whatsapp || '')}
              aria-label="Copiar WhatsApp"
              title={copied ? 'Copiado!' : 'Copiar número'}
            >
              <Copy size={16} />
            </button>
          )}
        </div>

        <div className={styles.metrics}>
          <div className={styles.metric}>
            <span className={styles.metricLabel}>
              <ShoppingBag size={14} />
              Compras
            </span>
            <span className={styles.metricValue}>
              {purchaseCount} compra{purchaseCount === 1 ? '' : 's'}
            </span>
          </div>

          <div className={styles.metric}>
            <span className={styles.metricLabel}>
              <Clock3 size={14} />
              Último contato
            </span>
            <span className={styles.metricValue}>
              {getLastContactLabel(client)}
            </span>
          </div>
        </div>

        {client.notes && (
          <div className={styles.notes}>
            <p>{client.notes}</p>
          </div>
        )}
      </div>

      <div className={styles.cardFooter}>
        <div className={styles.footerRowPrimary}>
          <button
            type="button"
            className={styles.buttonPrimary}
            onClick={handleOpenWhatsApp}
            disabled={!client.whatsapp}
            title={!client.whatsapp ? 'Cliente sem WhatsApp cadastrado' : 'Abrir conversa no WhatsApp'}
          >
            <ExternalLink size={16} />
            Abrir WhatsApp
          </button>

          <button
            type="button"
            className={styles.buttonAI}
            onClick={() => onGenerateAIReply(client)}
          >
            <Sparkles size={16} />
            IA
          </button>
        </div>

        <div className={styles.footerRowSecondary}>
          <button
            type="button"
            className={styles.buttonSecondary}
            onClick={() => onMarkContact(client.id)}
          >
            Registrar contato
          </button>

          <button
            type="button"
            className={styles.buttonSecondary}
            onClick={() => onRegisterSale(client)}
            title="Registrar venda"
          >
            Registrar venda
          </button>
        </div>
      </div>
    </div>
  );
}