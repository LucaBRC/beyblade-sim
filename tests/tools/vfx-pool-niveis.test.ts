// claude---(vfx)
// VFX sem tela: classificação de nível pelos limiares, pares de materiais e o pool de partículas
// (teto duro, buffer fixo, recicla a mais velha, idade no tempo do render).
import { describe, it, expect } from 'vitest';
import { classificar, NIVEIS } from '../../src/tools/visao/vfx/niveis.ts';
import type { Limiares, LimiaresVfx } from '../../src/tools/visao/vfx/niveis.ts';
import { classeDe } from '../../src/tools/visao/vfx/parametros.ts';
import { Emissor, novosSinais } from '../../src/tools/visao/vfx/emissor.ts';
import { eventoDeTeste } from '../../src/tools/visao/vfx/evento.ts';
import { LOOKS } from '../../src/tools/visao/vfx/looks.ts';
import { C, CAMPOS, Pool, novoMolde } from '../../src/tools/visao/vfx/pool.ts';
import type { Camadas } from '../../src/tools/visao/vfx/receitas.ts';

const L: Limiares = { leve: 1, medio: 2, forte: 4, fortissimo: 8 };
const LIM: LimiaresVfx = { impulsoBeyBey: L, forcaEstadio: L, deslizamentoMinimo: 1 };

describe('níveis de impacto pelos limiares', () => {
  it('abaixo de leve é toque; cada limiar exato já é do nível de cima; logo abaixo é do de baixo', () => {
    expect(classificar(0, L)).toBe(0);
    expect(classificar(0.999999, L)).toBe(0);
    expect(classificar(1, L)).toBe(1);
    expect(classificar(1.999999, L)).toBe(1);
    expect(classificar(2, L)).toBe(2);
    expect(classificar(3.999999, L)).toBe(2);
    expect(classificar(4, L)).toBe(3);
    expect(classificar(7.999999, L)).toBe(3);
    expect(classificar(8, L)).toBe(4);
    expect(classificar(1e9, L)).toBe(4);
  });
  it('NaN e negativo são toque, e os cinco nomes existem', () => {
    expect(classificar(NaN, L)).toBe(0);
    expect(classificar(-5, L)).toBe(0);
    expect(NIVEIS).toEqual(['toque', 'leve', 'médio', 'forte', 'fortíssimo']);
  });
  it('o par de materiais escolhe a receita', () => {
    expect(classeDe(['metal', 'metal'])).toBe('faisca');
    expect(classeDe(['metal', 'borracha'])).toBe('borracha');
    expect(classeDe(['borracha', 'plastico'])).toBe('borracha');
    expect(classeDe(['metal', 'plastico'])).toBe('misto');
    expect(classeDe(['plastico', 'plastico'])).toBe('plastico');
  });
});

const camadas = (c: number): Camadas => ({ faiscas: new Pool(c), brilhos: new Pool(c), aneis: new Pool(c), fumacas: new Pool(c) });

describe('pool de partículas', () => {
  it('nunca passa do teto nem realoca o buffer, mesmo com milhares de emissões', () => {
    const p = new Pool(50), buffer = p.d, m = novoMolde();
    for (let i = 0; i < 5000; i++) { m.vida = 1 + (i % 7); p.emitir(m); expect(p.n).toBeLessThanOrEqual(50); }
    expect(p.n).toBe(50);
    expect(p.d).toBe(buffer);
    expect(p.d.length).toBe(50 * CAMPOS);
  });
  it('cheio, a nova substitui a de menor vida restante', () => {
    const p = new Pool(3), m = novoMolde();
    [5, 1, 9].forEach((v, i) => { m.vida = v; m.x = i; p.emitir(m); });
    m.vida = 4; m.x = 99; p.emitir(m);
    expect([...Array(3).keys()].map((i) => p.d[i * CAMPOS + C.x])).toEqual([0, 99, 2]);
  });
  it('definirTeto corta o que passa do novo teto; teto 0 não emite', () => {
    const p = new Pool(10), m = novoMolde();
    for (let i = 0; i < 10; i++) p.emitir(m);
    p.definirTeto(4);
    expect(p.n).toBe(4);
    p.definirTeto(0);
    p.emitir(m);
    expect(p.n).toBe(0);
    p.definirTeto(1000);
    expect(p.teto).toBe(10);
  });
  it('a vida vence pelo dt do render: dt 0 congela, dt grande mata, e o chão quica', () => {
    const p = new Pool(8), m = novoMolde();
    m.vida = 0.1; m.vy = 1; p.emitir(m);
    p.atualizar(0);
    expect(p.n).toBe(1);
    expect(p.d[C.y]).toBe(0);
    p.atualizar(0.05);
    expect(p.d[C.y]).toBeCloseTo(0.05, 6);
    p.atualizar(0.06);
    expect(p.n).toBe(0);
    m.vida = 1; m.vy = -2; m.y = 0.01; m.quica = 0.5; p.emitir(m);
    p.atualizar(0.01, () => 0.005);
    expect(p.d[C.y]).toBeCloseTo(0.005, 6);
    expect(p.d[C.vy]).toBeGreaterThan(0);
  });
});

describe('emissor: a quantidade cresce com o nível e o buffer é fixo', () => {
  const faiscasDo = (nivelMag: number, look: number): number => {
    const c = camadas(10000), e = new Emissor(c, LIM, [0xe0504a, 0x5a8dee], 0.005);
    e.alvo.look = LOOKS[look]!;
    e.processar(eventoDeTeste(0, 0, 0, 0, nivelMag), novosSinais());
    return c.faiscas.n;
  };
  it('faíscas: toque < leve < médio < forte < fortíssimo, em todos os looks', () => {
    for (let look = 0; look < LOOKS.length; look++) {
      const n = [0.5, 1, 2, 4, 8].map((m) => faiscasDo(m, look));
      for (let i = 1; i < n.length; i++) expect(n[i]).toBeGreaterThan(n[i - 1] as number);
    }
  });
  // claude---(vfx-gemini)
  it('forte e fortíssimo pedem hitstop; médio não; forte é menor que fortíssimo', () => {
    const e = new Emissor(camadas(2000), LIM, [0xe0504a, 0x5a8dee], 0.005);
    e.alvo.look = LOOKS[1]!;
    const forte = novosSinais(), fort = novosSinais(), medio = novosSinais();
    e.processar(eventoDeTeste(0, 0, 0, 0, 4), forte);
    e.processar(eventoDeTeste(0, 0, 0, 0, 8), fort);
    e.processar(eventoDeTeste(0, 0, 0, 0, 2), medio);
    expect(medio.hitstop).toBe(0);
    expect(forte.hitstop).toBeGreaterThan(0);
    expect(forte.hitstop).toBeLessThan(fort.hitstop);
    expect(forte.tremor).toBeGreaterThan(0);
    expect(fort.hitstop).toBeGreaterThanOrEqual(0.06);
    expect(fort.hitstop).toBeLessThanOrEqual(0.12);
    expect(fort.clarao).toBeGreaterThan(forte.clarao);
  });
  it('só o look 3 pede o quadro de anime', () => {
    const anime = LOOKS.map((look) => {
      const e = new Emissor(camadas(2000), LIM, [0xe0504a, 0x5a8dee], 0.005), s = novosSinais();
      e.alvo.look = look;
      e.processar(eventoDeTeste(0, 0, 0, 0, 8), s);
      return s.anime;
    });
    expect(anime).toEqual([0, 0, 1]);
  });
  it('inundar de fortíssimos não passa do teto de nenhum pool', () => {
    const c = camadas(60), e = new Emissor(c, LIM, [0xe0504a, 0x5a8dee], 0.005), s = novosSinais();
    for (let i = 0; i < 200; i++) e.processar(eventoDeTeste(i, 0, 0, 0, 8), s);
    for (const pool of Object.values(c)) { expect(pool.n).toBeLessThanOrEqual(60); expect(pool.d.length).toBe(60 * CAMPOS); }
    expect(c.faiscas.n).toBe(60);
  });
});
