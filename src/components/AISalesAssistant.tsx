'use client';

import { useMemo, useState } from 'react';
import { Client } from '@/types/client';
import {
  Sparkles,
  Send,
  Loader2,
  X,
  BrainCircuit,
  RotateCcw,
  ExternalLink,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import styles from './AISalesAssistant.module.css';

interface AISalesAssistantProps {
  clients: Client[];
  onClose?: () => void;
}

interface RankedClient {
  client: Client;
  score: number;
  reasons: string[];
}

const MESSAGE_TEMPLATES = [
  (name: string) =>
    `Oi ${name}, tudo bem? Vi seu interesse e queria te ajudar a avançar nisso hoje 👀`,
  (name: string) =>
    `Oi ${name}, tudo certo? Passei para retomar seu atendimento e te ajudar a decidir isso hoje.`,
  (name: string) =>
    `Oi ${name}, tudo bem? Quero te mostrar a forma mais rápida de avançar nisso sem perder tempo.`,
  (name: string) =>
    `Oi ${name}, tudo certo? Vi aqui seu contato e achei melhor te chamar agora para não deixar isso esfriar.`,
  (name: string) =>
    `Oi ${name}, tudo bem? Se ainda fizer sentido para você, posso te ajudar a resolver isso hoje de forma simples.`,
];

function getDaysSinceLastContact(dateStr?: string | null): number {
  if (!dateStr) return Infinity;
  const parsed = new Date(dateStr).getTime();
  if (Number.isNaN(parsed)) return Infinity;
  return (Date.now() - parsed) / (1000 * 60 * 60 * 24);
}

function rankClients(clients: Client[]): RankedClient[] {
  return clients
    .map((client) => {
      let score = 0;
      const reasons: string[] = [];
      const days = getDaysSinceLastContact(client.last_contact);

      if (client.status === 'aguardando') {
        score += 40;
        reasons.push('aguardando resposta');
      }

      if (!client.last_contact) {
        score += 30;
        reasons.push('sem contato inicial');
      } else if (days >= 2 && days <= 7) {
        score += 18;
        reasons.push('contato esfriando');
      } else if (days > 7) {
        score += 12;
        reasons.push('bom para retomada');
      }

      if ((client.purchase_count || 0) >= 1) {
        score += 12;
        reasons.push('já comprou antes');
      }

      if (client.status === 'vip') {
        score += 20;
        reasons.push('cliente VIP');
      }

      if (client.status === 'cliente') {
        score += 10;
        reasons.push('já é cliente');
      }

      if (client.status === 'perdido') {
        score -= 100;
      }

      if ((client.notes || '').trim()) {
        score += 5;
      }

      return { client, score, reasons };
    })
    .filter((item) => item.client.status !== 'perdido')
    .sort((a, b) => b.score - a.score);
}

function buildLocalAnswer(question: string, clients: Client[]) {
  const ranked = rankClients(clients);
  const top = ranked.slice(0, 3);

  if (top.length === 0) {
    return {
      answer: 'Você ainda não tem clientes suficientes para análise.',
      queue: [],
      primary: null as Client | null,
    };
  }

  const primary = top[0].client;
  const q = question.toLowerCase();

  if (
    q.includes('priorizar') ||
    q.includes('prioridade') ||
    q.includes('quem') ||
    q.includes('chamar')
  ) {
    return {
      answer: [
        'Ataque nesta ordem:',
        ...top.map(
          (item, i) =>
            `${i + 1}. ${item.client.name || 'Sem nome'} — ${
              item.reasons[0] || 'melhor oportunidade'
            }.`
        ),
        'Comece pelo primeiro agora com mensagem curta.',
      ].join('\n'),
      queue: top,
      primary,
    };
  }

  if (q.includes('ativar') || q.includes('reativar')) {
    const reactivation = ranked.filter((item) =>
      item.reasons.includes('bom para retomada')
    );

    const selected = reactivation.length > 0 ? reactivation.slice(0, 3) : top;

    return {
      answer: [
        'Melhores contatos para reativação:',
        ...selected.map(
          (item, i) =>
            `${i + 1}. ${item.client.name || 'Sem nome'} — ${
              item.reasons[0] || 'bom para retomada'
            }.`
        ),
        'Use uma abordagem curta e natural.',
      ].join('\n'),
      queue: selected,
      primary: selected[0]?.client || primary,
    };
  }

  return {
    answer: [
      'Próximo passo sugerido:',
      `${primary.name || 'Sem nome'} é o melhor contato para avançar agora.`,
      `Motivo: ${top[0].reasons[0] || 'melhor oportunidade atual'}.`,
      'Comece com uma mensagem direta e simples.',
    ].join('\n'),
    queue: top,
    primary,
  };
}

export default function AISalesAssistant({
  clients,
  onClose,
}: AISalesAssistantProps) {
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [queue, setQueue] = useState<RankedClient[]>([]);
  const [primaryClient, setPrimaryClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(false);
  const [draftIndex, setDraftIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const suggestions = useMemo(
    () => [
      'Quais clientes devo priorizar hoje?',
      'Quem eu devo chamar agora?',
      'Quem está mais fácil de ativar?',
    ],
    []
  );

  const currentDraft = useMemo(() => {
    if (!primaryClient) return '';
    const firstName = (primaryClient.name || '').split(' ')[0] || 'cliente';
    return MESSAGE_TEMPLATES[draftIndex % MESSAGE_TEMPLATES.length](firstName);
  }, [primaryClient, draftIndex]);

  const getWhatsAppLink = (phone: string | null) => {
    if (!phone || !currentDraft) return '#';

    const cleaned = phone.replace(/\D/g, '');
    const normalized = cleaned.startsWith('55') ? cleaned : `55${cleaned}`;
    const text = encodeURIComponent(currentDraft);

    return `https://wa.me/${normalized}?text=${text}`;
  };

  const handleAsk = async (q?: string) => {
    const final = (q || question).trim();
    if (!final || loading) return;

    setLoading(true);
    setResponse('');
    setQueue([]);
    setPrimaryClient(null);
    setCopied(false);
    setDraftIndex(0);

    setTimeout(() => {
      const result = buildLocalAnswer(final, clients);

      setResponse(result.answer);
      setQueue(result.queue);
      setPrimaryClient(result.primary);
      setCopied(false);
      setLoading(false);
    }, 450);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAsk();
  };

  const handleReset = () => {
    setResponse('');
    setQuestion('');
    setQueue([]);
    setPrimaryClient(null);
    setDraftIndex(0);
    setCopied(false);
  };

  const handleCopyMessage = async () => {
    if (!currentDraft) return;
    await navigator.clipboard.writeText(currentDraft);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleNextVersion = () => {
    if (!primaryClient) return;
    setDraftIndex((prev) => (prev + 1) % MESSAGE_TEMPLATES.length);
    setCopied(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <div className={styles.headerIcon}>
            <BrainCircuit size={20} />
          </div>

          <div>
            <h2 className={styles.title}>Assistente de Vendas IA</h2>
            <p className={styles.subtitle}>
              Descubra prioridades e próximos passos comerciais.
            </p>
          </div>
        </div>

        {onClose && (
          <button onClick={onClose} className={styles.closeButton} type="button">
            <X size={20} />
          </button>
        )}
      </div>

      <div className={styles.content}>
        {!response && !loading && (
          <div className={styles.suggestions}>
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => handleAsk(s)}
                className={styles.suggestionButton}
                type="button"
              >
                <Sparkles size={14} />
                {s}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className={styles.loadingState}>
            <Loader2 size={30} className={styles.spinner} />
            <p className={styles.loadingText}>Analisando...</p>
          </div>
        )}

        {response && !loading && (
          <div className={styles.response}>
            <div className={styles.responseHeader}>
              <span>✨ Próximo passo</span>

              <button onClick={handleReset} className={styles.resetButton} type="button">
                <RotateCcw size={14} />
                Fazer outra pergunta
              </button>
            </div>

            <p className={styles.responseText}>{response}</p>

            {queue.length > 0 && (
              <div className={styles.queueBlock}>
                <p className={styles.queueTitle}>Ordem sugerida</p>

                {queue.map((item, i) => (
                  <div key={item.client.id} className={styles.queueItem}>
                    <strong>
                      {i + 1}. {item.client.name}
                    </strong>
                    <span>{item.reasons[0] || 'melhor oportunidade'}</span>
                  </div>
                ))}
              </div>
            )}

            {primaryClient && (
              <>
                <div className={styles.messagePreview}>
                  <div className={styles.messagePreviewHeader}>
                    <MessageCircle size={14} />
                    <span>Mensagem sugerida</span>
                  </div>

                  <p className={styles.messagePreviewText}>{currentDraft}</p>
                </div>

                <div className={styles.ctaRow}>
                  <button
                    className={styles.primaryCtaButton}
                    onClick={handleCopyMessage}
                    type="button"
                  >
                    {copied ? <Check size={16} /> : <Copy size={16} />}
                    {copied ? 'Copiado' : 'Copiar mensagem'}
                  </button>

                  <button
                    className={styles.secondaryCtaButton}
                    onClick={handleNextVersion}
                    type="button"
                  >
                    <RotateCcw size={16} />
                    Outra versão
                  </button>

                  <a
                    href={getWhatsAppLink(primaryClient.whatsapp)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.secondaryCtaButton}
                  >
                    <ExternalLink size={16} />
                    WhatsApp
                  </a>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className={styles.form}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Pergunte algo..."
          className={styles.input}
        />

        <button className={styles.submitButton} type="submit">
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}