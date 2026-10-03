// claude---(ajustes)
// O POST da janela para a rota dos perfis (src/tools/painel/rota-perfil.ts, só com `npm run dev`).
export type PedidoPerfil = { acao: 'gravar'; nome: string; valores: Record<string, number> } | { acao: 'ativar'; nome: string | null };
export type RespostaServidor = { ok: true; arquivo: string } | { ok: false; erro: string };

export async function gravarNoServidor(pedido: PedidoPerfil): Promise<RespostaServidor> {
  try {
    const r = await fetch('/__painel/perfil', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(pedido) });
    const j = (await r.json()) as { ok?: boolean; erro?: string; arquivo?: string };
    return j.ok ? { ok: true, arquivo: j.arquivo ?? '' } : { ok: false, erro: j.erro ?? `HTTP ${r.status}` };
  } catch {
    return { ok: false, erro: 'sem a rota de perfis: só funciona com `npm run dev`, no localhost' };
  }
}
