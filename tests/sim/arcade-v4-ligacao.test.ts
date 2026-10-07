// claude---(atributos-v4) passo 1b: o T1 ligado no passo (arcade-v4-ligacao.ts). Teto do par no parBeys pelo c.v, guarda depois do disparo,
// moagem, rearme, golpe usado antes (crítica independente, A), o −24 fora do dano, e a consistência v_ap do parBeys = g.antes no jogo de verdade.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { aplicarDano, novoEstadoArcade, numerosEstadoArcade } from '../../src/regras/arcade-jogo.ts';
import { golpeDoParV4 } from '../../src/regras/arcade-v4-ligacao.ts';
import { aproximacao } from '../../src/regras/arcade-coice.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import type { FimDoSolver, Ganchos } from '../../src/sim/ganchos.ts';
import type { Corpo } from '../../src/sim/corpo.ts';

const dados = await carregarDadosNode();
const com = (t: Record<string, number>) => ({ ...dados, tuning: { ...dados.tuning, ...t } });
const V4 = compilarArcade(com({ 'arcade.atributos.modelo': 2 })).regras;
const V3 = compilarArcade(dados).regras;
const DT = 0.0005;

/** dois corpos de massa m em x = 0 e 0,04 m; o 0 vem a v0 m/s contra o 1 parado */
const cena = (v0: number, m = 0.0438) => {
  const corpo = (x: number, vx: number) => (
    {
      ativo: true, p: { x, y: 0, z: 0 }, v: { x: vx, y: 0, z: 0 }, L: { x: 0, y: 1, z: 0 }, q: { x: 0, y: 0, z: 0, w: 1 },
      spec: { massa: m, I1: 1e-5, I3: 1e-5 },
    }
  );
  return [corpo(0, v0), corpo(0.04, 0)] as unknown as Corpo[];
};
/** um passo: o teto do parBeys (N) e, depois do "solver", o aplicarDano com jn no par (o g.antes = o c.v, como o ganchoDoSolver grava) */
function passo(e: ReturnType<typeof novoEstadoArcade>, cs: Corpo[], jn: number, tick = 100, golpe = 1): number {
  const F = golpeDoParV4(V4, e, cs, 0, 1, tick, DT, golpe) * (V4.forcaChoque as number);
  e.golpes.antes[0] = cs[0]!.v; e.golpes.antes[1] = cs[1]!.v;
  aplicarDano(cs, V4, e, jn > 0 ? [{ i: 0, j: 1, inicio: 0, fim: 1 }] : [], [jn], tick, DT);
  return F;
}
const abrir = (e: ReturnType<typeof novoEstadoArcade>) => { passo(e, cena(0.5), 0.02); for (let t = 0; t < 6; t++) passo(e, cena(0.5), 0); };

describe('1b: o T1 no passo', () => {
  it('com o v4: forcaChoque = fRef do T1, v4.choque com os padrões congelados (cfdef915)', () => {
    expect(V4.forcaChoque).toBe(45);
    expect(V4.v4?.choque).toMatchObject({ fRef: 45, muRef: 0.0219, vRef: 0.252, vmin: 0.252, fMax: 125, fAbertura: 45, aberturaS: 0, soPrimeiroTick: 0 });
  });
  it('sem o v4, o multiplicador é o tetoGolpe de sempre (nada muda no v3)', () => {
    const e = novoEstadoArcade(2);
    expect(golpeDoParV4(V3, e, cena(1), 0, 1, 100, DT, 1)).toBe(1);
    expect(golpeDoParV4(V3, e, cena(1), 0, 1, 100, DT, 3)).toBe(3);
    expect(numerosEstadoArcade(V3, e)).not.toContain(-24);
  });
  it('(c) o 1º impacto do par fica na abertura (45 N); depois, (a) 2× a velocidade dá ≥ 1,8× a força', () => {
    const e = novoEstadoArcade(2);
    expect(passo(e, cena(1), 0.02)).toBe(45); // abertura
    for (let t = 0; t < 6; t++) passo(e, cena(0.3), 0); // rearma
    const f1 = passo(e, cena(0.3), 0.02);
    for (let t = 0; t < 6; t++) passo(e, cena(0.3), 0);
    const f2 = passo(e, cena(0.6), 0.02);
    expect(f1).toBeGreaterThan(45);
    expect(f2 / f1).toBeGreaterThanOrEqual(1.8);
  });
  it('(d) a moagem usa o F guardado no disparo, mesmo devagar; rearmar volta a calcular', () => {
    const e = novoEstadoArcade(2);
    abrir(e);
    const f = passo(e, cena(0.6), 0.02);
    for (let t = 0; t < 10; t++) expect(passo(e, cena(0.05), t === 5 ? 0 : 0.01)).toBe(f); // um buraco de 1 tick não rearma
    for (let t = 0; t < 6; t++) passo(e, cena(0.05), 0);
    expect(passo(e, cena(0.05), 0.01)).toBe(45);
  });
  it('(d2) abaixo do vmin não há impacto novo: F = fRef e nada guardado', () => {
    const e = novoEstadoArcade(2);
    abrir(e);
    expect(passo(e, cena(0.2), 0.02)).toBe(45);
    expect(passo(e, cena(1), 0.02)).toBe(45); // ainda desarmado (moagem), sem F guardado
  });
  it('(g) golpe usado no começo e depois um impacto fora de janela: o F sobe com a velocidade (o v_ap vem do c.v)', () => {
    const e = novoEstadoArcade(2);
    e.golpes.usou = true;
    abrir(e);
    e.golpes.antes[0] = null; e.golpes.antes[1] = null; // o que o prepararGolpes deixa no parBeys fora de janela, depois do 1º golpe
    const lento = golpeDoParV4(V4, e, cena(0.3), 0, 1, 100, DT, 1), rapido = golpeDoParV4(V4, e, cena(0.6), 0, 1, 100, DT, 1);
    expect(lento * 45).toBeGreaterThan(45);
    expect(rapido / lento).toBeGreaterThanOrEqual(1.8);
  });
  it('(e) a Investida: F = max(F, 45·3) no teto; o guardado é o natural', () => {
    const e = novoEstadoArcade(2);
    abrir(e);
    expect(passo(e, cena(0.3), 0.02, 100, 3)).toBe(135);
    expect(passo(e, cena(0.05), 0.01)).toBeLessThan(135);
  });
  it('(h) o −24 entra no hash sem o danoEscala (fora do bloco do dano)', () => {
    const sem = { ...V4, danoEscala: null }, e = novoEstadoArcade(2);
    golpeDoParV4(sem, e, cena(0.6), 0, 1, 100, DT, 1);
    e.golpes.antes[0] = cena(0.6)[0]!.v; e.golpes.antes[1] = { x: 0, y: 0, z: 0 };
    aplicarDano(cena(0.6), sem, e, [{ i: 0, j: 1, inicio: 0, fim: 1 }], [0.02], 100, DT);
    expect(numerosEstadoArcade(sem, e)).toContain(-24);
  });
});

describe('1b: consistência da fonte do v_ap no jogo de verdade', () => {
  it('em cada tick com impulso, o v_ap do parBeys (c.v) é o mesmo do g.antes que o disparosCoice lê', () => {
    const d = com({ 'arcade.atributos.modelo': 2 }), ctx = criarContexto(d, 'bb10');
    const r = novaRodada(ctx, 'storm-pegasus-105rf', 'rock-leone-145wb', 7919, compilarArcade(d));
    type Mundo = { ganchos: { -readonly [K in keyof Ganchos]: Ganchos[K] }; estadoArcade: ReturnType<typeof novoEstadoArcade>; corpos: Corpo[] };
    const m = r.mundo as unknown as Mundo & { tick: number };
    const orig = m.ganchos.depoisDoSolver!;
    let conferidos = 0;
    m.ganchos.depoisDoSolver = (x: FimDoSolver) => {
      if (x.pares.length) {
        const e = m.estadoArcade;
        expect(e.choqueV4.vApTick[1]).toBeCloseTo(aproximacao(e.golpes, m.corpos, 0, 1), 12);
        conferidos++;
      }
      orig(x);
    };
    while (!r.resultado && m.tick < 3 / DT) avancar(r, ctx);
    expect(conferidos).toBeGreaterThan(0);
  });
});
