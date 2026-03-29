import { NextRequest, NextResponse } from 'next/server';
import { calculateAutoScore } from '@/services/autoScore';

type GenerateReplyPayload = {
  id?: string;
  name?: string | null;
  status?: string | null;
  tag?: string | null;
  notes?: string | null;
  lastContact?: string | null;
  purchaseCount?: number | null;
  totalSpent?: number | null;
  interestScore?: number | null;
  attentionReason?: string | null;
};

function buildContext(payload: GenerateReplyPayload) {
  const firstName = String(payload.name || 'cliente').trim().split(' ')[0];
  const purchaseCount = payload.purchaseCount || 0;
  const totalSpent = payload.totalSpent || 0;
  const manualScore = payload.interestScore ?? null;

  const auto = calculateAutoScore({
    id: payload.id || 'temp',
    name: payload.name || '',
    whatsapp: null,
    tag: payload.tag || null,
    notes: payload.notes || null,
    score: manualScore,
    status: (payload.status as any) || 'lead',
    last_contact: payload.lastContact || null,
    created_at: new Date().toISOString(),
    purchase_count: purchaseCount,
    last_purchase_date: null,
    total_spent: totalSpent,
  });

  let objective = 'avançar a conversa';
  if (payload.status === 'aguardando') objective = 'retomar e destravar a resposta';
  else if (!payload.lastContact) objective = 'iniciar o atendimento';
  else if (purchaseCount > 0) objective = 'estimular recompra';
  else if (auto.score >= 80) objective = 'aproveitar alta chance de resposta';
  else if (auto.score >= 60) objective = 'fazer follow-up com boa chance de avanço';
  else objective = 'reativar o interesse sem parecer insistente';

  return {
    firstName,
    purchaseCount,
    totalSpent,
    manualScore,
    autoScore: auto.score,
    autoLabel: auto.label,
    autoReasons: auto.reasons,
    objective,
  };
}

function buildFallbackMessage(payload: GenerateReplyPayload) {
  const ctx = buildContext(payload);

  if (payload.status === 'aguardando') {
    return `Oi, ${ctx.firstName}! Passando para retomar nosso atendimento. Queria saber se ainda faz sentido para você que eu siga te ajudando hoje.`;
  }

  if (!payload.lastContact) {
    return `Oi, ${ctx.firstName}! Tudo bem? Estou passando para iniciar seu atendimento e entender melhor o que você procura, para eu te ajudar de forma mais certeira.`;
  }

  if (ctx.purchaseCount > 0) {
    return `Oi, ${ctx.firstName}! Tudo bem? Lembrei de você porque acredito que posso te mostrar algo que combina com o que você já gostou antes. Quer que eu te mande?`;
  }

  if (ctx.autoScore >= 80) {
    return `Oi, ${ctx.firstName}! Tudo bem? Passando para retomar seu atendimento porque acredito que consigo te ajudar a avançar nisso hoje. Quer que eu te mostre a melhor opção?`;
  }

  if (ctx.autoScore >= 60) {
    return `Oi, ${ctx.firstName}! Tudo bem? Queria retomar nosso contato e entender se ainda faz sentido para você que eu siga te ajudando com isso.`;
  }

  return `Oi, ${ctx.firstName}! Tudo bem? Estou retomando nosso contato para saber se ainda posso te ajudar com o que você estava buscando.`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as GenerateReplyPayload;

    if (!body || !body.name) {
      return NextResponse.json(
        { error: 'Dados do cliente não informados.' },
        { status: 400 }
      );
    }

    const ctx = buildContext(body);

    const message = buildFallbackMessage(body);

    return NextResponse.json({
      reply: message,
      meta: {
        autoScore: ctx.autoScore,
        autoLabel: ctx.autoLabel,
        objective: ctx.objective,
        reasons: ctx.autoReasons,
      },
    });
  } catch (error) {
    console.error('ERRO NO GENERATE-REPLY:', error);

    return NextResponse.json(
      { error: 'Erro interno ao gerar resposta.' },
      { status: 500 }
    );
  }
}