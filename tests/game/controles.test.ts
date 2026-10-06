// claude---(controles-manuais) os golpes manuais no game (src/game/controles.ts, golpes.ts, cpu.ts): barra, um golpe por vez, mira, CPU // claude---(faxina)
// dividido em mais de um arquivo
import { describe, it, expect } from 'vitest';
import { Controles } from '../../src/game/controles.ts';
import { comandosDoGolpe, direcaoInvestida, empurraoDoDesvio } from '../../src/game/golpes.ts';
import { DT, P, corpo, foto, golpeDe, impulsoDe } from './controles-base.ts';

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
    expect(golpeDe(cs)).toMatchObject(
      {
        ataque: P.bloqueio.ataque, defesa: P.bloqueio.defesa, coice: P.bloqueio.coice, atrito: P.bloqueio.atrito, devolve: 1.35, perfeitoTicks: 600,
        perfeitoMult: 2.2, ateContato: false
      }
    );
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
  it(
    'Bloqueio > Investida: a devolução faz o agressor levar mais do que dá',
    () => { const t = troca('investida', 'bloqueio', 1); expect(t.x).toBeGreaterThan(t.y * 2); }
  );
  it('Desvio > Bloqueio: o contato empata (o desvio não vem para cima) e o Bloqueio paga o custo de giro', () => {
    const t = troca('bloqueio', 'desvio', 1);
    expect(Math.abs(t.x - t.y) / t.x).toBeLessThan(0.1); // 0,167 × 0,175
    expect(P.bloqueio.custoGiro).toBeGreaterThan(0);
    expect(P.bloqueio.custo).toBeGreaterThan(P.desvio.custo);
  });
});
