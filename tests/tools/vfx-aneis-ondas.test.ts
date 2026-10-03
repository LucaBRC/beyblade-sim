// claude---(vfx-gemini)
// Teste para conferir a onda de choque (anéis deitados no piso)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada, CADA_CONTATO } from '../../src/tools/visao/batalha.ts';
import type { Choque } from '../../src/tools/visao/batalha.ts';
import { limiaresDe } from '../../src/tools/visao/vfx/niveis.ts';
import { NucleoVfx } from '../../src/tools/visao/vfx/nucleo.ts';
import { DT } from '../../src/sim/mundo.ts';
import { C, CAMPOS } from '../../src/tools/visao/vfx/pool.ts';

const dados = await carregarDadosNode();
const ctx = criarContexto(dados);
const lim = limiaresDe(dados.vfx!);
const v = (x: number, y: number, z: number) => ({ x, y, z });

function pronto() {
  const rodada = novaRodada(ctx, 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', 3);
  const nucleo = new NucleoVfx(lim, [0, 0], CADA_CONTATO * DT);
  nucleo.novaRodada(rodada, ctx);
  return { rodada, nucleo };
}

function rodarChoque(impulso: number) {
  const { rodada, nucleo } = pronto();
  const choque: Choque = { ponto: v(0, 0.01, 0), normal: v(1, 0, 0), tick: 1, impulso, materiais: ['metal', 'metal'], a: 0, b: 1 };
  nucleo.aoTick(rodada, [choque]);
  nucleo.quadro(1 / 60, 1, 0.01);
  return nucleo;
}

describe('Ondas de choque no piso', () => {
  it('forte emite 1 onda no piso, fortíssimo emite 2; a normal deles é (0,1,0)', () => {
    const forte = rodarChoque(lim.impulsoBeyBey.forte * 1.1);
    const fort = rodarChoque(lim.impulsoBeyBey.fortissimo * 1.1);

    // Forte: 2 anéis (1 perpendicular, 1 no piso)
    expect(forte.camadas.aneis.n).toBe(2);
    // Fortíssimo: 3 anéis (1 perpendicular, 2 no piso)
    expect(fort.camadas.aneis.n).toBe(3);

    // Verificar as normais dos anéis do forte
    const fNy0 = forte.camadas.aneis.d[C.ny]!;
    const fNy1 = forte.camadas.aneis.d[CAMPOS + C.ny]!;
    expect(fNy0).toBe(0); // perpendicular (a normal do choque é 1,0,0)
    expect(fNy1).toBe(1); // deitado no piso (normal 0,1,0)

    // Verificar as normais do fortíssimo
    const ftNy0 = fort.camadas.aneis.d[C.ny]!;
    const ftNy1 = fort.camadas.aneis.d[CAMPOS + C.ny]!;
    const ftNy2 = fort.camadas.aneis.d[CAMPOS * 2 + C.ny]!;
    expect(ftNy0).toBe(0);
    expect(ftNy1).toBe(1);
    expect(ftNy2).toBe(1);

    // Verificar que o segundo anel do fortíssimo (i=2) começa maior
    const ftTam0_1 = fort.camadas.aneis.d[CAMPOS + C.tam0]!;
    const ftTam0_2 = fort.camadas.aneis.d[CAMPOS * 2 + C.tam0]!;
    expect(ftTam0_2).toBeGreaterThan(ftTam0_1);
  });
});
