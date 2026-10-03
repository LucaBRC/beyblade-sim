// claude---(painel)
// Plugin do Vite (só `vite serve`): pendura `tratarSalvar` em POST /__painel/salvar e segura o recarregamento da página
// causado pela própria gravação. A validação e os códigos HTTP estão em rota-salvar.ts e salvar.ts.
// Sem `import` de 'vite' (o bloco tools só aceita node:): os tipos abaixo são o pedaço de que o plugin precisa.
import { execFile } from 'node:child_process';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { join } from 'node:path';
import type { Parametro } from '../../content/parametros.ts';
import { tratarSalvar } from './rota-salvar.ts';
import { tratarPerfil } from './rota-perfil.ts'; // claude---(ajustes)

export const ROTA_SALVAR = '/__painel/salvar';
export const ROTA_PERFIL = '/__painel/perfil'; // claude---(ajustes) perfis da janela de ajustes (F2): rota-perfil.ts
type Manipulador = (req: IncomingMessage, res: ServerResponse, next: () => void) => void;
interface ServidorMinimo { config: { root: string }; middlewares: { use(rota: string, fn: Manipulador): unknown } }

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
  const lerCatalogo = async (raiz: string): Promise<Parametro[]> => { // claude---(ajustes) o mesmo para as duas rotas
    if (!catalogo) { // import pesado só aqui: o vitest também carrega o vite.config.ts; a faixa não muda na sessão
      const { carregarDadosNode } = await import('../node/carregar-dados.ts');
      const { listarParametros } = await import('../../content/parametros.ts');
      catalogo = listarParametros(await carregarDadosNode(raiz));
    }
    return catalogo;
  };
  return {
    name: 'painel-salvar',
    apply: 'serve',
    configureServer(servidor) {
      const raiz = servidor.config.root;
      servidor.middlewares.use(ROTA_SALVAR, (req, res) => {
        void tratarSalvar(req, res, {
          raiz,
          catalogo: () => lerCatalogo(raiz),
          aoGravar: (arquivo) => {
            escritos.set(norm(join(raiz, arquivo)), Date.now() + 3000);
            return regerarCatalogo(raiz);
          },
        });
      });
      // claude---(ajustes) perfis: só data/tuning/perfis/; o catálogo não muda (o Node não lê perfil), então só segura o HMR
      servidor.middlewares.use(ROTA_PERFIL, (req, res) => {
        void tratarPerfil(req, res, { raiz, catalogo: () => lerCatalogo(raiz), aoGravar: (arquivo) => { escritos.set(norm(join(raiz, arquivo)), Date.now() + 3000); } });
      });
    },
    // o glob de data/ não aceita HMR: sem isto o Vite recarrega a página e some o que ainda não foi salvo (só para o que o próprio Salvar escreveu)
    handleHotUpdate(ctx) {
      return (escritos.get(norm(ctx.file)) ?? 0) > Date.now() ? [] : undefined;
    },
  };
}
