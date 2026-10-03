// claude---(painel)
// O painel como dado: do catálogo (`listarParametros`) sai a árvore bloco → grupo → controle, já em unidade humana.
// Puro (sem DOM, sem Tweakpane, sem node:): `src/tools/visao/painel.ts` só desenha o que sair daqui.
import { BLOCOS } from '../../content/parametros.ts';
import type { Bloco, Parametro } from '../../content/parametros.ts';

export interface Controle {
  chave: string;
  /** o nome curto na tela: último trecho da chave e a unidade humana */
  rotulo: string;
  /** unidade humana (`mm`, `rpm`, `g`, `°`; a SI quando não há outra; vazio = adimensional) */
  unidade: string;
  /** humano = SI × fator */
  fator: number;
  valorHumano: number;
  /** só controles com faixa */
  faixa: { min: number; max: number; passo: number; minSi: number; maxSi: number } | null;
  somenteLeitura: boolean;
  /** tooltip: chave, fonte, origem, faixa */
  dica: string;
}
export interface Grupo { nome: string; controles: Controle[] }
export interface Pasta { bloco: Bloco; titulo: string; grupos: Grupo[] }

/** Bloco novo no catálogo sem título aqui aparece com o próprio nome (não quebra o tsc nem o painel). */
const TITULOS: Record<string, string> = {
  beys: 'Beys e peças', materiais: 'Materiais', estadio: 'Estádio', fisica: 'Física', regras: 'Regras', vfx: 'VFX', arcade: 'Arcade',
};

/** O mesmo que `humano()` do catálogo (gerar-catalogo.ts importa node:fs e não vai ao navegador); um teste cruza os dois. */
const HUMANAS: Record<string, [string, number]> = { 'rad/s': ['rpm', 60 / (2 * Math.PI)], m: ['mm', 1000], kg: ['g', 1000], rad: ['°', 180 / Math.PI] };

export function unidadeHumana(unidadeSi: string): { unidade: string; fator: number } {
  const h = HUMANAS[unidadeSi];
  if (h) return { unidade: h[0], fator: h[1] };
  return { unidade: unidadeSi === '1' ? '' : unidadeSi, fator: 1 };
}

/** Número com 6 algarismos significativos (o mesmo corte do catálogo). */
export const fmt = (x: number): string => String(Number(x.toPrecision(6)));

/** Potência de dez em torno de 1/1000 da faixa: o passo do slider (em unidade humana). */
export function passoDe(spanHumano: number): number {
  if (!(spanHumano > 0)) return 0.001;
  return Number(`1e${Math.floor(Math.log10(spanHumano / 1000))}`);
}

function dicaDe(p: Parametro, unidade: string, fator: number): string {
  const u = unidade ? ` ${unidade}` : '';
  const f = p.fonte;
  return [
    [p.chave, ...p.aliases].join(' = '),
    `fonte: ${f ? `${f.tipo}: ${f.ref}${f.nota ? ` (${f.nota})` : ''}` : 'sem fonte no dado'}`,
    `origem: ${p.arquivo}`,
    p.faixa && p.faixa.max > p.faixa.min ? `faixa: ${fmt(p.faixa.min * fator)} a ${fmt(p.faixa.max * fator)}${u}`
      : p.faixa ? `faixa sem folga (min = max = ${fmt(p.faixa.min * fator)}${u}): fixo, só leitura`
      : p.bloco === 'regras' ? 'número cru: só leitura' : 'medida única: só leitura',
    `valor atual (SI): ${fmt(p.valor)} ${p.unidade === '1' ? '' : p.unidade}`.trimEnd(),
  ].join('\n');
}

export function controleDe(p: Parametro): Controle {
  const { unidade, fator } = unidadeHumana(p.unidade);
  const curto = p.chave.slice(p.chave.lastIndexOf('.') + 1);
  // faixa degenerada (min = max, ex.: ângulo fixo do lab) não tem o que arrastar: só leitura
  const faixa = p.faixa && p.calibravel && p.faixa.max > p.faixa.min
    ? { min: p.faixa.min * fator, max: p.faixa.max * fator, passo: passoDe((p.faixa.max - p.faixa.min) * fator), minSi: p.faixa.min, maxSi: p.faixa.max }
    : null;
  return {
    chave: p.chave, rotulo: unidade ? `${curto} (${unidade})` : curto, unidade, fator, valorHumano: p.valor * fator,
    faixa, somenteLeitura: faixa === null, dica: dicaDe(p, unidade, fator),
  };
}

/** Um grupo = a chave sem o último trecho (`tips.rf`, `estadios.bb10.crista`, `fisica`). */
export function montarPastas(parametros: readonly Parametro[]): Pasta[] {
  return BLOCOS.map((bloco) => {
    const grupos = new Map<string, Controle[]>();
    for (const p of parametros) {
      if (p.bloco !== bloco) continue;
      const nome = p.chave.includes('.') ? p.chave.slice(0, p.chave.lastIndexOf('.')) : p.chave;
      const lista = grupos.get(nome) ?? [];
      lista.push(controleDe(p));
      grupos.set(nome, lista);
    }
    return { bloco, titulo: TITULOS[bloco] ?? bloco, grupos: [...grupos].map(([nome, controles]) => ({ nome, controles })) };
  }).filter((pasta) => pasta.grupos.length > 0);
}

export const contarControles = (pastas: readonly Pasta[]): { total: number; ajustaveis: number; somenteLeitura: number } => {
  const todos = pastas.flatMap((p) => p.grupos.flatMap((g) => g.controles));
  const leitura = todos.filter((c) => c.somenteLeitura).length;
  return { total: todos.length, ajustaveis: todos.length - leitura, somenteLeitura: leitura };
};
