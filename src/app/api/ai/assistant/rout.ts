import { NextRequest, NextResponse } from 'next/server';
import { calculateAutoScore } from '@/services/autoScore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const clients = body.clients || [];

    if (!clients.length) {
      return NextResponse.json({
        answer: 'Você ainda não tem clientes cadastrados.',
        actions: {
          primaryClientId: null,
          primaryClientName: null,
        },
      });
    }

    const enriched = clients.map((client: any) => {
      const auto = calculateAutoScore(client);

      return {
        ...client,
        autoScore: auto.score,
        label: auto.label,
        reasons: auto.reasons,
      };
    });

    enriched.sort((a: any, b: any) => b.autoScore - a.autoScore);

    const top = enriched.slice(0, 3);

    const responseText = [
      'Ataque nesta ordem:',
      '',
      ...top.map(
        (c: any, i: number) =>
          `${i + 1}. ${c.name || 'Cliente'} — ${c.label.toLowerCase()} (${c.autoScore}/100)`
      ),
      '',
      'Comece pelo primeiro agora com mensagem simples e direta.',
    ].join('\n');

    return NextResponse.json({
      answer: responseText,
      actions: {
        primaryClientId: top[0]?.id || null,
        primaryClientName: top[0]?.name || null,
      },
    });
  } catch (error) {
    console.error('ERRO NO ASSISTENTE:', error);

    return NextResponse.json(
      { error: 'Erro interno no assistente' },
      { status: 500 }
    );
  }
}