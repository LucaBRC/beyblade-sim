// claude---(oficina-tela)
// Plugin do Vite (só `vite serve`) para os combos da Oficina: pendura /__oficina/* e grava no MESMO arquivo do app
// (D:/beyblade/app/dados/combos-salvos.json; a variável BEYBLADE_COMBOS troca, para teste e captura). A lógica (validação,
// gravação atômica) é a de electron/combos.cjs, que o vite.config.ts carrega e injeta aqui: uma implementação só, e o bloco
// tools continua sem importar de electron/. Origem: só localhost e a página do próprio servidor (origemLocal do painel).
import type { IncomingMessage, ServerResponse } from 'node:http';
import { lerCorpo, origemLocal, responder } from '../painel/rota-salvar.ts';

export const ROTA_OFICINA = '/__oficina';
export const ARQUIVO_COMBOS_DEV = 'D:/beyblade/app/dados/combos-salvos.json';
/** `tratarCombos` de electron/combos.cjs */
export type TratarCombos = (rota: string, metodo: string, bruto: string | null, arquivo: string) => { status: number; corpo: object };

export const arquivoCombos = (env: Readonly<Record<string, string | undefined>> = process.env): string => env['BEYBLADE_COMBOS'] || ARQUIVO_COMBOS_DEV;

/** Um pedido em /__oficina/* (o `use` do connect tira o prefixo de `req.url`; aqui ele volta). */
export async function tratarPedidoOficina(req: IncomingMessage, res: ServerResponse, tratar: TratarCombos, arquivo: string): Promise<void> {
  const proibido = origemLocal(req);
  if (proibido) return responder(res, 403, { ok: false, erro: proibido });
  const rota = ROTA_OFICINA + new URL(req.url ?? '/', 'http://x').pathname.replace(/\/$/, '');
  const metodo = req.method ?? 'GET';
  if (
    metodo === 'POST' && !(req.headers['content-type'] ?? '').startsWith('application/json')
  ) return responder(res, 415, { ok: false, erro: 'só application/json' });
  const bruto = metodo === 'POST' ? await lerCorpo(req) : ''; // null = passou do teto: o tratar recusa
  const r = tratar(rota, metodo, bruto, arquivo);
  responder(res, r.status, r.corpo);
}

interface ServidorMinimo { middlewares: { use(rota: string, fn: (req: IncomingMessage, res: ServerResponse) => void): unknown } }

export function oficinaCombos(tratar: TratarCombos, arquivo = arquivoCombos()): { name: string; apply: 'serve'; configureServer(s: ServidorMinimo): void } {
  return {
    name: 'oficina-combos',
    apply: 'serve',
    configureServer(servidor) {
      servidor.middlewares.use(ROTA_OFICINA, (req, res) => { void tratarPedidoOficina(req, res, tratar, arquivo); });
    },
  };
}
