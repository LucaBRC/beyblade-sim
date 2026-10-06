// claude---(giro-ldrago)
// Um bey sozinho no estádio do contexto, com o ColetorCanais ligado: o orçamento de giro por canal até `segundos` (ou até parar/sair).
import { ARCADE_NEUTRO } from '../../../content/compilar-arcade.ts';
import { criarPrng } from '../../../core/prng.ts';
import { giro } from '../../../sim/corpo.ts';
import { enfileirar, passo, inclinacao, DT } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { lancamento, perturbar } from '../../bancada/lancamentos.ts';
import { novaRodada, type Contexto } from '../../visao/batalha.ts';
import { ColetorCanais, type PerdaPorCanal } from './canais.ts';

export const semBorracha = (s: BeySpec): BeySpec => (
  { ...s, contorno: s.contorno.map((f) => ({ ...f, materiais: f.materiais.map((m) => (m === 'borracha' ? 'metal' : m)) })) }
);

export interface Saida {
  inicial: number; final: number; canais: PerdaPorCanal; ticksRoda: Record<string, number>; ticks: number; inclMedia: number; fim: string
}

export function rodarCanais(ctx: Contexto, id: string, semente: number, arcade: boolean, segundos: number, metal = false): Saida {
  // novaRodada monta spec e regras como a batalha ao vivo (física pura: ARCADE_NEUTRO); o solo reusa o lado 0 e a mesma semente de lançamento
  const r = novaRodada(ctx, id, 'storm-pegasus-105rf', semente, arcade ? undefined : ARCADE_NEUTRO);
  const spec = metal ? semBorracha(r.specs[0]) : r.specs[0];
  const mundo = criarMundoDeJogo(
    { chao: ctx.chao, beys: [spec], semente, materiais: ctx.materiais, arena: ctx.arena, fatosContato: { cada: 1 }, arcade: r.mundo.arcade }
  );
  enfileirar(mundo, { tick: 0, tipo: 'lancar', corpo: 0, params: perturbar(lancamento(spec, 0, 'normal', ctx.omegaLancador), criarPrng(semente)) });
  const col = new ColetorCanais(1, DT, r.mundo.arcade.giroPonta);
  mundo.observador = col;
  let incl = 0, fim = 'segue girando';
  while (mundo.tick < segundos / DT) {
    const fatos = passo(mundo);
    incl += inclinacao(mundo.corpos[0]!);
    const f = fatos.find((x) => x.tipo === 'saiu' || x.tipo === 'parou');
    if (f) { fim = f.tipo; break; }
  }
  const c = mundo.corpos[0]!;
  return {
    inicial: col.inicial[0]!, final: Math.abs(giro(c)), canais: col.fechar(), ticksRoda: col.ticksRoda, ticks: col.ticks,
    inclMedia: (incl / mundo.tick) * (180 / Math.PI), fim
  };
}

