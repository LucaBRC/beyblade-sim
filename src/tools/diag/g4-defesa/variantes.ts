// claude---(g4-defesa)
// As variantes da medida: cada uma troca UMA coisa da base (a configuração do exe novo). Tudo em memória (tuning, spec): data/ e src/sim intactos.
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import type { Dados } from '../../../content/carregar.ts';
import type { OpcoesG4, Transformar } from './rodada.ts';

/** A configuração do exe novo (briefing): por cima do tuning do repositório */
export const BASE_EXE: Readonly<Record<string, number>> = {
  'fisica.choqueFechamentoGeometrico': 1, 'fisica.correcaoChaoMaxima': 0.05, 'fisica.normalGradienteExato': 1, 'fisica.arSoNoEixo': 1,
  'arcade.atributos.staRelativa': 1, 'arcade.giro.teto': 1, 'arcade.atracao.familia': 1,
}; // claude---(opcoes-j) sem o `arcade.giro.conservar` (saiu; o teto o cobre): uma medida nova desta base não repete a de antes bit a bit

/** papel: 'D' = defesa, 'S' = stamina */
export type Papel = 'D' | 'S';
export interface Variante {
  readonly id: string;
  readonly texto: string;
  readonly tuning: Readonly<Record<string, number>>;
  readonly opcoes?: Omit<OpcoesG4, 'transformar'>;
  /** troca de spec: o papel que recebe a massa ou a ponta do outro */
  readonly recebe?: { readonly papel: Papel; readonly coisa: 'massa' | 'ponta' };
}

const E3 = { 'arcade.atracao.familia': 0, 'controles.investida.ligado': 1 };

export const VARIANTES: readonly Variante[] = [
  { id: 'base', texto: 'base: o exe novo', tuning: {} },
  { id: 'fisica', texto: 'física pura (ARCADE_NEUTRO: sem a camada arcade), mesmas pontas e choque', tuning: {}, opcoes: { fisica: true } },
  { id: 'a', texto: 'a. eixo firme desligado (arcade.estabilidade.amortecimento 0)', tuning: { 'arcade.estabilidade.amortecimento': 0 } },
  { id: 'b', texto: 'b. perda passiva física (arcade.giro.ar 1, arcade.giro.ponta 1)', tuning: { 'arcade.giro.ar': 1, 'arcade.giro.ponta': 1 } },
  { id: 'c1', texto: 'c1. a defesa com a massa (e I proporcional) da stamina', tuning: {}, recebe: { papel: 'D', coisa: 'massa' } },
  { id: 'c2', texto: 'c2. a stamina com a massa (e I proporcional) da defesa', tuning: {}, recebe: { papel: 'S', coisa: 'massa' } },
  { id: 'd1', texto: 'd1. a defesa com a ponta da stamina (peça trocada na montagem)', tuning: {}, recebe: { papel: 'D', coisa: 'ponta' } },
  { id: 'd2', texto: 'd2. a stamina com a ponta da defesa (peça trocada na montagem)', tuning: {}, recebe: { papel: 'S', coisa: 'ponta' } },
  { id: 'e1', texto: 'e1. sem atração por família (arcade.atracao.familia 0)', tuning: { 'arcade.atracao.familia': 0 } },
  { id: 'e2', texto: 'e2. a CPU joga a Investida (controles.investida.ligado 1)', tuning: { 'controles.investida.ligado': 1 }, opcoes: { investida: true } },
  {
    id: 'e3', texto: 'e3. sem atração por família e com a Investida', tuning: { 'arcade.atracao.familia': 0, 'controles.investida.ligado': 1 },
    opcoes: { investida: true }
  },
  // o regime em que a rodada se decide (sem atração por família e com a Investida): a base não decide nada até 75 s, aqui metade acaba em ~20 s
  {
    id: 'e3a', texto: 'e3a. e3 com o eixo firme desligado (amortecimento 0)', tuning: { ...E3, 'arcade.estabilidade.amortecimento': 0 },
    opcoes: { investida: true }
  },
  { id: 'e3f', texto: 'e3f. e3 com ATK = DEF = 1 para todos (a STA fica)', tuning: E3, opcoes: { investida: true, chatos: true } },
  { id: 'e3d1', texto: 'e3d1. e3 com a defesa usando a ponta da stamina', tuning: E3, opcoes: { investida: true }, recebe: { papel: 'D', coisa: 'ponta' } },
  { id: 'e3d2', texto: 'e3d2. e3 com a stamina usando a ponta da defesa', tuning: E3, opcoes: { investida: true }, recebe: { papel: 'S', coisa: 'ponta' } },
];

const escalar = (s: BeySpec, massa: number): BeySpec => ({ ...s, massa, I1: (s.I1 * massa) / s.massa, I3: (s.I3 * massa) / s.massa });

/** Troca de spec da variante, dados os ids na ordem dos lados e o papel (defesa ou stamina) de cada lado */
export function transformarDe(v: Variante, ids: readonly [string, string], papeis: readonly [Papel, Papel]): Transformar | undefined {
  const r = v.recebe;
  if (!r) return undefined;
  return (spec, lado, dados: Dados) => {
    if (papeis[lado] !== r.papel) return spec;
    const outro = ids[lado === 0 ? 1 : 0];
    if (r.coisa === 'massa') return escalar(spec, compilarBey(outro, dados).massa);
    // ponta: o bey de verdade com a peça trocada (pilha, centro de massa e contorno refeitos), como se montasse o outro tip
    const meu = dados.beys.get(ids[lado]), dele = dados.beys.get(outro);
    if (!meu || !dele) throw new Error('bey sem dado');
    const nome = `${meu.id}+${dele.pecas.tip}`;
    if (!dados.beys.has(nome)) dados.beys.set(nome, { ...meu, id: nome, pecas: { ...meu.pecas, tip: dele.pecas.tip } });
    return compilarBey(nome, dados);
  };
}
