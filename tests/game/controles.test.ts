// claude---(controles-manuais) os golpes manuais no game (src/game/controles.ts, golpes.ts, cpu.ts): barra, um golpe por vez, mira, CPU
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarControles } from '../../src/content/compilar-controles.ts';
import { Controles } from '../../src/game/controles.ts';
import { decidirCpu } from '../../src/game/cpu.ts';
import { criarPrng } from '../../src/core/prng.ts';
import { comandosDoGolpe, direcaoInvestida, empurraoDoDesvio } from '../../src/game/golpes.ts';
import type { CorpoFoto, Foto, ParamsControles } from '../../src/game/controles-tipos.ts';
import type { Comando, ComandoGolpe, ComandoImpulso } from '../../src/sim/comandos.ts';

const dados = await carregarDadosNode();
// claude---(gameplay-v2) o padrão liga só a Investida; estes testes exercitam os três golpes
const PADRAO: ParamsControles = compilarControles(dados)!;
const P: ParamsControles = { ...PADRAO, investida: { ...PADRAO.investida, ligado: 1 }, bloqueio: { ...PADRAO.bloqueio, ligado: 1 }, desvio: { ...PADRAO.desvio, ligado: 1 } };
/** só a Investida ligada: o primeiro teste do plano v2 */
const SO_INVESTIDA: ParamsControles = { ...PADRAO, investida: { ...PADRAO.investida, ligado: 1 } };
const DT = 1 / 2000;

const corpo = (x: number, z: number, mais: Partial<CorpoFoto> = {}): CorpoFoto => ({ ativo: true, x, z, vx: 0, vz: 0, giro: 400, massa: 0.04, golpe: null, ...mais });
const foto = (a: CorpoFoto, b: CorpoFoto, tick = 0): Foto => ({ tick, dt: DT, raioFora: 0.18, corpos: [a, b] });
const golpeDe = (cs: readonly Comando[]): ComandoGolpe => cs.find((c) => c.tipo === 'golpe') as ComandoGolpe;
const impulsoDe = (cs: readonly Comando[]): ComandoImpulso => cs.find((c) => c.tipo === 'impulso') as ComandoImpulso;

describe('barra de energia e um golpe por vez', () => {
  it('começa em `inicial`, enche 0,20 por s com o bey ativo; não passa de 1; bey fora não enche', () => {
    const c = new Controles(P, 1, [false, false]);
    for (let t = 0; t < 1000; t++) c.aoTick(foto(corpo(0, 0), corpo(0.1, 0, { ativo: false }), t), []);
    expect(c.barra[0]).toBeCloseTo(P.barra.inicial + 0.5 * P.barra.enchePorSegundo, 6); // 0,5 s × enchePorSegundo claude---(golpes-patch)
    expect(c.barra[1]).toBe(P.barra.inicial);
    for (let t = 1000; t < 20000; t++) c.aoTick(foto(corpo(0, 0), corpo(0.1, 0), t), []);
    expect(c.barra[0]).toBe(1);
  });

  it('cada batida dá +0,11 repartido pela parcela de agressor (quem vinha para cima leva até 1,5×)', () => {
    const c = new Controles(P, 1, [false, false]);
    const antes = foto(corpo(-0.03, 0, { vx: 1 }), corpo(0.03, 0));
    c.aoTick(antes, []);
    const b0 = [...c.barra];
    c.aoTick({ ...antes, tick: 1 }, [{ tick: 0, tipo: 'choque', a: 0, b: 1, impulso: 1, materiais: ['metal', 'metal'] }]);
    const ganho = c.barra.map((x, i) => x - (b0[i] as number) - P.barra.enchePorSegundo * DT);
    expect(ganho[0]).toBeCloseTo(P.barra.porBatida * 1.5, 9); // o agressor
    expect(ganho[1]).toBeCloseTo(P.barra.porBatida * 0.5, 9);
  });

  it('o golpe custa barra: sem energia o pedido é recusado e a barra não muda; com energia sai e desconta', () => {
    const c = new Controles(P, 1, [false, false]);
    c.barra[0] = 0.5;
    c.pedir(0, 'investida'); // custa 1,0
    expect(c.aoTick(foto(corpo(0, 0), corpo(0.1, 0)), [])).toEqual([]);
    expect(c.ver().recusa).toMatchObject({ lado: 0, golpe: 'investida', motivo: 'sem energia' });
    c.barra[0] = 1;
    c.pedir(0, 'investida');
    const cs = c.aoTick(foto(corpo(0, 0), corpo(0.1, 0), 1), []);
    expect(cs).toEqual([]); // claude---(controles-manuais) a Investida abre pela preparação: a estocada sai ~0,25 s depois (tests/game/investida.test.ts)
    expect(c.ver().fase[0]).toBe('preparando');
    expect(c.barra[0]).toBeCloseTo(0, 3);
    const ao = c.aoTick(foto(corpo(0, 0), corpo(0.1, 0), 1 + Math.round(P.investida.preparacaoS / DT)), []);
    expect(ao.map((x) => x.tipo).sort()).toEqual(['golpe', 'impulso']);
    expect(ao.every((x) => x.tick === 1 + Math.round(P.investida.preparacaoS / DT) && x.corpo === 0)).toBe(true);
  });

  it('um golpe por vez: com a janela aberta (lida da foto) o pedido é recusado', () => {
    const c = new Controles(P, 1, [false, false]);
    c.barra[0] = 1;
    c.pedir(0, 'bloqueio');
    expect(c.aoTick(foto(corpo(0, 0, { golpe: 'desvio' }), corpo(0.1, 0)), [])).toEqual([]);
    expect(c.ver().recusa?.motivo).toBe('golpe em curso');
    expect(c.barra[0]).toBeGreaterThanOrEqual(1 - 1e-9);
  });

  it('os custos de barra: Investida 1,0 > Bloqueio 0,65 > Desvio 0,45; as janelas em ticks (a estocada 0,7 s, 2,0 s, 1,6 s)', () => {
    expect([P.investida.custo, P.bloqueio.custo, P.desvio.custo]).toEqual([1, 0.65, 0.45]);
    const f = foto(corpo(0, 0), corpo(0.1, 0));
    expect(['investida', 'bloqueio', 'desvio'].map((g) => golpeDe(comandosDoGolpe(g as 'investida', 0, f, P)).duracao)).toEqual([1400, 4000, 3200]);
  });
});

describe('os golpes como comandos', () => {
  it('a Investida: estocada na direção do rival (m·Δv), ataque ×1,0 e defesa ×1,0 (a força vem do impulso), acaba no 1º contato', () => {
    const cs = comandosDoGolpe('investida', 0, foto(corpo(0, 0), corpo(0.1, 0)), P);
    const J = impulsoDe(cs), G = golpeDe(cs);
    expect(J.impulso.x).toBeCloseTo(0.04 * P.investida.impulso, 9);
    expect(J.impulso.z).toBeCloseTo(0, 12);
    expect(J.custoGiro).toBe(P.investida.custoGiro);
    expect(G).toMatchObject({ ataque: P.investida.ataque, defesa: 1, teto: P.investida.tetoChoque, ateContato: true, devolve: 0, coice: 1 });
  });
  it('a mira prevê o rival que anda: mira à frente do rival (para onde ele vai), nunca para trás', () => {
    const me = corpo(0, 0), parado = corpo(0.1, 0.0), andando = corpo(0.1, 0, { vz: 0.5 });
    const d0 = direcaoInvestida(me, parado, P.investida), d1 = direcaoInvestida(me, andando, P.investida);
    expect(d0[1]).toBeCloseTo(0, 12);
    expect(d1[1]).toBeGreaterThan(0.05); // puxa para +z, onde o rival vai estar
    expect(d1[0]).toBeGreaterThan(0.8); // 0,855: 55% de puxada para o ponto previsto
    expect(Math.hypot(d1[0], d1[1])).toBeCloseTo(1, 12);
  });
  it('o Bloqueio: sem empurrão; coice ×0,35, defesa ×2,4, atrito ×2,2, devolve 1,35 (×2,2 nos 0,3 s do começo)', () => {
    const cs = comandosDoGolpe('bloqueio', 0, foto(corpo(0, 0), corpo(0.1, 0)), P);
    expect(impulsoDe(cs).impulso).toEqual({ x: 0, y: 0, z: 0 });
    expect(impulsoDe(cs).custoGiro).toBe(0.04);
    expect(golpeDe(cs)).toMatchObject({ ataque: P.bloqueio.ataque, defesa: P.bloqueio.defesa, coice: P.bloqueio.coice, atrito: P.bloqueio.atrito, devolve: 1.35, perfeitoTicks: 600, perfeitoMult: 2.2, ateContato: false });
  });
  it('o Desvio: impulso para longe do rival, sem custo de giro; defesa ×2,0, atrito ×0,45, ponta gasta metade', () => {
    const cs = comandosDoGolpe('desvio', 0, foto(corpo(0, 0), corpo(0.1, 0)), P);
    expect(impulsoDe(cs).impulso.x).toBeLessThan(0);
    expect(impulsoDe(cs).custoGiro).toBe(0);
    expect(golpeDe(cs)).toMatchObject({ ataque: P.desvio.ataque, defesa: 2, coice: 1.1, atrito: 0.45, giroPonta: 0.5 });
  });
  it('o Desvio perto da borda puxa para o centro, e a velocidade depois do impulso respeita o teto', () => {
    const borda = corpo(0.15, 0), rival = corpo(0.1, 0); // o rival está do lado do centro: fugir dele é ir para fora
    const { dir } = empurraoDoDesvio(borda, rival, 0.18, P.desvio);
    expect(dir[0]).toBeLessThan(0.9); // sem a borda seria +1 (para longe); com ela, o centro puxa de volta
    const rapido = corpo(0, 0, { vx: -0.7 });
    const { dir: d, dv } = empurraoDoDesvio(rapido, corpo(0.1, 0), 0.18, P.desvio);
    expect(Math.hypot(rapido.vx + dv * d[0], dv * d[1])).toBeLessThanOrEqual(P.desvio.velocidadeMax + 1e-12);
  });
  it('sem rival não há mira (Investida e Desvio saem vazios); o Bloqueio sai', () => {
    const f = foto(corpo(0, 0), corpo(0.1, 0, { ativo: false }));
    expect(comandosDoGolpe('investida', 0, f, P)).toEqual([]);
    expect(comandosDoGolpe('desvio', 0, f, P)).toEqual([]);
    expect(comandosDoGolpe('bloqueio', 0, f, P)).toHaveLength(2);
  });
});

describe('o triângulo sai dos multiplicadores', () => {
  // dano que cada lado leva por unidade de choque, com a conta de arcade-jogo.ts (atk e def dos beys = 1); a parcela de agressor
  // de quem investe é ~1 e a de quem foge é ~0
  const m = (g: 'investida' | 'bloqueio' | 'desvio') => ({ atk: P[g].ataque, def: P[g].defesa, devolve: g === 'bloqueio' ? P.bloqueio.devolve : 0 });
  const troca = (x: 'investida' | 'bloqueio' | 'desvio', y: 'investida' | 'bloqueio' | 'desvio', parcelaX: number): { x: number; y: number } => {
    const a = m(x), b = m(y);
    const emY = a.atk / b.def, emX = b.atk / a.def;
    return { x: emX + emY * b.def * b.devolve * parcelaX, y: emY + emX * a.def * a.devolve * (1 - parcelaX) };
  };
  it('Investida > Desvio: o desvio leva mais do que dá', () => { const t = troca('investida', 'desvio', 1); expect(t.y).toBeGreaterThan(t.x); });
  it('Bloqueio > Investida: a devolução faz o agressor levar mais do que dá', () => { const t = troca('investida', 'bloqueio', 1); expect(t.x).toBeGreaterThan(t.y * 2); });
  it('Desvio > Bloqueio: o contato empata (o desvio não vem para cima) e o Bloqueio paga o custo de giro', () => {
    const t = troca('bloqueio', 'desvio', 1);
    expect(Math.abs(t.x - t.y) / t.x).toBeLessThan(0.1); // 0,167 × 0,175
    expect(P.bloqueio.custoGiro).toBeGreaterThan(0);
    expect(P.bloqueio.custo).toBeGreaterThan(P.desvio.custo);
  });
});

describe('a CPU', () => {
  const perto = foto(corpo(0, 0), corpo(0.08, 0));
  const decisoes = (semente: number, f: Foto = perto, n = 300): (string | null)[] => {
    const prng = criarPrng(semente);
    return Array.from({ length: n }, () => decidirCpu(0, f, 1, P, prng));
  };
  it('é determinística pela semente (e a semente muda a sequência)', () => {
    expect(decisoes(7)).toEqual(decisoes(7));
    expect(decisoes(7)).not.toEqual(decisoes(8));
  });
  it('ataca se o rival está perto e há barra; fica parada se o rival está longe ou a barra não deixa', () => {
    const d = decisoes(3);
    expect(d.filter((x) => x === 'investida').length).toBeGreaterThan(200); // 82% das leituras (erro de 18%)
    expect(new Set(d)).toEqual(new Set(['investida', null]));
    expect(decisoes(3, foto(corpo(0, 0), corpo(0.5, 0))).every((x) => x === null)).toBe(true);
    expect(decidirCpu(0, perto, 0.5, P, criarPrng(3))).not.toBe('investida');
  });
  it('bloqueia ou desvia quando o rival investe', () => {
    const d = decisoes(5, foto(corpo(0, 0), corpo(0.08, 0, { golpe: 'investida' })));
    expect(new Set(d)).toEqual(new Set(['bloqueio', 'desvio', null]));
    expect(d.filter((x) => x === 'bloqueio').length).toBeGreaterThan(d.filter((x) => x === 'desvio').length); // pBloqueio 0,6
  });
  it('esquiva quando está perdendo (giro abaixo de 85% do rival)', () => {
    const d = decisoes(5, foto(corpo(0, 0, { giro: 200 }), corpo(0.2, 0, { giro: 400 })));
    expect(d).toContain('desvio');
  });
  it('a CPU cede ao humano: o lado dela não joga enquanto o jogador aperta (cedeS), e volta depois', () => {
    const c = new Controles(P, 9, [false, true]);
    c.barra[1] = 1;
    c.pedir(1, 'bloqueio'); // o humano do 2P
    const f = (t: number) => foto(corpo(0.08, 0), corpo(0, 0), t);
    expect(c.aoTick(f(0), []).some((x) => x.corpo === 1)).toBe(true);
    // dentro da janela de cedeS, nenhuma decisão da CPU sai para o lado 1 (mesmo nas ticks da cadência)
    let cedeu = true;
    for (let t = 1; t < 3000; t++) if (c.aoTick(f(t), []).some((x) => x.corpo === 1)) cedeu = false;
    expect(cedeu).toBe(true);
  });
});

// claude---(gameplay-v2) plano v2 aprovado pelo dono (04-10-2026): no padrão só a Investida existe
describe('toggles: padrão tudo desligado; só a Investida ligada', () => {
  it('no padrão nenhum golpe sai e a CPU não decide nada', () => {
    const c = new Controles(PADRAO, 1, [false, false]);
    c.barra[0] = 1;
    for (const g of ['investida', 'bloqueio', 'desvio'] as const) { c.pedir(0, g); expect(c.aoTick(foto(corpo(0, 0), corpo(0.05, 0)), [])).toEqual([]); }
    const prng = criarPrng(2);
    expect(Array.from({ length: 200 }, () => decidirCpu(0, foto(corpo(0, 0), corpo(0.05, 0)), 1, PADRAO, prng)).every((x) => x === null)).toBe(true);
  });
  it('Bloqueio e Desvio pedidos são recusados ("golpe desligado") e a barra não muda; a Investida sai', () => {
    const c = new Controles(SO_INVESTIDA, 1, [false, false]);
    c.barra[0] = 1;
    for (const g of ['bloqueio', 'desvio'] as const) {
      c.pedir(0, g);
      expect(c.aoTick(foto(corpo(0, 0), corpo(0.1, 0)), [])).toEqual([]);
      expect(c.ver().recusa).toMatchObject({ lado: 0, golpe: g, motivo: 'golpe desligado' });
      expect(c.barra[0]).toBe(1);
    }
    c.pedir(0, 'investida');
    c.aoTick(foto(corpo(0, 0), corpo(0.1, 0), 1), []);
    expect(c.ver().fase[0]).toBe('preparando'); // claude---(controles-manuais) a Investida abre pela preparação
  });
  it('a CPU do padrão nunca escolhe Bloqueio nem Desvio, nem contra a Investida nem perdendo', () => {
    const prng = criarPrng(5);
    const fotos = [foto(corpo(0, 0), corpo(0.08, 0, { golpe: 'investida' })), foto(corpo(0, 0, { giro: 200 }), corpo(0.08, 0, { giro: 400 }))];
    const d = fotos.flatMap((f) => Array.from({ length: 300 }, () => decidirCpu(0, f, 1, SO_INVESTIDA, prng)));
    expect(d.some((x) => x === 'bloqueio' || x === 'desvio')).toBe(false);
    expect(d).toContain('investida');
  });
});
