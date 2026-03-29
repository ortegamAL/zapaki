'use client';

import { X, MessageCircle, CheckCircle2, Smartphone, ShieldCheck } from 'lucide-react';
import styles from './WhatsAppConnectModal.module.css';

interface WhatsAppConnectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WhatsAppConnectModal({
  isOpen,
  onClose,
}: WhatsAppConnectModalProps) {
  if (!isOpen) return null;

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <div className={styles.headerTitle}>
            <div className={styles.iconWrap}>
              <MessageCircle size={22} />
            </div>
            <div>
              <h2 className={styles.modalTitle}>Conectar WhatsApp</h2>
              <p className={styles.modalSubtitle}>
                Prepare sua operação para integração com atendimento automatizado.
              </p>
            </div>
          </div>

          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Fechar"
            type="button"
          >
            <X size={20} />
          </button>
        </div>

        <div className={styles.modalBody}>
          <div className={styles.heroBox}>
            <div className={styles.heroBadge}>Em breve</div>
            <h3 className={styles.heroTitle}>Integração com WhatsApp em preparação</h3>
            <p className={styles.heroText}>
              O ZapAki já está pronto para organizar clientes, detectar oportunidades
              e sugerir respostas. A próxima etapa é conectar o WhatsApp para levar
              isso para um fluxo ainda mais automático.
            </p>
          </div>

          <div className={styles.features}>
            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>
                <Smartphone size={18} />
              </div>
              <div>
                <h4 className={styles.featureTitle}>Envio mais rápido</h4>
                <p className={styles.featureText}>
                  Abra conversas com contexto e reduza o tempo entre interesse e resposta.
                </p>
              </div>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>
                <CheckCircle2 size={18} />
              </div>
              <div>
                <h4 className={styles.featureTitle}>Follow-up organizado</h4>
                <p className={styles.featureText}>
                  Saiba quem está aguardando, quem esfriou e quem está pronto para comprar.
                </p>
              </div>
            </div>

            <div className={styles.featureCard}>
              <div className={styles.featureIcon}>
                <ShieldCheck size={18} />
              </div>
              <div>
                <h4 className={styles.featureTitle}>Fluxo mais seguro</h4>
                <p className={styles.featureText}>
                  Centralize sua operação comercial sem depender de memória ou planilhas.
                </p>
              </div>
            </div>
          </div>

          <div className={styles.infoBox}>
            <p className={styles.infoText}>
              Nesta etapa, você já pode usar o ZapAki para organizar clientes, gerar
              respostas com IA e registrar vendas. A integração direta com WhatsApp
              pode ser conectada depois, sem mudar sua base de clientes.
            </p>
          </div>
        </div>

        <div className={styles.modalFooter}>
          <button className={styles.primaryButton} onClick={onClose} type="button">
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}