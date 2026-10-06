// claude---(investida-guiada) a estocada teleguiada (src/game/investida-guia.ts): com o toggle, impulsos que viram a velocidade para o
// rival, cada um com |Δv| ≤ guiaAceleracao × guiaCadaS, até o 1º contato; sem ele, só o impulso de sempre.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarControles } from '../../src/content/compilar-controles.ts';
import { Controles } from '../../src/game/controles.ts';
import { impulsoDaGuia } from '../../src/game/investida-guia.ts';
import { comLigados } from '../../src/tools/controles/controlador.ts';
import type { CorpoFoto, Foto, ParamsControles } from '../../src/game/controles-tipos.ts';
import type { Comando, ComandoGolpe, ComandoImpulso, Fato } from '../../src/sim/comandos.ts';

const dados = await carregarDadosNode();
const BASE = compilarControles(dados)!;
const com = (teleguiada: number): ParamsControles => ({ ...BASE, investida: { ...BASE.investida, ligado: 1, teleguiada } });
const DT = 1 / 2000, M = 0.04;
const PI = BASE.investida, N = Math.round(PI.guiaCadaS / DT), DVMAX = PI.guiaAceleracao * N * DT;
const PREP = Math.round(PI.preparacaoS / DT), EST = Math.round(PI.duracao / DT), INICIO = 10 + PREP;

const corpo = (x: number, z: number, mais: Partial<CorpoFoto> = {}): CorpoFoto => (
  { ativo: true, x, z, vx: 0, vz: 0, giro: 400, massa: M, golpe: null, ...mais }
);
const foto = (a: CorpoFoto, b: CorpoFoto, tick: number): Foto => ({ tick, dt: DT, raioFora: 0.18, corpos: [a, b] });
const impulsos = (cs: readonly Comando[]): ComandoImpulso[] => cs.filter((c): c is ComandoImpulso => c.tipo === 'impulso');
const norma = (x: number, z: number): number => Math.sqrt(x * x + z * z);

/** O sim de mentira do investida.test.ts, com o bey andando a `vx` em +x e o rival em +z a `vRival` (a janela fica aberta até o teto). */
function jogar(p: ParamsControles, choqueEm = Infinity, vx = PI.impulso, vRival = 0.5) {
  const c = new Controles(p, 1, [false, false]);
  c.barra[0] = 1;
  const cmds: Comando[] = [];
  let janela: ComandoGolpe | null = null;
  for (let t = 0; t < INICIO + EST + 5; t++) {
    if (t === 10) c.pedir(0, 'investida');
    const aberta = janela !== null && t > janela.tick && t < janela.tick + janela.duracao;
    const fatos: Fato[] = t === choqueEm + 1 ? [{ tick: choqueEm, tipo: 'choque', a: 0, b: 1, impulso: 1, materiais: ['metal', 'metal'] }] : [];
    const saida = c.aoTick(foto(corpo(0, 0, { vx, golpe: aberta ? 'investida' : null }), corpo(0.1, 0.02 + vRival * t * DT, { vz: vRival }), t), fatos);
    for (const g of saida) if (g.tipo === 'golpe') janela = g;
    cmds.push(...saida);
  }
  return cmds;
}

describe('a guia, pura', () => {
  const p = com(1).investida;
  it('vira a velocidade para o rival que anda de lado, com |Δv| no limite e custo de giro 0', () => {
    const f = foto(corpo(0, 0, { vx: 0.7 }), corpo(0.05, 0.05, { vz: 0.6 }), 1000 + N);
    const J = impulsoDaGuia(1000, 0, f, p)!;
    expect(J.custoGiro).toBe(0);
    expect(J.impulso.y).toBe(0);
    expect(J.impulso.z).toBeGreaterThan(0); // para o lado do rival
    expect(norma(J.impulso.x, J.impulso.z) / M).toBeLessThanOrEqual(DVMAX + 1e-12);
    expect(norma(J.impulso.x, J.impulso.z) / M).toBeCloseTo(DVMAX, 12); // a curva pede mais que o limite: sai no limite
  });

  it('fora da cadência, no tick do começo, sem rival ou desligada: nada', () => {
    const f = (t: number, riv = corpo(0.05, 0.05)) => foto(corpo(0, 0, { vx: 0.7 }), riv, t);
    expect(impulsoDaGuia(1000, 0, f(1000 + N + 1), p)).toBeNull();
    expect(impulsoDaGuia(1000, 0, f(1000), p)).toBeNull();
    expect(impulsoDaGuia(1000, 0, f(1000 + N, corpo(0.05, 0.05, { ativo: false })), p)).toBeNull();
    expect(impulsoDaGuia(1000, 0, f(1000 + N), com(0).investida)).toBeNull();
  });

  it('já indo para o rival na velocidade do impulso: Δv ≈ 0, não emite', () => {
    const f = foto(corpo(0, 0, { vx: PI.impulso }), corpo(0.1, 0), 1000 + 2 * N);
    expect(impulsoDaGuia(1000, 0, f, p)).toBeNull();
  });

  it('parado: o Δv vai todo na direção do rival (repõe até o impulso), no limite', () => {
    const J = impulsoDaGuia(1000, 0, foto(corpo(0, 0), corpo(0, -0.1), 1000 + N), p)!;
    expect(J.impulso.x).toBeCloseTo(0, 12);
    expect(J.impulso.z / M).toBeCloseTo(-Math.min(DVMAX, PI.impulso), 12);
  });
});

describe('a estocada com a guia', () => {
  it('ligada: impulsos de custo 0 a cada N ticks na estocada, todos virando para o rival (+z) e no limite', () => {
    const js = impulsos(jogar(com(1)));
    const [primeiro, ...guia] = js;
    expect(primeiro!.tick).toBe(INICIO);
    expect(primeiro!.custoGiro).toBe(PI.custoGiro);
    expect(guia.length).toBeGreaterThan(10);
    for (const j of guia) {
      expect((j.tick - INICIO) % N).toBe(0);
      expect(j.tick).toBeLessThan(INICIO + EST);
      expect(j.custoGiro).toBe(0);
      expect(j.impulso.z).toBeGreaterThan(0);
      expect(norma(j.impulso.x, j.impulso.z) / M).toBeLessThanOrEqual(DVMAX + 1e-12);
    }
  });

  it('o 1º contato para a guia', () => {
    const choque = INICIO + 5 * N + 3;
    const guia = impulsos(jogar(com(1), choque)).slice(1);
    expect(guia.length).toBe(5);
    expect(guia.every((j) => j.tick <= choque)).toBe(true);
  });

  it('desligada: só o impulso de sempre', () => {
    const js = impulsos(jogar(com(0)));
    expect(js).toHaveLength(1);
    expect(js[0]!.tick).toBe(INICIO);
  });

  it('o painel F liga a guia por cima do tuning sem mexer no ligado da Investida', () => {
    const p = comLigados(com(0), { teleguiada: true });
    expect(p.investida.teleguiada).toBe(1);
    expect(p.investida.ligado).toBe(1);
    expect(comLigados(com(1), { teleguiada: false }).investida).toMatchObject({ teleguiada: 0, ligado: 1 });
    expect(comLigados(com(1), {}).investida.teleguiada).toBe(1);
  });
});
