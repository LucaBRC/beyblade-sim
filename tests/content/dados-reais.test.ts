// claude---(content-teste-dados-reais)
// Roda só quando o pipeline já gerou as geometrias reais.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const raiz = join(fileURLToPath(new URL('.', import.meta.url)), '..', '..');
const prontas = existsSync(join(raiz, 'data', 'geometria', 'mw-storm.gerado.ts'));
const alturasProntas = existsSync(join(raiz, 'data', 'estadios', 'bb10.alturas.gerado.ts'));
const mm = (x: number) => x * 1000;

describe('dados reais do slice', () => {
  it('os 37 contornos gerados carregam; só a L-Drago II e o R145 têm borracha', async () => { // claude---(beys-lote-a)
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros.filter((e) => e.startsWith('data/contornos/'))).toEqual([]);
    expect([...dados.contornos.keys()].sort()).toEqual([ // claude---(beys-lote-a)
      'cw-aries', 'cw-bull', 'cw-capricorn', 'cw-eagle', 'cw-fireblaze', 'cw-l-drago-ii', 'cw-leone', 'cw-libra', 'cw-pegasus',
      'cw-pegasus-ii', 'cw-sagittario', 'cw-scorpio', 'cw-unicorno', 'cw-wolf', 'cw-zurafa',
      'mw-burn', 'mw-dark', 'mw-earth', 'mw-flame', 'mw-galaxy', 'mw-meteo', 'mw-ray', 'mw-rock', 'mw-storm',
      'tr-105', 'tr-135', 'tr-145', 'tr-c145', 'tr-d125', 'tr-df145', 'tr-ed145', 'tr-h145', 'tr-lw105', 'tr-m145', 'tr-r145', 'tr-t125',
      'tr-w105',
    ]);
    expect([...dados.contornos.values()].filter((c) => c.borracha).map((c) => c.id).sort()).toEqual(['cw-l-drago-ii', 'tr-r145']);
  });

  it.skipIf(!prontas)('carrega sem erros e os 15 beys compilam dentro das faixas físicas', async () => { // claude---(beys-lote-a)
    const dados = await carregarDadosNode(raiz);
    expect(dados.erros).toEqual([]);
    expect([...dados.beys.keys()].sort()).toEqual([ // claude---(beys-lote-a)
      'burn-fireblaze-135ms', 'dark-bull-h145sd', 'dark-wolf-df145fs', 'earth-eagle-145wd', 'flame-libra-t125es', 'flame-sagittario-c145s',
      'galaxy-pegasus-w105r2f', 'meteo-l-drago-lw105lf', 'ray-unicorno-d125cs', 'rock-aries-ed145b', 'rock-leone-145wb', 'rock-scorpio-t125jb',
      'rock-zurafa-r145wb', 'storm-capricorn-m145q', 'storm-pegasus-105rf']);

    const linhas = ['bey | m g | I3 kg·m² | I1 kg·m² | l mm | raio mm | base mm'];
    const casos = [...dados.beys.values()].map((bey) => {
      const { face, clearWheel, metalWheel, track, tip } = bey.pecas;
      const somaPecas =
        dados.faces.get(face)!.massa.si + dados.clearWheels.get(clearWheel)!.massa.si +
        dados.metalWheels.get(metalWheel)!.massa.si + dados.tracks.get(track)!.massa.si +
        dados.tips.get(tip)!.massa.si;
      const spec = compilarBey(bey.id, dados);
      linhas.push([
        bey.id, (spec.massa * 1000).toFixed(2), spec.I3.toExponential(3), spec.I1.toExponential(3),
        mm(spec.l).toFixed(2), mm(spec.roda.raio).toFixed(2), mm(spec.roda.alturaBase).toFixed(2),
      ].join(' | '));
      return { spec, somaPecas };
    });
    console.log(linhas.join('\n'));
    for (const t of dados.tracks.values()) {
      const gm = dados.geometrias.get(t.geometria)!;
      console.log(`track ${t.id}: malha ${mm(gm.yMax - gm.yMin).toFixed(2)} mm, declarada ${mm(t.altura.si).toFixed(2)} mm`);
    }

    for (const { spec, somaPecas } of casos) {
      expect(Math.abs(spec.massa - somaPecas) * 1000).toBeLessThan(0.01);
      expect(spec.massa * 1000).toBeGreaterThan(34);
      expect(spec.massa * 1000).toBeLessThan(41);
      expect(spec.I3).toBeGreaterThan(6e-6);
      expect(spec.I3).toBeLessThan(1.5e-5);
      expect(spec.I1).toBeGreaterThan(3e-6);
      expect(spec.I1).toBeLessThan(1.2e-5);
      expect(mm(spec.l)).toBeGreaterThan(14);
      expect(mm(spec.l)).toBeLessThan(24); // altura da roda (até 18 mm) + centro da roda (~4 mm)
      expect(mm(spec.roda.raio)).toBeGreaterThan(20);
      expect(mm(spec.roda.raio)).toBeLessThan(26);
    }
  });

  it.skipIf(!prontas || !alturasProntas)('estádio BB-10 compila', async () => {
    const dados = await carregarDadosNode(raiz);
    const e = compilarEstadio('bb10', dados);
    expect(e.alturas).toHaveLength(e.n * e.n);
    const maior = e.alturas.reduce((a, b) => Math.max(a, b), 0);
    console.log(`bb10: n=${e.n}, passo=${(e.passo * 1000).toFixed(2)} mm, altura máx=${(maior * 1000).toFixed(1)} mm`);
    expect(maior).toBeGreaterThan(0);
  });
});
