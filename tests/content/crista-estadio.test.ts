// claude---(estadio-real)
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');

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
    // claude---(crista-ressalto) só mexe de 2,5 mm por dentro (subida) a 17 mm por fora (descida) do raio da crista;
    // o piso de 16 mm morde sem o tuning (o meio da faixa de flancoFora, 15,7 mm, não passa)
    expect(Math.min(...d.map((x) => x.r - 125))).toBeGreaterThan(-2.5);
    expect(Math.max(...d.map((x) => x.r - 125))).toBeLessThan(17);
    expect(Math.max(...d.map((x) => x.r - 125))).toBeGreaterThan(16);
  });

  it('o pico não é achatado: o mapa com crista tem o pico da crista sobre o chão (±2%), no eixo +x', async () => {
    const { com, sem } = await comESem();
    const i = ((com.n - 1) / 2) * com.n + Math.round((0.125 - com.origem) / com.passo); // nó (125 mm, 0)
    expect(Math.abs(((com.alturas[i]! - sem.alturas[i]!) * 1000) / 2.12 - 1)).toBeLessThan(0.02);
  });

  it('ondulação angular (grade de 1 mm contra a subida de 2,5 mm): em cada setor de 10° há um nó a ≥ 85% da altura', async () => {
    const { com, sem } = await comESem();
    const d = diferencas(com, sem);
    const pior = Math.min(...Array.from({ length: 36 }, (_, s) => {
      return Math.max(...d.filter((x) => Math.floor((x.ang + 180) / 10) === s).map((x) => x.dif));
    }));
    console.log(`crista: pico mínimo por setor de 10° = ${((100 * pior) / 2.12).toFixed(1)}% da altura nominal`);
    expect(pior / 2.12).toBeGreaterThan(0.85);
  });

  // claude---(crista-ressalto) é o que prova "sem vale atrás da crista", no mapa compilado (tigela do dump + ressalto)
  it('sem vale: a altura nunca desce de r = 126 a 136 mm, em todos os ângulos (interpolação bilinear da grade)', async () => {
    const { com } = await comESem();
    const h = (x: number, z: number): number => { // x, z em m
      const fx = (x - com.origem) / com.passo, fz = (z - com.origem) / com.passo;
      const ix = Math.floor(fx), iz = Math.floor(fz), tx = fx - ix, tz = fz - iz;
      const a = (i: number, j: number) => com.alturas[j * com.n + i]!;
      return (a(ix, iz) * (1 - tx) + a(ix + 1, iz) * tx) * (1 - tz) + (a(ix, iz + 1) * (1 - tx) + a(ix + 1, iz + 1) * tx) * tz;
    };
    let piorDesce = 0, onde = '';
    for (let g = 0; g < 360; g += 1) {
      const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180);
      for (let r = 126; r < 136; r += 0.25) {
        const desce = h((r / 1000) * c, (r / 1000) * s) - h(((r + 0.25) / 1000) * c, ((r + 0.25) / 1000) * s);
        if (desce > piorDesce) { piorDesce = desce; onde = `${g}° r=${r}`; }
      }
    }
    console.log(`crista: maior descida de r = 126 a 136 mm = ${(piorDesce * 1e6).toFixed(3)} µm por 0,25 mm (${onde || 'nenhuma'})`);
    expect(piorDesce).toBeLessThanOrEqual(0);
  });

  it('faixas acopladas: combinação dentro das faixas mas com vale (altura 3, flancoFora 12) ou com parede dá erro claro', async () => {
    const { dados } = await comESem();
    const com = (t: Record<string, number>) => () => compilarEstadio('bb10', { ...dados, tuning: { ...dados.tuning, ...t } });
    expect(com({ 'estadios.bb10.crista.altura': 0.003, 'estadios.bb10.crista.flancoFora': 0.012 })).toThrow(/vale atrás da crista/);
    expect(com({ 'estadios.bb10.crista.altura': 0.003, 'estadios.bb10.crista.flancoFora': 0.017 })).toThrow(/íngreme demais/); // 1,5·3/1,452 = 3,1 mm > 2,5
    // 3 < 3,10
    expect(
      com({ 'estadios.bb10.crista.altura': 0.003, 'estadios.bb10.crista.flancoFora': 0.017, 'estadios.bb10.crista.flancoDentro': 0.003 })
    ).toThrow(/íngreme demais/);
    // 1,5·2,5/1,452 = 2,58
    expect(com({ 'estadios.bb10.crista.altura': 0.0025, 'estadios.bb10.crista.flancoFora': 0.017, 'estadios.bb10.crista.flancoDentro': 0.003 })).not.toThrow();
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
