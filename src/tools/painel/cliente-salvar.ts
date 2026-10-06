// claude---(salvar-exe)
// O lado navegador do Salvar do painel F1: o envio chave a chave (dev: Vite grava em data/tuning/; app: electron grava no
// JSON fora do pacote) e, só no app, ler os ajustes salvos ao abrir e voltar ao padrão do jogo.
import type { Dados } from '../../content/carregar.ts';
import { permitirForaDaFaixa } from '../../content/carregar.ts'; // claude---(configs-livres)
import { criarContexto } from '../visao/batalha.ts'; // claude---(configs-livres)
import { mesclarSalvos } from './ajustes-salvos.ts';

export const noApp = (): boolean => location.protocol === 'app:';

export interface ResultadoEnvio { salvos: number; linhas: string[]; semRota: boolean }

/** Manda cada alteração para POST /__painel/salvar; `aoSalvar` roda por chave gravada. */
export async function enviarSalvar(pedidos: readonly (readonly [string, number])[], aoSalvar: (chave: string) => void): Promise<ResultadoEnvio> {
  const r: ResultadoEnvio = { salvos: 0, linhas: [], semRota: false };
  for (const [chave, valor] of pedidos) {
    try {
      const resp = await fetch('/__painel/salvar', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chave, valor }) });
      const j = (await resp.json()) as { ok: boolean; erro?: string; arquivo?: string; catalogo?: string };
      if (j.ok) {
        aoSalvar(chave);
        r.salvos++;
        r.linhas.push(`salvo ${chave} em ${j.arquivo}${j.catalogo && j.catalogo !== 'regenerado' ? ` (catálogo: ${j.catalogo})` : ''}`);
      } else r.linhas.push(`RECUSADO ${chave}: ${j.erro}`);
    } catch { r.semRota = true; return r; }
  }
  return r;
}

/** No app, os ajustes salvos valem por cima do tuning empacotado, antes da 1ª rodada. Dev (Vite), replay ou falha: `Dados` igual. */
export async function dadosComSalvos(dados: Dados, busca: string): Promise<Dados> {
  permitirForaDaFaixa(true); // claude---(configs-livres) a batalha usa valor fora da faixa medida (F1 e J avisam); testes e calibrar seguem estritos
  if (!noApp() || new URLSearchParams(busca).has('replay')) return dados; // o replay confere o hash com os dados de data/
  try {
    const resp = await fetch('/__painel/salvos');
    const { dados: novo, aplicadas, avisos, fora } = mesclarSalvos(dados, resp.ok ? await resp.json() : null);
    for (const a of avisos) console.warn(a);
    if (fora) { // claude---(configs-livres) valor salvo fora da faixa medida: se não compila, o app abre com os dados de fábrica (e não trava na abertura)
      try { criarContexto(novo); } catch (e) { console.warn(`ajustes salvos fora da faixa não compilam (${String(e)}): ignorados`); return dados; }
    }
    if (aplicadas.length > 0) console.info(`ajustes salvos aplicados: ${aplicadas.length}`);
    return novo;
  } catch { return dados; }
}

/** Apaga os ajustes salvos no app; devolve o texto do resultado. */
export async function voltarAoPadrao(): Promise<string> {
  try {
    const j = (await (await fetch('/__painel/salvos/limpar', { method: 'POST' })).json()) as { ok: boolean; apagadas?: number; erro?: string };
    return j.ok ? `${j.apagadas} ajuste(s) salvo(s) apagado(s): o jogo volta ao padrão` : `RECUSADO: ${j.erro}`;
  } catch { return 'sem rota: só existe no app desktop'; }
}
