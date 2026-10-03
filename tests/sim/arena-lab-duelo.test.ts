// claude---(arena-lab)
// Teste-referência 4: duelo com a parede alta e fechada (o lab-padrao sem as aberturas, com os blocos).
// No `npm test` vão só os primeiros 12 s de jogo: ninguém sai, e quem parar para por giro (`sem-giro`).
// A rodada até os dois pararem, com o tempo e o LAD de cada um, é o modo duelo-longo da bancada:
//   node src/tools/bancada/lab.ts duelo-longo
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarBancadaLab, labFechado, rodarDueloLongo } from '../../src/tools/bancada/lab.ts';

const dados = await carregarDadosNode();
const banc = criarBancadaLab(dados, labFechado(dados));

describe('teste-referência 4: duelo com parede alta e fechada', () => {
  it('lab fechado: sem saídas na arena e a parede é um anel inteiro (mais os blocos)', () => {
    expect(banc.arena.saidas).toHaveLength(0);
    expect(banc.lab.parametros.parede!.segmentos[0]!.setor).toBeNull();
  });

  it('Storm Pegasus × Meteo L-Drago, semente 1, 12 s: ninguém sai; quem parar é por sem-giro', () => {
    const d = rodarDueloLongo(banc, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 1, 12);
    for (const p of d.paradas) console.log(`[duelo lab fechado] bey ${p.corpo}: parou (${p.motivo}) em ${p.segundos.toFixed(2)} s · LAD ${p.lad.toFixed(2)} s`);
    console.log(`[duelo lab fechado] ${d.paradas.length} paradas, ${d.saidas.length} saídas em ${d.segundos.toFixed(2)} s`);
    expect(d.saidas).toHaveLength(0);
    for (const p of d.paradas) expect(p.motivo).toBe('sem-giro');
    expect(d.segundos).toBeCloseTo(12, 6);
  });
});
