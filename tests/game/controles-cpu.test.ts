// claude---(faxina)
// A CPU e os toggles dos golpes (continuação de controles.test.ts).
import { describe, it, expect } from 'vitest';
import { Controles } from '../../src/game/controles.ts';
import { decidirCpu } from '../../src/game/cpu.ts';
import { criarPrng } from '../../src/core/prng.ts';
import type { Foto } from '../../src/game/controles-tipos.ts';
import { PADRAO, P, SO_INVESTIDA, corpo, foto } from './controles-base.ts';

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
