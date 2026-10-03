// claude---(painel)
// Plugin do Vite (só `vite serve`): POST /__painel/salvar grava um valor no data/tuning/ certo.
// Local de verdade: loopback, JSON, corpo pequeno, Origin igual ao Host. A validação é a de `salvarTuning` (catálogo + faixa).
// Sem `import` de 'vite' (o bloco tools só aceita node:): os tipos abaixo são o pedaço de que o plugin precisa.
import { execFile } from 'node:child_process';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import { salvarTuning } from './salvar.ts';
import type { RespostaSalvar } from './salvar.ts';
import type { Parametro } from '../../content/parametros.ts';

export const ROTA_SALVAR = '/__painel/salvar';
const MAX_CORPO = 4096;
type Manipulador = (req: IncomingMessage, res: ServerResponse, next: () => void) => void;
interface ServidorMinimo { config: { root: string }; middlewares: { use(rota: string, fn: Manipulador): unknown } }

export function origemLocal(req: Pick<IncomingMessage, 'headers' | 'socket'>): string | null {
  const ip = req.socket.remoteAddress ?? '';
  if (ip !== '127.0.0.1' && ip !== '::1' && ip !== '::ffff:127.0.0.1') return `só localhost (veio de ${ip || 'desconhecido'})`;
  const origin = req.headers.origin;
  if (origin !== undefined && origin !== `http://${req.headers.host}`) return `origem ${origin} não é a do servidor`;
  return null;
}

function lerCorpo(req: IncomingMessage): Promise<string | null> {
  return new Promise((resolver) => {
    let texto = '';
    req.on('data', (parte: Buffer) => {
      texto += parte.toString('utf8');
      if (texto.length > MAX_CORPO) { resolver(null); req.destroy(); }
    });
    req.on('end', () => resolver(texto));
    req.on('error', () => resolver(null));
  });
}

const responder = (res: ServerResponse, status: number, corpo: object): void => {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(corpo));
};

/** O catálogo mexe com `docs/parametros.md` (o teste compara com data/): depois de salvar, regera num processo novo. */
function regerarCatalogo(raiz: string): Promise<string> {
  return new Promise((resolver) => {
    execFile(process.execPath, [join(raiz, 'src', 'tools', 'catalogo', 'gerar-catalogo.ts')], { cwd: raiz, timeout: 60_000 }, (erro) =>
      resolver(erro ? `falhou (${erro.message.split('\n')[0]}): rode \`npm run catalogo\`` : 'regenerado'));
  });
}

export function painelSalvar(): {
  name: string; apply: 'serve'; configureServer(servidor: ServidorMinimo): void; handleHotUpdate(ctx: { file: string }): [] | undefined;
} {
  const escritos = new Map<string, number>(); // arquivo → até quando segurar o recarregamento (o Windows avisa a mesma escrita mais de uma vez)
  let catalogo: Parametro[] | null = null;
  const norm = (f: string): string => f.replace(/\\/g, '/');
  return {
    name: 'painel-salvar',
    apply: 'serve',
    configureServer(servidor) {
      const raiz = servidor.config.root;
      servidor.middlewares.use(ROTA_SALVAR, (req, res) => {
        void (async () => {
          const proibido = origemLocal(req);
          if (proibido) return responder(res, 403, { ok: false, erro: proibido });
          if (req.method !== 'POST') return responder(res, 405, { ok: false, erro: 'só POST' });
          if (!(req.headers['content-type'] ?? '').startsWith('application/json')) return responder(res, 415, { ok: false, erro: 'só application/json' });
          const bruto = await lerCorpo(req);
          let pedido: { chave?: unknown; valor?: unknown };
          try { pedido = JSON.parse(bruto ?? '') as typeof pedido; } catch { return responder(res, 400, { ok: false, erro: 'corpo inválido (JSON ou maior que 4 KB)' }); }
          try {
            if (!catalogo) { // import pesado só aqui: o vitest também carrega o vite.config.ts
              const { carregarDadosNode } = await import('../node/carregar-dados.ts');
              const { listarParametros } = await import('../../content/parametros.ts');
              catalogo = listarParametros(await carregarDadosNode(raiz));
            }
            const r: RespostaSalvar = salvarTuning(raiz, catalogo, pedido.chave, pedido.valor);
            if (!r.ok) return responder(res, 422, r);
            escritos.set(norm(join(raiz, r.arquivo)), Date.now() + 3000);
            responder(res, 200, { ...r, catalogo: await regerarCatalogo(raiz) });
          } catch (e) {
            responder(res, 500, { ok: false, erro: e instanceof Error ? e.message : String(e) });
          }
        })();
      });
    },
    // o glob de data/ não aceita HMR: sem isto o Vite recarrega a página e some o que ainda não foi salvo (só para o que o próprio Salvar escreveu)
    handleHotUpdate(ctx) {
      return (escritos.get(norm(ctx.file)) ?? 0) > Date.now() ? [] : undefined;
    },
  };
}
