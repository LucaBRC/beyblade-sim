// claude---(faxina)
// O que os testes de controles dividem: dados, parâmetros e os construtores de foto.
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarControles } from '../../src/content/compilar-controles.ts';
import type { CorpoFoto, Foto, ParamsControles } from '../../src/game/controles-tipos.ts';
import type { Comando, ComandoGolpe, ComandoImpulso } from '../../src/sim/comandos.ts';
export const dados = await carregarDadosNode();
// claude---(gameplay-v2) o padrão liga só a Investida; estes testes exercitam os três golpes
export const PADRAO: ParamsControles = compilarControles(dados)!;
export const P: ParamsControles = {
  ...PADRAO, investida: { ...PADRAO.investida, ligado: 1 }, bloqueio: { ...PADRAO.bloqueio, ligado: 1 }, desvio: { ...PADRAO.desvio, ligado: 1 }
};
/** só a Investida ligada: o primeiro teste do plano v2 */
export const SO_INVESTIDA: ParamsControles = { ...PADRAO, investida: { ...PADRAO.investida, ligado: 1 } };
export const DT = 1 / 2000;

export const corpo = (x: number, z: number, mais: Partial<CorpoFoto> = {}): CorpoFoto => (
  { ativo: true, x, z, vx: 0, vz: 0, giro: 400, massa: 0.04, golpe: null, ...mais }
);
export const foto = (a: CorpoFoto, b: CorpoFoto, tick = 0): Foto => ({ tick, dt: DT, raioFora: 0.18, corpos: [a, b] });
export const golpeDe = (cs: readonly Comando[]): ComandoGolpe => cs.find((c) => c.tipo === 'golpe') as ComandoGolpe;
export const impulsoDe = (cs: readonly Comando[]): ComandoImpulso => cs.find((c) => c.tipo === 'impulso') as ComandoImpulso;
