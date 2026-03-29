'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CirclePlay as PlayCircle,
  LogOut,
  MessageCircle,
  UserPlus,
} from 'lucide-react';

import ClientList from '@/components/ClientList';
import NewClientModal from '@/components/NewClientModal';
import StatsPanel from '@/components/StatsPanel';
import SalesOpportunities from '@/components/SalesOpportunities';
import AttentionNeeded from '@/components/AttentionNeeded';
import AISalesAssistant from '@/components/AISalesAssistant';
import ForgottenClients from '@/components/ForgottenClients';
import AIReplyModal from '@/components/AIReplyModal';
import BulkResumeModal from '@/components/BulkResumeModal';
import WhatsAppConnectModal from '@/components/WhatsAppConnectModal';
import SaleModal from '@/components/SaleModal';
import Toast, { ToastType } from '@/components/Toast';
import EmptyDashboardState from '@/components/EmptyDashboardState';
import PriorityActionsBanner from '@/components/PriorityActionsBanner';
import NextActionsPanel from '@/components/NextActionsPanel';

import {
  Client,
  ClientFormData,
  ClientUpdateData,
  SaleData,
} from '@/types/client';
import styles from './page.module.css';
import { supabase } from '@/lib/supabaseClient';
import { isForgotten, needsAttention } from '@/services/clientLogic';

function normalizeText(v?: string | null) {
  const t = (v ?? '').trim();
  if (!t) return null;
  if (t.toUpperCase() === 'EMPTY') return null;
  return t;
}

function clampScore(score: unknown) {
  if (score === null || score === undefined || score === '') return null;
  const n = Number(score);
  if (Number.isNaN(n)) return null;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function formatSbError(e: any) {
  if (!e) return '(sem erro)';
  return JSON.stringify(
    {
      message: e.message,
      details: e.details,
      hint: e.hint,
      code: e.code,
      status: e.status,
    },
    null,
    2
  );
}

export default function Home() {
  const router = useRouter();
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);
  const clientListSectionRef = useRef<HTMLElement | null>(null);

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [bootstrapping, setBootstrapping] = useState(true);

  const [storeId, setStoreId] = useState<string | null>(null);
  const [isNewClientModalOpen, setIsNewClientModalOpen] = useState(false);

  const [clientListInitialFilter, setClientListInitialFilter] =
    useState<'all' | 'attention'>('all');
  const [clientListFilterVersion, setClientListFilterVersion] = useState(0);

  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [saleClient, setSaleClient] = useState<Client | null>(null);

  const [isAIReplyOpen, setIsAIReplyOpen] = useState(false);
  const [isBulkResumeOpen, setIsBulkResumeOpen] = useState(false);
  const [isWhatsAppConnectOpen, setIsWhatsAppConnectOpen] = useState(false);

  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState<ToastType>('success');

  const showToast = (message: string, type: ToastType = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setToastOpen(true);

    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }

    toastTimerRef.current = setTimeout(() => {
      setToastOpen(false);
    }, 2500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const init = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        router.push('/login');
        return;
      }

      const session = data.session;

      if (!session?.user?.id) {
        router.push('/login');
        return;
      }

      const { data: rpcStoreId, error: rpcError } =
        await supabase.rpc('bootstrap_store');

      if (rpcError || !rpcStoreId) {
        showToast('Erro ao preparar sua loja.', 'error');
        console.error(formatSbError(rpcError));
        setBootstrapping(false);
        setLoading(false);
        return;
      }

      setStoreId(rpcStoreId as string);
      setBootstrapping(false);
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const id = session?.user?.id ?? null;

        if (!id) {
          setStoreId(null);
          setClients([]);
          router.push('/login');
        }
      }
    );

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    const loadClients = async () => {
      if (!storeId) {
        setClients([]);
        setLoading(false);
        return;
      }

      setLoading(true);

      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .eq('store_id', storeId)
        .order('created_at', { ascending: false });

      if (error) {
        showToast('Erro ao carregar clientes.', 'error');
        console.error(formatSbError(error));
        setClients([]);
        setLoading(false);
        return;
      }

      setClients((data ?? []) as Client[]);
      setLoading(false);
    };

    loadClients();
  }, [storeId]);

  const handleCreateClient = async (data: ClientFormData) => {
    if (!storeId) return;

    const payload = {
      ...data,
      tag: normalizeText((data as any).tag),
      notes: normalizeText((data as any).notes),
      score: clampScore((data as any).score),
      store_id: storeId,
      last_contact: null,
      created_at: new Date().toISOString(),
      purchase_count: 0,
      last_purchase_date: null,
      total_spent: 0,
    };

    const { data: inserted, error } = await supabase
      .from('clients')
      .insert(payload as any)
      .select('*')
      .single();

    if (error) {
      showToast('Erro ao salvar cliente.', 'error');
      console.error(formatSbError(error));
      return;
    }

    setClients((prev) => [inserted as Client, ...prev]);
    showToast('Cliente salvo com sucesso.');
  };

  const handleMarkContact = async (clientId: string) => {
    const now = new Date().toISOString();

    const { data: updated, error } = await supabase
      .from('clients')
      .update({ last_contact: now })
      .eq('id', clientId)
      .select('*')
      .single();

    if (error) {
      showToast('Erro ao registrar contato.', 'error');
      console.error(formatSbError(error));
      return;
    }

    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? (updated as Client) : c))
    );

    showToast('Contato registrado.');
  };

  const handleUpdateClient = async (
    clientId: string,
    data: ClientUpdateData
  ) => {
    const { data: updated, error } = await supabase
      .from('clients')
      .update(data)
      .eq('id', clientId)
      .select('*')
      .single();

    if (error) {
      showToast('Erro ao atualizar cliente.', 'error');
      console.error(formatSbError(error));
      return;
    }

    setClients((prev) =>
      prev.map((c) => (c.id === clientId ? (updated as Client) : c))
    );

    showToast('Cliente atualizado.');
  };

  const handleDeleteClient = async (clientId: string) => {
    const { error } = await supabase.from('clients').delete().eq('id', clientId);

    if (error) {
      showToast('Erro ao excluir cliente.', 'error');
      console.error(formatSbError(error));
      return;
    }

    setClients((prev) => prev.filter((c) => c.id !== clientId));
    showToast('Cliente excluído.');
  };

  const handleGenerateAIReply = (client: Client) => {
    setSelectedClient(client);
    setIsAIReplyOpen(true);
  };

  const handleCloseAIReply = () => {
    setSelectedClient(null);
    setIsAIReplyOpen(false);
  };

  const handleOpenAttentionFilter = () => {
    setClientListInitialFilter('attention');
    setClientListFilterVersion((prev) => prev + 1);

    setTimeout(() => {
      clientListSectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 80);
  };

  const handleRegisterSale = (client: Client) => {
    setSaleClient(client);
  };

  const handleSaveSale = async (saleData: SaleData) => {
    if (!saleClient) return;

    const nextPurchaseCount = (saleClient.purchase_count || 0) + 1;
    const nextTotalSpent = (saleClient.total_spent || 0) + saleData.amount;
    const now = new Date().toISOString();

    const composedNotes = [saleClient.notes, saleData.notes]
      .filter((v) => !!normalizeText(v))
      .join(' • ');

    const payload = {
      purchase_count: nextPurchaseCount,
      total_spent: nextTotalSpent,
      last_purchase_date: now,
      last_contact: now,
      status: 'cliente' as const,
      notes: normalizeText(composedNotes),
    };

    const { data: updated, error } = await supabase
      .from('clients')
      .update(payload)
      .eq('id', saleClient.id)
      .select('*')
      .single();

    if (error) {
      showToast('Erro ao registrar venda.', 'error');
      console.error(formatSbError(error));
      return;
    }

    setClients((prev) =>
      prev.map((c) => (c.id === saleClient.id ? (updated as Client) : c))
    );

    showToast('Venda registrada com sucesso.');
    setSaleClient(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
  };

  const isBusy = bootstrapping || loading;

  const attentionCount = useMemo(
    () => clients.filter((client) => needsAttention(client)).length,
    [clients]
  );

  const forgottenCount = useMemo(
    () => clients.filter((client) => isForgotten(client)).length,
    [clients]
  );

  const hasNoClients = !isBusy && clients.length === 0;

  return (
    <div className={styles.container}>
      <Toast
        open={toastOpen}
        type={toastType}
        message={toastMessage}
        onClose={() => setToastOpen(false)}
      />

      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div className={styles.headerLeft}>
            <h1 className={styles.appTitle}>ZapAki</h1>
            <p className={styles.appSubtitle}>
              Veja exatamente quem você deve chamar agora para vender mais hoje
            </p>
          </div>

          <div className={styles.headerActions}>
            <button
              className={styles.connectButton}
              onClick={() => setIsWhatsAppConnectOpen(true)}
              type="button"
            >
              <MessageCircle size={18} />
              Conectar WhatsApp
            </button>

            <button
              className={styles.newClientButton}
              onClick={() => setIsNewClientModalOpen(true)}
              type="button"
            >
              <UserPlus size={18} />
              Novo cliente
            </button>

            <button
              className={styles.bulkResumeButton}
              onClick={() => setIsBulkResumeOpen(true)}
              type="button"
            >
              <PlayCircle size={18} />
              Retomar parados
            </button>

            <button
              className={styles.bulkResumeButton}
              onClick={handleLogout}
              type="button"
            >
              <LogOut size={18} />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.content}>
          <div className={styles.leftColumn}>
            {hasNoClients ? (
              <section className={styles.section}>
                <EmptyDashboardState
                  onNewClient={() => setIsNewClientModalOpen(true)}
                  onOpenWhatsApp={() => setIsWhatsAppConnectOpen(true)}
                />
              </section>
            ) : (
              <>
                {!isBusy && (
                  <section className={styles.section}>
                    <PriorityActionsBanner
                      clients={clients}
                      onGenerateAIReply={handleGenerateAIReply}
                      onOpenAttention={handleOpenAttentionFilter}
                    />
                  </section>
                )}

                {!isBusy && (
                  <section className={styles.section}>
                    <NextActionsPanel
                      clients={clients}
                      onGenerateAIReply={handleGenerateAIReply}
                      onOpenAttention={handleOpenAttentionFilter}
                    />
                  </section>
                )}

                <section className={styles.section}>
                  <StatsPanel clients={clients} />
                </section>

                <section className={styles.section}>
                  <SalesOpportunities
                    clients={clients}
                    onGenerateAIMessage={handleGenerateAIReply}
                    onMarkContact={handleMarkContact}
                  />
                </section>

                {!isBusy && attentionCount > 0 && (
                  <section className={styles.section}>
                    <AttentionNeeded
                      clients={clients}
                      onGenerateAIReply={handleGenerateAIReply}
                    />
                  </section>
                )}

                {!isBusy && forgottenCount > 0 && (
                  <section className={styles.section}>
                    <ForgottenClients
                      clients={clients}
                      onGenerateAIReply={handleGenerateAIReply}
                    />
                  </section>
                )}

                <section className={styles.section} ref={clientListSectionRef}>
                  {isBusy ? (
                    <div className={styles.loadingBox}>Carregando clientes...</div>
                  ) : (
                    <ClientList
                      clients={clients}
                      onMarkContact={handleMarkContact}
                      onUpdate={handleUpdateClient}
                      onDelete={handleDeleteClient}
                      onRegisterSale={handleRegisterSale}
                      onGenerateAIReply={handleGenerateAIReply}
                      initialStatusFilter={clientListInitialFilter}
                      filterVersion={clientListFilterVersion}
                    />
                  )}
                </section>
              </>
            )}
          </div>

          <aside className={styles.aside}>
            <AISalesAssistant clients={clients} />
          </aside>
        </div>
      </main>

      <NewClientModal
        isOpen={isNewClientModalOpen}
        onClose={() => setIsNewClientModalOpen(false)}
        onCreate={handleCreateClient}
      />

      <AIReplyModal
        client={selectedClient}
        isOpen={isAIReplyOpen}
        onClose={handleCloseAIReply}
      />

      <BulkResumeModal
        clients={clients}
        isOpen={isBulkResumeOpen}
        onClose={() => setIsBulkResumeOpen(false)}
      />

      <WhatsAppConnectModal
        isOpen={isWhatsAppConnectOpen}
        onClose={() => setIsWhatsAppConnectOpen(false)}
      />

      <SaleModal
        client={saleClient}
        isOpen={!!saleClient}
        onClose={() => setSaleClient(null)}
        onSave={handleSaveSale}
      />
    </div>
  );
}