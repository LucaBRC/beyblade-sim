// claude---(batalha-ativa) as propostas do doc arcade-ativo-resultado.md, todas atrás de toggle desligado: Investida em duas fases (A), barra vazia,
// status por golpe (§3) e Inclinar (C). Desligado, nada novo entra na fila (o hash e os replays de antes ficam iguais).
import { describe, it, expect } from 'vitest';
import { Controles } from '../../src/game/controles.ts';
import { cpuToca, sentidoDaCpu } from '../../src/game/cpu-ativa.ts';
import { escalaDoImpulso, preparacaoDe } from '../../src/game/investida-status.ts';
import { tentarToque } from '../../src/game/investida-toque.ts';
import { impulsoDeOrbita } from '../../src/game/orbita.ts';
import type { EstadoInvestida } from '../../src/game/investida.ts';
import type { Foto, ParamsControles } from '../../src/game/controles-tipos.ts';
import type { Comando, ComandoGolpe, ComandoImpulso } from '../../src/sim/comandos.ts';
import { DT, PADRAO, SO_INVESTIDA, corpo, foto } from './controles-base.ts';

const com = (
  investida: Partial<ParamsControles['investida']> = {}, resto: Partial<ParamsControles> = {}
): ParamsControles => ({ ...SO_INVESTIDA, ...resto, investida: { ...SO_INVESTIDA.investida, ...investida } });
const PI = SO_INVESTIDA.investida, PREP = Math.round(PI.preparacaoS / DT), TRAVA = Math.round(0.08 / DT);
const impulsos = (cs: readonly Comando[]): ComandoImpulso[] => cs.filter((c): c is ComandoImpulso => c.tipo === 'impulso');
const norma = (x: number, z: number): number => Math.sqrt(x * x + z * z);

/** Um jogo de mentira: o 1P na origem, o rival em `riv(t)`; pede a Investida no tick 10 e devolve os comandos por tick. */
function jogar(p: ParamsControles, riv: (t: number) => [number, number], ate: number, acao: (c: Controles, t: number) => void = () => {}) {
  const c = new Controles(p, 1, [false, false]);
  c.barra[0] = 1;
  const saida: { t: number; cs: Comando[] }[] = [];
  let janela: ComandoGolpe | null = null;
  for (let t = 0; t < ate; t++) {
    if (t === 10) c.pedir(0, 'investida');
    acao(c, t);
    const [x, z] = riv(t), aberta = janela !== null && t > janela.tick && t < janela.tick + janela.duracao; // o sim de mentira: a janela fica aberta até o teto
    const cs = c.aoTick(foto(corpo(0, 0, { golpe: aberta ? 'investida' : null }), corpo(x, z), t), []);
    for (const g of cs) if (g.tipo === 'golpe') janela = g;
    saida.push({ t, cs });
  }
  return { c, saida };
}

describe('A: Investida em duas fases', () => {
  const lado = (t: number): [number, number] => [0.1, t < 10 + PREP / 2 ? 0 : 0.1]; // o rival vai de +x para o canto (+x, +z) no meio da preparação
  it('desligada: a mira trava no pedido (como sempre)', () => {
    const { c } = jogar(com(), lado, 10 + PREP - 1);
    expect(c.ver().mira[0]![1]).toBeCloseTo(0, 6); // ainda aponta para +x
  });
  it('ligada: a preparação segue o rival e trava nos últimos travaS s', () => {
    const p = com({ duasFases: 1 }), mira: number[] = [];
    jogar(p, lado, 10 + PREP + 2, (c) => { mira.push(c.ver().mira[0]?.[1] ?? NaN); });
    const meio = mira[10 + PREP / 2 + 5]!, antesTrava = mira[10 + PREP - TRAVA - 2]!, fim = mira[10 + PREP - 2]!;
    expect(antesTrava).toBeGreaterThan(0.1); // virou para o canto
    expect(fim).toBeCloseTo(antesTrava, 9); // travou: nada mudou nos últimos 0,08 s mesmo com o rival andando
    expect(meio).toBeDefined();
  });
  it('a estocada: o toque gira a rota até 20°, gasta a barra e vale uma vez', () => {
    const rival = (t: number): [number, number] => [0.1, t < 10 + PREP + 5 ? 0 : 0.1]; // sai do cone depois do começo da estocada
    const p = com({ duasFases: 1 });
    // a barra pós-Investida está quase vazia: o teste a enche
    const { c, saida } = jogar(
      p, rival, 10 + PREP + 40, (ct, t) => { if (t === 10 + PREP + 19) ct.barra[0] = 1; if (t === 10 + PREP + 20 || t === 10 + PREP + 30) ct.corrigir(0); }
    );
    const tq = saida.filter((s) => s.t > 10 + PREP).flatMap((s) => impulsos(s.cs));
    expect(tq).toHaveLength(1); // o 2º toque é recusado
    expect(tq[0]!.tick).toBe(10 + PREP + 20);
    expect(tq[0]!.custoGiro).toBe(0);
    expect(tq[0]!.impulso.z).toBeGreaterThan(0); // para o lado do rival
    expect(c.barra[0]).toBeCloseTo(1 - PI.toqueCusto + 0.3 * 20 * DT, 3);
    expect(c.ver().recusa?.motivo).toBe('toque: toque já usado');
  });
  const est = (mira: [number, number]): EstadoInvestida => ({ fase: 'investindo', inicio: 100, fim: 1500, mira, contato: false });
  const f = (rx: number, rz: number, vx = 0.7): Foto => foto(corpo(0, 0, { vx }), corpo(rx, rz), 200);
  it('tentarToque: dentro do cone, sem barra e desligado recusam; fora do cone gira exatos 20° quando o rival está mais longe', () => {
    const p = com({ duasFases: 1 }).investida;
    expect(tentarToque(est([1, 0]), 0, f(0.1, 0.005), p, 1)).toMatchObject({ motivo: 'rival dentro do cone' });
    expect(tentarToque(est([1, 0]), 0, f(0.1, 0.1), p, 0.1)).toMatchObject({ motivo: 'sem energia' });
    expect(tentarToque(est([1, 0]), 0, f(0.1, 0.1), PI, 1)).toMatchObject({ motivo: 'duas fases desligada' });
    const t = tentarToque(est([1, 0]), 0, f(0, 0.1, 0.7), p, 1); // rival a 90° da mira
    if ('motivo' in t) throw new Error(t.motivo);
    expect(t.estado.mira[1]).toBeCloseTo(p.toqueSen, 9); // sen 20°
    expect(norma(...t.estado.mira)).toBeCloseTo(1, 9);
    expect(t.estado.toque).toBe(true);
  });
  it('dentro de 20° o toque aponta direto para o rival', () => {
    const p = com({ duasFases: 1, coneCos: 0.99 }).investida; // cone fino: 8°
    const t = tentarToque(est([1, 0]), 0, f(0.1, 0.03), p, 1); // ~17°
    if ('motivo' in t) throw new Error(t.motivo);
    expect(t.estado.mira[1] / t.estado.mira[0]).toBeCloseTo(0.3, 3);
  });
  it('as duas ligadas (duasFases + teleguiada): a preparação segue, a estocada é guiada e o toque fica recusado sem custo', () => {
    const p = com({ duasFases: 1, teleguiada: 1 });
    expect(tentarToque(est([1, 0]), 0, f(0, 0.1), p.investida, 1)).toMatchObject({ motivo: 'a teleguiada já segue o rival' });
    const rival = (t: number): [number, number] => [0.1, t < 10 + PREP + 5 ? 0 : 0.1];
    const mira: number[] = [];
    const { c, saida } = jogar(
      p, (t) => [0.1, t < 10 + PREP / 2 ? 0 : 0.1], 10 + PREP + 300,
      (ct, t) => { mira.push(ct.ver().mira[0]?.[1] ?? NaN); if (t === 10 + PREP + 19) ct.barra[0] = 1; if (t === 10 + PREP + 20) ct.corrigir(0); }
    );
    expect(mira[10 + PREP / 2 + 5]).toBeGreaterThan(0.1); // a preparação seguiu
    const dpois = saida.filter((s) => s.t > 10 + PREP).flatMap((s) => impulsos(s.cs));
    expect(dpois.length).toBeGreaterThan(5); // a guia, não o toque
    expect(dpois.every((j) => j.custoGiro === 0)).toBe(true);
    expect(c.ver().recusa?.motivo).toBe('toque: a teleguiada já segue o rival');
    expect(c.barra[0]).toBeCloseTo(1 + 0, 3); // nada gasto no toque (a barra cheia que o teste pôs)
    expect(rival(0)).toBeDefined();
  });
  it('a CPU pede o toque depois da reação, só na estocada e uma vez', () => {
    expect(cpuToca(est([1, 0]), f(0, 0), 100 + 1)).toBe(false); // foto.tick 200: 100 ticks desde o começo, reação de 101
    expect(cpuToca(est([1, 0]), f(0, 0), 100)).toBe(true);
    expect(cpuToca({ ...est([1, 0]), toque: true }, f(0, 0), 10)).toBe(false);
    expect(cpuToca({ ...est([1, 0]), fase: 'preparando' }, f(0, 0), 10)).toBe(false);
    expect(cpuToca(null, f(0, 0), 10)).toBe(false);
  });
});

describe('barra vazia', () => {
  it('desligada: começa em barra.inicial (0,7); ligada: 0', () => {
    expect(new Controles(com(), 1).barra).toEqual([0.7, 0.7]);
    expect(new Controles(com({}, { barra: { ...PADRAO.barra, vazia: 1 } }), 1).barra).toEqual([0, 0]);
  });
});

describe('status por golpe (§3)', () => {
  const p = com({ statusGolpe: 1 }).investida;
  it('desligado ou sem atributo na foto: tudo 1', () => {
    expect(escalaDoImpulso(corpo(0, 0, { atk: 1.5 }), PI)).toBe(1);
    expect(escalaDoImpulso(corpo(0, 0), p)).toBe(1);
    expect(preparacaoDe(corpo(0, 0, { spd: 1.5 }), PI)).toBe(PI.preparacaoS);
  });
  it('ligado: 1 + k·(ATK − 1), preso em 0,7–1,5; a preparação encurta com o SPD (até 0,06 s) e alonga com SPD baixo', () => {
    expect(escalaDoImpulso(corpo(0, 0, { atk: 1.5 }), p)).toBeCloseTo(1 + 0.25 * 0.5, 12);
    expect(escalaDoImpulso(corpo(0, 0, { atk: 9 }), p)).toBeCloseTo(1.125, 12); // preso em 1,5
    expect(escalaDoImpulso(corpo(0, 0, { atk: 0.7 }), p)).toBeCloseTo(0.925, 12);
    expect(preparacaoDe(corpo(0, 0, { spd: 1.5 }), p)).toBeCloseTo(PI.preparacaoS - 0.06, 12);
    expect(preparacaoDe(corpo(0, 0, { spd: 0.7 }), p)).toBeCloseTo(PI.preparacaoS + 0.036, 12);
  });
  it('o impulso da estocada sai escalado pelo ATK e só ele (dano, defesa e duração iguais)', () => {
    const lance = (atk: number) => {
      const c = new Controles(com({ statusGolpe: 1 }), 1, [false, false]); c.barra[0] = 1;
      let janela: Comando | undefined, imp: ComandoImpulso | undefined;
      for (let t = 0; t < 10 + PREP + 3; t++) {
        if (t === 10) c.pedir(0, 'investida');
        for (const g of c.aoTick(foto(corpo(0, 0, { atk }), corpo(0.1, 0), t), [])) { if (g.tipo === 'golpe') janela = g; if (g.tipo === 'impulso') imp = g; }
      }
      return { janela, imp: imp! };
    };
    const a = lance(1), b = lance(1.5);
    expect(b.imp.impulso.x / a.imp.impulso.x).toBeCloseTo(1.125, 9);
    expect(b.janela).toEqual(a.janela);
  });
});

describe('C: Inclinar', () => {
  const p = com({}, { orbita: { ligado: 1, aceleracao: 0.15, cadaS: 0.01 } }), N = Math.round(0.01 / DT);
  const f = (t: number, x = 0.1, z = 0): Foto => foto(corpo(x, z), corpo(-0.1, 0), t);
  it('radial: para o centro (-1) ou para a borda (+1), a cada cadaS s, com |Δv| = aceleração × cadaS', () => {
    const c = impulsoDeOrbita(0, -1, f(N), p)!, b = impulsoDeOrbita(0, 1, f(N), p)!;
    expect(c.impulso.x / 0.04).toBeCloseTo(-0.15 * 0.01, 12);
    expect(b.impulso.x / 0.04).toBeCloseTo(0.15 * 0.01, 12);
    expect(c.impulso.y).toBe(0); expect(c.custoGiro).toBe(0);
    expect(impulsoDeOrbita(0, -1, f(N + 1), p)).toBeNull(); // fora da cadência
    expect(impulsoDeOrbita(0, 0, f(N), p)).toBeNull();
    expect(impulsoDeOrbita(0, -1, f(N, 0, 0), p)).toBeNull(); // no centro não há direção
    expect(impulsoDeOrbita(0, -1, f(N), PADRAO)).toBeNull(); // desligado
  });
  it('o jogador segura: um impulso a cada N ticks; solta: para; sem barra', () => {
    const c = new Controles(p, 1, [false, false]), tem: number[] = [];
    for (let t = 0; t < 10 * N; t++) {
      if (t === 2 * N) c.inclinar(0, -1);
      if (t === 6 * N) c.inclinar(0, 0);
      const cs = c.aoTick(f(t), []);
      if (impulsos(cs).length) tem.push(t);
    }
    expect(tem).toEqual([2 * N, 3 * N, 4 * N, 5 * N]);
    expect(c.barra[0]).toBeCloseTo(0.7 + 0.3 * 10 * N * DT, 6); // só enche; Inclinar não gasta
  });
  it('a CPU vai para o centro na borda (e só então), cedendo ao humano', () => {
    expect(sentidoDaCpu(1, foto(corpo(0, 0), corpo(0.15, 0)), p)).toBe(-1); // 0,15 > 0,72 × 0,18
    expect(sentidoDaCpu(1, foto(corpo(0, 0), corpo(0.05, 0)), p)).toBe(0);
    expect(sentidoDaCpu(1, foto(corpo(0, 0), corpo(0.15, 0)), PADRAO)).toBe(0);
    const c = new Controles(p, 1, [false, true]);
    c.aoTick(foto(corpo(0, 0), corpo(0.15, 0), 0), []);
    const da = (t: number) => impulsos(c.aoTick(foto(corpo(0, 0), corpo(0.15, 0), t), [])).filter((x) => x.corpo === 1);
    const cpu = da(20 * N);
    expect(cpu).toHaveLength(1); // o humano nunca apertou: a CPU age
    expect(cpu[0]!.impulso.x).toBeLessThan(0); // para o centro
    c.inclinar(1, 1); da(21 * N); c.inclinar(1, 0); // o humano mexeu: a CPU cede cedeS s
    expect(da(22 * N).filter((x) => x.impulso.x < 0)).toHaveLength(0);
    expect(da(22 * N + Math.round(PADRAO.cpu.cedeS / DT) + N)).toHaveLength(1);
  });
});

describe('desligado: nada novo na fila', () => {
  it('o padrão (todos os toggles novos em 0) não muda a estocada: 1 janela + 1 impulso, e nenhum comando de Inclinar ou toque', () => {
    const { saida } = jogar(com(), () => [0.1, 0], 10 + PREP + 5, (c, t) => { if (t === 10 + PREP + 2) c.corrigir(0); c.inclinar(0, 0); });
    const todos = saida.flatMap((s) => s.cs);
    expect(todos.filter((c) => c.tipo === 'impulso')).toHaveLength(1);
    expect(todos.filter((c) => c.tipo === 'golpe')).toHaveLength(1);
  });
});
