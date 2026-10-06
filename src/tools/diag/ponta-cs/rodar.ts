// claude---(ponta-cs)
// Uma execução do diagnóstico: um ou dois beys no BB-10, N s, física pura ou com a camada arcade da batalha. Mede o bey 0 só depois de 0,5 s
// (o lançamento sai a 0,5 m/s e polui o começo): velocidade horizontal, deslocamento, r, inclinação, frações do tempo e giro final.
import { criarPrng } from '../../../core/prng.ts';
import { comArcade } from '../../../content/compilar-arcade.ts';
import type { ArcadeDaBatalha } from '../../../content/compilar-arcade.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts';
import type { Arena } from '../../../sim/arena.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import type { Chao } from '../../../sim/chao.ts';
import { giro } from '../../../sim/corpo.ts';
import type { TabelaMateriais } from '../../../sim/materiais.ts';
import { criarMundo, enfileirar, passo, inclinacao, DT } from '../../../sim/mundo.ts';
import type { Fato } from '../../../sim/comandos.ts';
import type { Mundo } from '../../../sim/mundo.ts';
import { ESTILOS, lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { percentil } from '../percentis.ts';

/** O que a bancada (física pura) e o contexto da batalha (arcade) têm em comum. */
export interface Cena {
  readonly chao: Chao;
  readonly materiais: TabelaMateriais;
  readonly arena: Arena;
  readonly omegaLancador: number;
}

export interface Opcoes {
  readonly segundos: number;
  /** ângulos (°) cuja fração do tempo acima deles se mede */
  readonly limiares: readonly number[];
  /** presente: a camada arcade (regras e ar da batalha); ausente: física pura */
  readonly arcade?: ArcadeDaBatalha;
  /** lança em pé (inclinação 0; o resto da perturbação igual), para separar o que vem do lançamento (como o modo lanc0 de arcade-feel) */
  readonly emPe?: boolean;
  /** claude---(ray-striker) inclinação base do lançamento, ° (o 10° do estilo normal é trocado; a perturbação de ±3° fica). Ausente: a do estilo */
  readonly inclGraus?: number;
  /** claude---(ray-striker) chamado depois de cada passo (t = tick, de 1) com o mundo e os fatos dele: observadores da ferramenta composta */
  readonly aoPasso?: (m: Mundo, t: number, fatos: readonly Fato[]) => void;
}

export type Fim = 'saiu' | 'parou' | 'tempo';

export interface Medida {
  /** velocidade horizontal média do centro de massa de 0,5 s em diante, m/s */
  readonly vh: number;
  /** deslocamento líquido do centro de 0,5 s ao fim, mm */
  readonly desloc: number;
  /** r médio, mm */
  readonly r: number;
  readonly incl: number;
  readonly incl90: number;
  /** inclinação média em 0–1 s, 1–3 s e 3–5 s (a partir do lançamento; NaN se o bey acabou antes), ° */
  readonly inclJanelas: readonly number[];
  /** fração do tempo com |v| < 2 cm/s */
  readonly parado: number;
  /** fração do tempo com a inclinação acima de cada limiar, na ordem de Opcoes.limiares */
  readonly acima: readonly number[];
  readonly rpm: number;
  readonly fim: Fim;
  /** até onde o bey chegou, s */
  readonly t: number;
  /** amostras de 0,5 s em diante (0: acabou antes e as médias são NaN) */
  readonly n: number;
}

const GRAU = 180 / Math.PI;
const INICIO = Math.round(0.5 / DT);
const PARADO = 0.02;
/** fim de cada janela da inclinação ao longo do tempo, s */
const JANELAS = [1, 3, Infinity];

export function rodar(cena: Cena, specs: readonly BeySpec[], semente: number, op: Opcoes): Medida {
  const arc = op.arcade;
  const m: Mundo = arc
    ? criarMundoDeJogo({
      chao: cena.chao, beys: specs.map((s, i) => comArcade(s, arc, i)), semente, materiais: cena.materiais, arena: cena.arena, arcade: arc.regras,
    })
    : criarMundo({ chao: cena.chao, beys: specs, semente, materiais: cena.materiais, arena: cena.arena });
  const prng = criarPrng(semente);
  specs.forEach((s, lado) => {
    const p = perturbar(lancamento(s, lado as 0 | 1, 'normal', cena.omegaLancador), prng);
    // claude---(ray-striker) inclGraus: só troca a base do lançamento (o ±3° da perturbação continua)
    const inclinada = op.inclGraus === undefined ? p : { ...p, inclinacao: p.inclinacao + (op.inclGraus * Math.PI) / 180 - ESTILOS.normal.inclinacao };
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: lado, params: op.emPe ? { ...p, inclinacao: 0 } : inclinada });
  });
  const c = m.corpos[0]!;
  const teto = Math.round(op.segundos / DT);
  const incs: number[] = [];
  const acima = op.limiares.map(() => 0);
  const jan = JANELAS.map(() => ({ soma: 0, n: 0 }));
  let n = 0, somaV = 0, somaR = 0, somaI = 0, parados = 0, x0 = NaN, z0 = NaN, fim: Fim = 'tempo', t = 0;
  for (t = 1; t <= teto; t++) {
    const fatos = passo(m);
    op.aoPasso?.(m, t, fatos); // claude---(ray-striker)
    if (t === INICIO) { x0 = c.p.x; z0 = c.p.z; }
    if (t % 10 === 0) {
      const i = inclinacao(c) * GRAU, w = jan[JANELAS.findIndex((fimJanela) => t * DT <= fimJanela)]!;
      w.soma += i; w.n++;
    }
    if (t > INICIO && t % 10 === 0) {
      const v = Math.hypot(c.v.x, c.v.z), i = inclinacao(c) * GRAU;
      n++; somaV += v; somaR += Math.hypot(c.p.x, c.p.z); somaI += i; incs.push(i);
      if (v < PARADO) parados++;
      op.limiares.forEach((lim, k) => { if (i > lim) acima[k]!++; });
    }
    const f = fatos.find((x) => x.tipo === 'saiu' || x.tipo === 'parou');
    if (f) { fim = f.tipo === 'saiu' ? 'saiu' : 'parou'; break; }
  }
  incs.sort((a, b) => a - b);
  const sobre = (x: number): number => (n > 0 ? x / n : NaN);
  return {
    vh: sobre(somaV), desloc: n > 0 ? 1000 * Math.hypot(c.p.x - x0, c.p.z - z0) : NaN, r: sobre(1000 * somaR), incl: sobre(somaI),
    incl90: percentil(incs, 90), inclJanelas: jan.map((w) => (w.n > 0 ? w.soma / w.n : NaN)),
    parado: sobre(parados), acima: acima.map(sobre), rpm: (Math.abs(giro(c)) * 60) / (2 * Math.PI),
    fim, t: Math.min(t, teto) * DT, n,
  };
}
