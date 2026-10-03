// claude---(painel)
// O manipulador HTTP do Salvar, sem Vite (o plugin só o pendura em /__painel/salvar): dá para testar com um http.createServer.
// Códigos: 403 (não é o navegador local), 405 (não é POST), 415 (não é JSON), 400 (corpo grande, inválido ou que não é objeto),
// 422 (o pedido não passou na validação: chave, faixa, arquivo), 500 (erro nosso), 200 (gravado).
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Parametro } from '../../content/parametros.ts';
import { salvarTuning } from './salvar.ts';
import type { RespostaSalvar } from './salvar.ts';

export const MAX_CORPO = 4096;

export interface OpcoesRota {
  raiz: string;
  catalogo: () => Promise<readonly Parametro[]>;
  /** depois de gravar: o que fazer com o arquivo (o plugin segura o HMR e regera o catálogo); devolve o aviso para a resposta */
  aoGravar: (arquivo: string) => Promise<string>;
}

export function origemLocal(req: Pick<IncomingMessage, 'headers' | 'socket'>): string | null {
  const ip = req.socket.remoteAddress ?? '';
  if (ip !== '127.0.0.1' && ip !== '::1' && ip !== '::ffff:127.0.0.1') return `só localhost (veio de ${ip || 'desconhecido'})`;
  const origin = req.headers.origin;
  if (origin !== undefined && origin !== `http://${req.headers.host}`) return `origem ${origin} não é a do servidor`;
  return null;
}

/** O corpo inteiro, ou `null` se passar do teto (para de ler, sem destruir o socket: a resposta 400 ainda precisa sair). */
export function lerCorpo(req: IncomingMessage, max = MAX_CORPO): Promise<string | null> { // claude---(ajustes) o teto é por rota
  return new Promise((resolver) => {
    let texto = '';
    let estourou = false;
    req.on('data', (parte: Buffer) => {
      if (estourou) return;
      texto += parte.toString('utf8');
      if (texto.length > max) { estourou = true; texto = ''; }
    });
    req.on('end', () => resolver(estourou ? null : texto));
    req.on('error', () => resolver(null));
  });
}

export const responder = (res: ServerResponse, status: number, corpo: object): void => {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(corpo));
};

export async function tratarSalvar(req: IncomingMessage, res: ServerResponse, o: OpcoesRota): Promise<void> {
  const proibido = origemLocal(req);
  if (proibido) return responder(res, 403, { ok: false, erro: proibido });
  if (req.method !== 'POST') return responder(res, 405, { ok: false, erro: 'só POST' });
  if (!(req.headers['content-type'] ?? '').startsWith('application/json')) return responder(res, 415, { ok: false, erro: 'só application/json' });
  const bruto = await lerCorpo(req);
  if (bruto === null) return responder(res, 400, { ok: false, erro: `corpo maior que ${MAX_CORPO} bytes` });
  let pedido: unknown;
  try { pedido = JSON.parse(bruto); } catch { return responder(res, 400, { ok: false, erro: 'corpo não é JSON válido' }); }
  if (typeof pedido !== 'object' || pedido === null || Array.isArray(pedido)) {
    return responder(res, 400, { ok: false, erro: 'o corpo deve ser um objeto JSON {"chave": texto, "valor": número}' });
  }
  try {
    const { chave, valor } = pedido as { chave?: unknown; valor?: unknown };
    const r: RespostaSalvar = salvarTuning(o.raiz, await o.catalogo(), chave, valor);
    if (!r.ok) return responder(res, 422, r);
    responder(res, 200, { ...r, catalogo: await o.aoGravar(r.arquivo) });
  } catch (e) {
    responder(res, 500, { ok: false, erro: e instanceof Error ? e.message : String(e) });
  }
}
