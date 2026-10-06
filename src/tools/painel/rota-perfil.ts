// claude---(ajustes)
// O manipulador HTTP dos perfis da janela de ajustes (POST /__painel/perfil), com os mesmos códigos do Salvar:
// 403 (não é o navegador local), 405 (não é POST), 415 (não é JSON), 400 (corpo grande, inválido, sem `acao`),
// 422 (nome, chave, faixa ou perfil inexistente), 500 (erro nosso), 200 (gravado).
// Pedidos: { acao: 'gravar', nome, valores: { chave: SI } } e { acao: 'ativar', nome: texto | null }.
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Parametro } from '../../content/parametros.ts';
import { ativarPerfil, gravarPerfil } from './perfis.ts';
import type { RespostaPerfil } from './perfis.ts';
import { lerCorpo, origemLocal, responder } from './rota-salvar.ts';

/** Um perfil com todas as ~470 chaves do catálogo cabe com folga. */
export const MAX_CORPO_PERFIL = 64 * 1024;

export interface OpcoesRotaPerfil {
  raiz: string;
  catalogo: () => Promise<readonly Parametro[]>;
  /** depois de gravar: o plugin segura o recarregamento da página por causa deste arquivo */
  aoGravar: (arquivo: string) => void;
}

export async function tratarPerfil(req: IncomingMessage, res: ServerResponse, o: OpcoesRotaPerfil): Promise<void> {
  const proibido = origemLocal(req);
  if (proibido) return responder(res, 403, { ok: false, erro: proibido });
  if (req.method !== 'POST') return responder(res, 405, { ok: false, erro: 'só POST' });
  if (!(req.headers['content-type'] ?? '').startsWith('application/json')) return responder(res, 415, { ok: false, erro: 'só application/json' });
  const bruto = await lerCorpo(req, MAX_CORPO_PERFIL);
  if (bruto === null) return responder(res, 400, { ok: false, erro: `corpo maior que ${MAX_CORPO_PERFIL} bytes` });
  let pedido: unknown;
  try { pedido = JSON.parse(bruto); } catch { return responder(res, 400, { ok: false, erro: 'corpo não é JSON válido' }); }
  if (
    typeof pedido !== 'object' || pedido === null || Array.isArray(pedido)
  ) return responder(res, 400, { ok: false, erro: 'o corpo deve ser um objeto JSON' });
  const { acao, nome, valores } = pedido as { acao?: unknown; nome?: unknown; valores?: unknown };
  if (acao !== 'gravar' && acao !== 'ativar') return responder(res, 400, { ok: false, erro: "acao deve ser 'gravar' ou 'ativar'" });
  try {
    const r: RespostaPerfil = acao === 'gravar' ? gravarPerfil(o.raiz, await o.catalogo(), nome, valores) : ativarPerfil(o.raiz, nome ?? null);
    if (!r.ok) return responder(res, 422, r);
    o.aoGravar(r.arquivo);
    responder(res, 200, r);
  } catch (e) {
    responder(res, 500, { ok: false, erro: e instanceof Error ? e.message : String(e) });
  }
}
