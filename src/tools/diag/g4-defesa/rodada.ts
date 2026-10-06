// claude---(g4-defesa)
// A rodada da tela (novaRodada de visao/batalha.ts) com UM gancho a mais: `transformar` troca a spec de um lado em memória
// (massa, ponta) ANTES de comArcade. Os atributos ATK/DEF/STA continuam os do bey original (arcadeDaRodada lê pelo id), então a troca muda só a física.
// Sem `transformar` (e sem `fisica`) a rodada é a de novaRodada, tick a tick (o piloto confere o hash). Só ferramenta de medida: nada de regra.
import { arcadeDaRodada } from '../../../content/atributos-rodada.ts';
import { ARCADE_NEUTRO, compilarArcade, comArcade } from '../../../content/compilar-arcade.ts';
import { compilarBey } from '../../../content/compilar-bey.ts';
import type { Dados } from '../../../content/carregar.ts';
import { criarPrng } from '../../../core/prng.ts';
import type { BeySpec } from '../../../sim/bey-spec.ts';
import { enfileirar } from '../../../sim/mundo.ts';
import { criarMundoDeJogo } from '../../../regras/mundo.ts'; // claude---(a2-ganchos)
import { criarControlador } from '../../controles/controlador.ts';
import { CADA_CONTATO, type Contexto, type Rodada } from '../../visao/batalha.ts';
import { comandosDeLancamento, forcasDaRodada } from '../../visao/forca-rodada.ts';

export type Transformar = (spec: BeySpec, lado: 0 | 1, dados: Dados) => BeySpec;
export interface OpcoesG4 {
  /** física pura: ARCADE_NEUTRO (a camada arcade desligada) */
  readonly fisica?: boolean;
  /** a CPU joga os dois lados com a Investida (como arcade-batalha/duelo.ts, comGolpes) */
  readonly investida?: boolean;
  /** ATK e DEF de todos em 1 (a STA fica): contrafactual do que a nota de ataque e defesa faz no choque */
  readonly chatos?: boolean;
  readonly transformar?: Transformar;
}

export function rodadaG4(ctx: Contexto, ids: readonly [string, string], semente: number, op: OpcoesG4 = {}): Rodada {
  const dados = ctx.dados;
  let arcade = op.fisica ? ARCADE_NEUTRO : compilarArcade(dados);
  if (arcade.regras.danoEscala !== null && arcade.regras.corpos === null) arcade = arcadeDaRodada(dados, arcade, ids, []);
  if (op.chatos && arcade.regras.corpos) arcade = {
    ...arcade, regras: { ...arcade.regras, corpos: arcade.regras.corpos.map((c) => ({ ...c, atk: 1, def: 1 })) }
  };
  const spec = (lado: 0 | 1): BeySpec => {
    const s = compilarBey(ids[lado], dados);
    return comArcade(op.transformar ? op.transformar(s, lado, dados) : s, arcade, lado);
  };
  const specs: [BeySpec, BeySpec] = [spec(0), spec(1)];
  const mundo = criarMundoDeJogo(
    {
      chao: ctx.chao, beys: specs, semente, materiais: ctx.materiais, arena: ctx.arena, fatosContato: { cada: CADA_CONTATO }, arcade: arcade.regras,
      ...(ctx.mesa ? { posRodada: { mesa: ctx.mesa } } : {})
    }
  );
  const prng = criarPrng(semente);
  const cpu: readonly [boolean, boolean] | undefined = op.investida ? [true, true] : undefined;
  for (
    const c of comandosDeLancamento(specs, ctx.omegaLancador, forcasDaRodada(dados, arcade.lancador, ids as [string, string], semente, cpu), prng)
  ) enfileirar(mundo, c);
  const controle = cpu ? criarControlador(dados, arcade.regras, semente, cpu, true, { investida: true, cpu: true }) : null;
  return { mundo, semente, specs, fatos: [], ultimos: [], resultado: null, velocidade: arcade.velocidade, ...(controle ? { controle } : {}) };
}
