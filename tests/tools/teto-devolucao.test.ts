// claude---(teto-devolucao) a devolução do Arcade nunca faz o giro subir (toggle arcade.giro.teto)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArcade } from '../../src/content/compilar-arcade.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { DT } from '../../src/sim/mundo.ts';
import { numerosArcade, regrasArcade } from '../../src/regras/arcade.ts';
import type { RegrasArcade } from '../../src/regras/arcade.ts';
import { limitarGiro } from '../../src/regras/arcade-conservar.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import type { Corpo } from '../../src/sim/corpo.ts';
import type { BeySpec } from '../../src/sim/bey-spec.ts';
import { v } from '../../src/core/vec3.ts';

const base = await carregarDadosNode();
// os ajustes do dono no painel quando viu o ganho (05-10-2026): Maratona (ar 0,2, HP ×3), choque 45 N, sem dano extra, gasto mínimo
// (ponta e pancada 0,3), ring-out muito fácil (firmeza 0), cambaleio leve (eixo firme 31/s), parede ligada. claude---(opcoes-j) o conservar e o
// empurrão por ATK/DEF (1) que ele tinha ligados saíram do jogo: a trajetória até t0 muda, a propriedade (algum tick sozinho sobe sem o teto) não
const DONO = {
  'arcade.giro.ar': 0.2, 'arcade.vida.hp': 3, 'arcade.choque.forca': 45, 'arcade.dano.escalaDano': 0, 'arcade.dano.tetoDano': 0.1,
  'arcade.estabilidade.firmeza': 0, 'arcade.atracao.forca': 0, 'arcade.estabilidade.amortecimento': 31, 'arcade.giro.ponta': 0.3,
  'arcade.giro.pancada': 0.3, 'arcade.giro.parede': 1,
};
const nL = (c: Corpo): number => Math.hypot(c.L.x, c.L.y, c.L.z);

/** claude---(juntar-nuvem) revisão total §2.7: a PROPRIEDADE, não o tamanho do bug numa trajetória caótica. Storm Pegasus v2 entre
 * t0 e t1 (s), sem bey × bey: a maior subida relativa do |L| num tick (o teto ligado a partir de t0, o mesmo estado em t0). */
// claude---(opcoes-j) sem o conservar a semente 8 acaba em 1,8 s: a janela nova (semente 2, 9 → 10 s) achada por varredura
function maiorSubida(teto: boolean, s = 2, t0 = 9, t1 = 10): number {
  const dados = { ...base, tuning: { ...base.tuning, ...DONO } };
  const ctx = criarContexto(dados);
  const r = novaRodada(ctx, 'rock-leone-145wb', 'storm-pegasus-105rf-v2', s);
  while (r.mundo.tick * DT < t0 && !r.resultado) avancar(r, ctx);
  if (teto) (r.mundo as { arcade: RegrasArcade }).arcade = { ...r.mundo.arcade, tetoDevolucao: true };
  const c = r.mundo.corpos[1] as Corpo;
  let maior = -Infinity;
  while (r.mundo.tick * DT < t1 && !r.resultado) {
    const L0 = nL(c);
    avancar(r, ctx);
    if (r.mundo.emContato.size === 0) maior = Math.max(maior, (nL(c) - L0) / L0);
  }
  return maior;
}

describe('a devolução do Arcade nunca faz o giro subir (arcade.giro.teto)', () => {
  it('desligado: não entra no objeto nem no hash; ligado: entra, marcado com −18', () => {
    expect(compilarArcade(base).regras.tetoDevolucao).toBeUndefined();
    const lig = compilarArcade({ ...base, tuning: { ...base.tuning, 'arcade.giro.teto': 1 } }).regras;
    expect(lig.tetoDevolucao).toBe(true);
    const j = { forcaChoque: 45, giroPonta: 0.3 };
    expect(numerosArcade(regrasArcade({ ...j, tetoDevolucao: false }))).toEqual(numerosArcade(regrasArcade(j)));
    expect(numerosArcade(regrasArcade({ ...j, tetoDevolucao: true })).slice(-2)).toEqual([-18, 1]);
  });

  it('limitarGiro: a devolução só repõe até o |L| de antes (ou o que o solver deixou, se for maior)', () => {
    const c = { ...criarCorpo({} as BeySpec), ativo: true }; // só o L conta aqui
    c.L = v(0, -1.1, 0); // com a devolução: passou do começo do passo
    limitarGiro([c], [v(0, -1, 0)], [v(0, -0.9, 0)]);
    expect(nL(c)).toBeCloseTo(1, 12);
    c.L = v(0, -0.95, 0); // abaixo do alvo: fica
    limitarGiro([c], [v(0, -1, 0)], [v(0, -0.9, 0)]);
    expect(nL(c)).toBeCloseTo(0.95, 12);
    c.L = v(0, -1.3, 0); // o solver subiu (física, giros opostos): esse ganho fica, a devolução não passa dele
    limitarGiro([c], [v(0, -1, 0)], [v(0, -1.2, 0)]);
    expect(nL(c)).toBeCloseTo(1.2, 12);
  });

  // Medido (diag/diagnostico-batalhas/ganho-ponta.ts troca, semente 8, 22,6 → 23,6 s): sem o teto +4,23% (antes da calibração das
  // pontas; +0,47% depois); com ele −0,17%. claude---(juntar-nuvem) a regra: sem o teto algum tick sozinho sobe; com ele, nenhum.
  // claude---(opcoes-j) semente 2, 9 → 10 s, sem o conservar: +2,9e-5 sem o teto; −3,6e-7 com ele.
  it('o caso do dono: sem o teto o Storm sozinho ganha giro num tick; com o teto, nunca', () => {
    expect(maiorSubida(false)).toBeGreaterThan(0);
    expect(maiorSubida(true)).toBeLessThanOrEqual(1e-12);
  }, 60_000);
});
