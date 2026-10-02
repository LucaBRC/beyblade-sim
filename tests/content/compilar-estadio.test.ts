// claude---(content-teste-compilar-estadio)
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { compilarArena } from '../../src/content/compilar-arena.ts'; // claude---(content-1b)
import { medirParede } from '../../src/content/medir-parede.ts'; // claude---(estadio-real)
import { validarModulos } from '../../src/content/carregar.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts'; // claude---(content-1b)
import { base64Grade, modulosMinimos } from './fixtures.ts';

type Mod = { default: object };
const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..'); // claude---(content-1b)

describe('compilarEstadio', () => {
  it('decodifica a grade 3×3 em metros', () => {
    const d = validarModulos(modulosMinimos());
    expect(d.erros).toEqual([]);
    const e = compilarEstadio('e1', d);
    expect(e.n).toBe(3);
    expect(e.passo).toBeCloseTo(0.01, 12);
    expect(e.origem).toBeCloseTo(-0.01, 12);
    expect(e.alturas).toHaveLength(9);
    // valor i vale i × 0,5 mm
    for (let i = 0; i < 9; i++) expect(e.alturas[i]).toBeCloseTo(i * 0.0005, 12);
  });

  it('a escala vale para passo, origem e alturas', () => {
    const m = modulosMinimos();
    const est = (m['/data/estadios/e1.ts'] as Mod).default as { escala: object };
    m['/data/estadios/e1.ts'] = { default: { ...est, escala: { ...est.escala, si: 1.5 } } };
    const d = validarModulos(m);
    expect(d.erros).toEqual([]);
    const e = compilarEstadio('e1', d);
    expect(e.passo).toBeCloseTo(0.015, 12);
    expect(e.origem).toBeCloseTo(-0.015, 12);
    expect(e.alturas[8]).toBeCloseTo(8 * 0.0005 * 1.5, 12);
    expect(base64Grade()).toHaveLength(24);
  });

  it('estádio inexistente lança', () => {
    const d = validarModulos(modulosMinimos());
    expect(() => compilarEstadio('x', d)).toThrow("estádio 'x'");
  });
});

// claude---(content-1b) arena: saídas medidas no anel, raioFora do dado
const graus = (rad: number) => (rad * 180) / Math.PI;
const rad = (g: number) => (g * Math.PI) / 180;
/** Diferença angular em graus, no intervalo (−180, 180]. */
const difGraus = (a: number, b: number) => {
  let d = graus(a) - graus(b);
  d -= 360 * Math.round(d / 360);
  return d;
};

/**
 * Estádio sintético: grade 481×481 de 1 mm; entre r = 150 e 190 mm a altura só depende do ângulo
 * (parede de 50 mm, saída de 20 mm nos setores dados); fora dessa faixa, 5 mm.
 * claude---(estadio-real) a parede é finita (antes ia até a borda da grade) para a arena medir o raio de fora.
 */
function modulosComSaidas(centrosGraus: number[], larguraGraus: number): Record<string, unknown> {
  const n = 481, passoMm = 1, origemMm = -240, unidadeMm = 0.1;
  const bytes = new Uint8Array(n * n * 2);
  const vista = new DataView(bytes.buffer);
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      const x = origemMm + ix * passoMm, z = origemMm + iz * passoMm;
      let h = 5;
      if (Math.hypot(x, z) >= 150 && Math.hypot(x, z) <= 190) {
        const a = Math.atan2(z, x);
        const naSaida = centrosGraus.some((c) => Math.abs(difGraus(a, rad(c))) <= larguraGraus / 2);
        h = naSaida ? 20 : 50;
      }
      vista.setUint16((iz * n + ix) * 2, Math.round(h / unidadeMm), true);
    }
  }
  const m = modulosMinimos();
  m['/data/estadios/e1.alturas.gerado.ts'] = {
    default: { id: 'e1', origem: 'sintetico', n, passoMm, origemMm, unidadeMm, sigmaMm: 0, malhas: ['x'], base64: Buffer.from(bytes).toString('base64') },
  };
  return m;
}

describe('compilarArena', () => {
  it('acha 3 saídas de 50° nos setores certos (centro e largura em rad)', () => {
    const d = validarModulos(modulosComSaidas([30, 150, 270], 50));
    expect(d.erros).toEqual([]);
    const a = compilarArena('e1', d);
    expect(a.saidas).toHaveLength(3);
    const s = [...a.saidas].sort((x, y) => x.angulo - y.angulo);
    [30, 150, 270].forEach((c, i) => {
      expect(Math.abs(difGraus(s[i]!.angulo, rad(c)))).toBeLessThan(1);
      expect(Math.abs(graus(s[i]!.largura) - 50)).toBeLessThan(1.5);
    });
    // claude---(estadio-real) raioFora = face de fora da parede medida (190 mm, ±1) + margemFora do dado (meio de 3–10 mm)
    expect(Math.abs(a.raioFora - (0.19 + 0.0065))).toBeLessThan(0.001);
    expect(a.contato.metal.atrito).toBeGreaterThan(0); // claude---(arena-contato) faixa do dado resolvida
  });

  it('uma saída que passa pelo ângulo 0 (volta em 2π) é uma saída só', () => {
    const d = validarModulos(modulosComSaidas([0, 120, 240], 50));
    const a = compilarArena('e1', d);
    expect(a.saidas).toHaveLength(3);
    for (const c of [0, 120, 240]) {
      const s = a.saidas.find((x) => Math.abs(difGraus(x.angulo, rad(c))) < 1);
      expect(s, `saída em ${c}°`).toBeDefined();
      expect(Math.abs(graus(s!.largura) - 50)).toBeLessThan(1.5);
    }
    for (const s of a.saidas) {
      expect(s.angulo).toBeGreaterThanOrEqual(0);
      expect(s.angulo).toBeLessThan(2 * Math.PI);
    }
  });

  it('sem setor baixo no anel, não há saída', () => {
    const d = validarModulos(modulosComSaidas([], 50));
    expect(compilarArena('e1', d).saidas).toEqual([]);
  });

  it('estádio inexistente lança; anel fora da grade lança', () => {
    const d = validarModulos(modulosMinimos());
    expect(() => compilarArena('x', d)).toThrow("estádio 'x'");
    expect(() => compilarArena('e1', d)).toThrow(/anel/); // a grade 3×3 não chega a 172 mm
  });
});

// claude---(estadio-real) escala e arena do BB-10 contra a fonte (Fandom, Beystadium Attack Type: diâmetro total 34 cm)
describe('BB-10 real: escala e saídas', () => {
  it('a parede externa mede 340 mm (±2%) e a faixa da parede está dentro dela', async () => {
    const dados = await carregarDadosNode(raiz);
    const p = medirParede(compilarEstadio('bb10', dados));
    expect(Math.abs((2000 * p.externo) / 340 - 1)).toBeLessThan(0.02);
    expect(p.interno).toBeLessThan(p.anel);
    expect(p.anel).toBeLessThan(p.externo);
  });

  it('raioFora = parede externa + margem do dado (meio da faixa, 6,4 mm), e fica além da parede', async () => {
    const dados = await carregarDadosNode(raiz);
    const a = compilarArena('bb10', dados);
    const p = medirParede(compilarEstadio('bb10', dados));
    expect(a.raioFora).toBeGreaterThan(p.externo);
    expect(Math.abs(a.raioFora - (p.externo + 0.0064))).toBeLessThan(1e-9);
  });

  it('as 3 saídas ficam nos ângulos da malha (33,75°, 146,25° e 270°, ±1,5°) com ~67,5° (±3°)', async () => {
    const dados = await carregarDadosNode(raiz);
    const s = [...compilarArena('bb10', dados).saidas].sort((x, y) => x.angulo - y.angulo);
    expect(s).toHaveLength(3);
    [33.75, 146.25, 270].forEach((c, i) => {
      expect(Math.abs(difGraus(s[i]!.angulo, rad(c)))).toBeLessThan(1.5);
      expect(Math.abs(graus(s[i]!.largura) - 67.5)).toBeLessThan(3);
    });
  });
});

describe('compilarArena: BB-10 real', () => {
  it('exatamente 3 saídas, de 30° a 80°, separadas por ~120°', async () => {
    const dados = await carregarDadosNode(raiz);
    const a = compilarArena('bb10', dados);
    const s = [...a.saidas].sort((x, y) => x.angulo - y.angulo);
    console.log('bb10 saídas (centro° / largura°): ' + s.map((x) => `${graus(x.angulo).toFixed(1)} / ${graus(x.largura).toFixed(1)}`).join(' · '));
    expect(s).toHaveLength(3);
    for (const x of s) {
      expect(graus(x.largura)).toBeGreaterThanOrEqual(30);
      expect(graus(x.largura)).toBeLessThanOrEqual(80);
    }
    for (let i = 0; i < 3; i++) {
      const dif = Math.abs(difGraus(s[(i + 1) % 3]!.angulo, s[i]!.angulo));
      // o plano diz ~120° sem tolerância; no mapa do dump a parede de baixo é mais estreita (47° contra 58°),
      // então o espaçamento medido é 112°/124°/124°. Tolerância de 10° escolhida depois de ver o dado.
      expect(Math.abs(dif - 120)).toBeLessThanOrEqual(10);
    }
    expect(a.contato.metal.atrito).toBeGreaterThan(0); // claude---(arena-contato) faixa do dado resolvida
  });
});

// claude---(estadio-real) Tornado Ridge: 25 cm de diâmetro (raio 125 mm), 2,12 mm de altura (WBO, só pelo resumo da busca)
describe('compilarEstadio: Tornado Ridge do BB-10', () => {
  /** Dados reais, com e sem a crista; o resto é idêntico. */
  async function comESem() {
    const dados = await carregarDadosNode(raiz);
    const est = dados.estadios.get('bb10')!;
    const sem = { ...dados, estadios: new Map(dados.estadios).set('bb10', { ...est, crista: undefined }) };
    return { com: compilarEstadio('bb10', dados), sem: compilarEstadio('bb10', sem), dados };
  }
  /** Diferença com − sem, em mm, pelo raio (mm) do nó. */
  function diferencas(com: ReturnType<typeof compilarEstadio>, sem: ReturnType<typeof compilarEstadio>) {
    const lista: { r: number; ang: number; dif: number }[] = [];
    for (let i = 0; i < com.alturas.length; i++) {
      const dif = (com.alturas[i]! - sem.alturas[i]!) * 1000;
      if (dif === 0) continue;
      const x = (com.origem + (i % com.n) * com.passo) * 1000, z = (com.origem + Math.floor(i / com.n) * com.passo) * 1000;
      lista.push({ r: Math.hypot(x, z), ang: (Math.atan2(z, x) * 180) / Math.PI, dif });
    }
    return lista;
  }

  it('a crista tem a altura do dado (2,12 mm ±2%) e o raio do dado (125 mm)', async () => {
    const { com, sem } = await comESem();
    const d = diferencas(com, sem);
    const pico = d.reduce((a, b) => (b.dif > a.dif ? b : a));
    expect(Math.abs(pico.dif / 2.12 - 1)).toBeLessThan(0.02);
    expect(Math.abs(pico.r - 125)).toBeLessThan(0.5);
    // só mexe numa faixa de 6 mm de largura de base em volta de 125 mm
    expect(Math.max(...d.map((x) => Math.abs(x.r - 125)))).toBeLessThan(3);
  });

  it('o pico não é achatado: o mapa com crista tem o pico da crista sobre o chão (±2%), no eixo +x', async () => {
    const { com, sem } = await comESem();
    const i = ((com.n - 1) / 2) * com.n + Math.round((0.125 - com.origem) / com.passo); // nó (125 mm, 0)
    expect(Math.abs(((com.alturas[i]! - sem.alturas[i]!) * 1000) / 2.12 - 1)).toBeLessThan(0.02);
  });

  it('ondulação angular (grade de 1 mm contra base de 6 mm): em cada setor de 10° há um nó a ≥ 85% da altura', async () => {
    const { com, sem } = await comESem();
    const d = diferencas(com, sem);
    const pior = Math.min(...Array.from({ length: 36 }, (_, s) => {
      return Math.max(...d.filter((x) => Math.floor((x.ang + 180) / 10) === s).map((x) => x.dif));
    }));
    console.log(`crista: pico mínimo por setor de 10° = ${((100 * pior) / 2.12).toFixed(1)}% da altura nominal`);
    expect(pior / 2.12).toBeGreaterThan(0.85);
  });

  it('sem entrada no tuning, a altura é o meio da faixa; com tuning fora da faixa, lança erro', async () => {
    const { dados, sem } = await comESem();
    const semTuning = { ...dados, tuning: {} };
    const meio = compilarEstadio('bb10', semTuning);
    const pico = Math.max(...diferencas(meio, sem).map((x) => x.dif));
    expect(Math.abs(pico / 2.25 - 1)).toBeLessThan(0.02); // faixa 1,5–3 mm → 2,25 mm
    const fora = { ...dados, tuning: { 'estadios.bb10.crista.altura': 0.01 } };
    expect(() => compilarEstadio('bb10', fora)).toThrow(/fora da faixa/);
  });
});
