// claude---(controles-manuais)
// A ligação dos golpes manuais com o mundo (roda no Node e no navegador: os testes, o `medir` e a visão usam a mesma): a foto do mundo
// para o game (`Controles`), e os comandos que ele devolve entram na fila do mundo, com o tick, antes de cada passo. Só a rodada ao vivo tem
// um Controlador; o replay não: ele reproduz os comandos que já estão no arquivo (por isso não pode enfileirar de novo).
import type { Dados } from '../../content/carregar.ts';
import { compilarControles } from '../../content/compilar-controles.ts';
import { Controles } from '../../game/controles.ts';
import { golpeLigado, type CorpoFoto, type Foto, type ParamsControles } from '../../game/controles-tipos.ts';
import type { RegrasArcade } from '../../regras/arcade.ts';
import { golpeAtivo } from '../../regras/arcade-golpes.ts';
import type { Fato, NomeGolpe } from '../../sim/comandos.ts';
import { giro } from '../../sim/corpo.ts';
import { enfileirar } from '../../sim/mundo.ts';
import type { MundoDeJogo } from '../../regras/mundo.ts'; // claude---(a2-ganchos)

/** claude---(batalha-ativa) ATK e SPD do corpo `i` (arcade.corpos); sem eles (testes, Realista) a foto fica sem o campo e vale 1 */
function atributosDoCorpo(m: MundoDeJogo, i: number): { atk?: number; spd?: number } {
  const a = m.arcade.corpos?.[i];
  return a ? { atk: a.atk, ...(a.spd !== undefined ? { spd: a.spd } : {}) } : {};
}

/** O que o game vê do mundo agora (só leitura). Quem saiu do estádio (pós-rodada) não joga mais. */
export function fotoDoMundo(m: MundoDeJogo): Foto {
  const corpo = (i: number): CorpoFoto => {
    const c = m.corpos[i]!;
    // claude---(batalha-ativa) ATK e SPD para o status por golpe
    return {
      ativo: c.ativo && !m.fora.has(i), x: c.p.x, z: c.p.z, vx: c.v.x, vz: c.v.z, giro: Math.abs(giro(c)), massa: c.spec.massa,
      golpe: golpeAtivo(m.estadoArcade.golpes, i, m.tick), ...atributosDoCorpo(m, i),
      ...(m.estadoArcade.lancamento[i]! > 0 ? { giroInicial: m.estadoArcade.lancamento[i]! } : {})
    };
  };
  return { tick: m.tick, dt: m.dt, raioFora: m.arena?.raioFora ?? Infinity, corpos: [corpo(0), corpo(1)] };
}

export class Controlador {
  readonly controles: Controles;
  private fatos: Fato[] = [];

  constructor(params: ParamsControles, semente: number, cpu: readonly [boolean, boolean]) {
    this.controles = new Controles(params, semente, cpu);
  }

  /** Antes de cada passo: pede ao game os comandos do tick do mundo e enfileira. */
  antes(m: MundoDeJogo): void {
    const comandos = this.controles.aoTick(fotoDoMundo(m), this.fatos);
    this.fatos = [];
    for (const c of comandos) enfileirar(m, c);
  }

  /** Depois de cada passo: guarda os choques para a barra do próximo tick. */
  depois(fatos: readonly Fato[]): void {
    for (const f of fatos) if (f.tipo === 'choque') this.fatos.push(f);
  }
}

/** O controlador da rodada: só no modo Arcade (o dano ligado, como o resto do modo) e com data/controles.ts. Senão null: sem golpes. */
/** claude---(golpes-no-jogo) os interruptores do painel F da batalha: por cima do `ligado` de data/tuning/controles.ts (ausente = o do tuning) */
// claude---(investida-guiada) teleguiada: a guia da estocada claude---(batalha-ativa) os outros interruptores em teste
export type GolpesLigados = Readonly<
  Partial<Record<NomeGolpe | 'cpu' | 'teleguiada' | 'duasFases' | 'statusGolpe' | 'barraVazia' | 'orbita' | 'especial', boolean>>
>;

/** claude---(golpes-no-jogo) os params com o `ligado` de cada golpe (e da CPU) trocado pelo do painel */
export function comLigados(p: ParamsControles, ligados: GolpesLigados): ParamsControles {
  const um = <K extends NomeGolpe | 'cpu'>(k: K): ParamsControles[K] => (ligados[k] === undefined ? p[k] : { ...p[k], ligado: ligados[k] ? 1 : 0 });
  // claude---(investida-guiada) não mexe no ligado
  const investida = ligados.teleguiada === undefined ? um('investida') : { ...um('investida'), teleguiada: ligados.teleguiada ? 1 : 0 };
  const flag = (k: keyof GolpesLigados, atual: number): number => (ligados[k] === undefined ? atual : ligados[k] ? 1 : 0); // claude---(batalha-ativa)
  return { ...p, investida: { ...investida, duasFases: flag('duasFases', p.investida.duasFases), statusGolpe: flag('statusGolpe', p.investida.statusGolpe) },
    bloqueio: um('bloqueio'), desvio: um('desvio'), cpu: um('cpu'),
    barra: { ...p.barra, vazia: flag('barraVazia', p.barra.vazia) }, orbita: { ...p.orbita, ligado: flag('orbita', p.orbita.ligado) },
    especial: { ...p.especial, ligado: flag('especial', p.especial.ligado) } };
}

/**
 * claude---(batalha-ativa) a chave do tuning → o interruptor de `GolpesLigados` (os que não são o `ligado` do próprio grupo); as demais, o grupo
 * (`controles.<grupo>.ligado`)
 */
export const INTERRUPTOR_DA_CHAVE: Readonly<Record<string, keyof GolpesLigados>> = {
  'controles.investida.teleguiada': 'teleguiada', 'controles.investida.duasFases': 'duasFases', 'controles.investida.statusGolpe': 'statusGolpe',
  'controles.barra.vazia': 'barraVazia',
};

export function criarControlador(
  dados: Dados, regras: RegrasArcade, semente: number, cpu: readonly [boolean, boolean], cpuExplicita = true, ligados: GolpesLigados = {}
): Controlador | null {
  const compilados: ParamsControles | null = compilarControles(dados); // o mesmo desenho: o tsc confere
  const params = compilados && comLigados(compilados, ligados); // claude---(golpes-no-jogo)
  // claude---(gameplay-v2) toggle do dono: sem nenhum golpe ligado (o padrão), não há controlador; a rodada é a de antes, sem HUD de energia
  const algum = params !== null && (['investida', 'bloqueio', 'desvio'] as const).some((g) => golpeLigado(params, g));
  // claude---(controles-manuais) a CPU de golpes tem toggle próprio
  return params && algum && regras.danoEscala !== null ? new Controlador(
    params, semente, cpuExplicita || params.cpu.ligado >= 0.5 ? cpu : [false, false]
  ) : null;
}
