// claude---(estadio-arena)
// O estádio arena carrega pelo caminho do bb10 (compilarEstadio/compilarArena/compilarMesa) sem mudar o compilador:
// as 4 saídas saem medidas do mapa, e uma rodada curta de Pegasus × L-Drago termina.
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import { compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { compilarMesa } from '../../src/content/compilar-mesa.ts';
import { criarBancada, rodarDuelo } from '../../src/tools/bancada/duelo.ts';

const dados = await carregarDadosNode();
const GRAU = Math.PI / 180;

describe('estádio arena: dado e ligação', () => {
  it('carrega sem erro e compila: grade em m, parede e mesa', () => {
    expect(dados.erros.filter((e) => e.includes('arena'))).toEqual([]);
    const g = compilarEstadio('arena', dados);
    expect(g.passo).toBeCloseTo(0.001, 9);
    expect(g.ressalto).toBeUndefined(); // a crista já vem no mapa
    const mesa = compilarMesa('arena', dados);
    if (mesa) {
      expect(mesa.altura).toBe(0);
      expect(mesa.raioEstadio).toBeGreaterThan(0.227);
      expect(mesa.raioEstadio).toBeLessThan(0.24);
    }
  });

  it('4 saídas medidas no mapa em 45°, 135°, 225° e 315°, cada uma com ~0,30 rad (±0,15)', () => { // claude---(estadio-arena) ±0,26 → ±0,15
    const a = compilarArena('arena', dados);
    expect(a.saidas).toHaveLength(4);
    a.saidas.forEach((s, k) => {
      expect(Math.abs(s.angulo - (45 + 90 * k) * GRAU)).toBeLessThan(1 * GRAU);
      expect(Math.abs(s.largura - 0.3)).toBeLessThan(0.04);
    });
    // raio de fora = face de fora (~227 mm) + 6,4 mm
    expect(a.raioFora).toBeGreaterThan(0.229);
    expect(a.raioFora).toBeLessThan(0.237);
  });

  it('Pegasus × L-Drago (semente 1, física pura) termina em menos de 75 s', () => {
    const banc = criarBancada(dados, 'arena');
    const d = rodarDuelo(banc, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 1, { tetoSegundos: 75 });
    expect(d.fatos.some((f) => f.tipo === 'saiu' || f.tipo === 'parou')).toBe(true);
  }, 120_000);
});
