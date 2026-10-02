// claude---(manifold)
// Janela de profundidade do manifold (revisão da rodada 2): a profundidade que conta é a da normal; um
// ponto que já penetra é contato de verdade e não sai pela janela; o especulativo a mais de
// janelaProfundidade abaixo do mais fundo sai; o 1º ponto (do CCD) também passa pela janela, com a
// profundidade varrida (a do fim da rotação do tick, o motivo de ele ser o primeiro).
import { describe, it, expect } from 'vitest';
import { v, norm, dot, UP } from '../../src/core/vec3.ts';
import type { Chao } from '../../src/sim/chao.ts';
import { criarCorpo } from '../../src/sim/corpo.ts';
import { cascoDoPerfil } from '../../src/sim/contorno.ts';
import { contatosRodaChao } from '../../src/sim/manifold-roda.ts';
import { CONTATO_PADRAO, escolher } from '../../src/sim/manifold.ts';
import type { Candidato } from '../../src/sim/manifold.ts';
import { specTeste } from './apoio.ts';

const cand = (valor: number, ordem: number, ang: number, alcance?: number): Candidato =>
  ({ valor, ordem, ang, y: 0.02, ...(alcance === undefined ? {} : { alcance }) });
const valores = (cs: readonly Candidato[]) => cs.map((c) => c.valor);

describe('janela de profundidade (escolher)', () => {
  it('bey × bey: o especulativo além da janela fica fora; o de dentro e o que penetra ficam', () => {
    // mais fundo 0,3 mm: piso −0,2 mm
    const r = escolher([], [cand(0.0003, 0, 0), cand(-0.0003, 1, 1), cand(-0.0001, 2, 2), cand(0.00001, 3, 3)], CONTATO_PADRAO);
    expect(valores(r)).toEqual([0.0003, 0.00001, -0.0001]);
    // mais fundo 0,8 mm: piso 0,3 mm; o de 0,1 mm penetra e fica, o especulativo de −0,1 mm sai
    expect(valores(escolher([], [cand(0.0008, 0, 0), cand(-0.0001, 1, 1), cand(0.0001, 2, 2)], CONTATO_PADRAO))).toEqual([0.0008, 0.0001]);
  });

  it('o 1º ponto (CCD) passa pela janela com a profundidade varrida', () => {
    const outro = cand(0.0003, 1, 2);
    // agora 1 mm fora e varrida 0,9 mm fora: abaixo do piso (−0,2 mm), sai
    expect(valores(escolher([cand(-0.001, 0, 0, -0.0009)], [outro], CONTATO_PADRAO))).toEqual([0.0003]);
    // agora 1 mm fora, mas a varrida chega a 0,1 mm dentro: fica, e fica primeiro
    expect(valores(escolher([cand(-0.001, 0, 0, 0.0001)], [outro], CONTATO_PADRAO))).toEqual([-0.001, 0.0003]);
  });
});

describe('janela de profundidade (roda × estádio)', () => {
  // piso plano e parede quase vertical (89,4°) em z = Z0
  const Z0 = 0.06, INCLINE = 100;
  const parede: Chao = {
    altura: (_x, z) => Math.max(0, INCLINE * (z - Z0)),
    normal: (_x, z) => (z > Z0 ? norm(v(0, 1, -INCLINE)) : UP),
  };

  it('parede a 0,6 mm e piso a 0,05 mm: os dois ficam, cada um com a sua normal', () => {
    const c = criarCorpo(specTeste());
    const baixo = cascoDoPerfil(c.spec).reduce((m, k) => (k.y < m.y ? k : m));
    // em pé; o círculo de baixo 0,05 mm abaixo do piso e a borda em +z 0,6 mm dentro da parede
    c.p = v(0, -0.00005 - (baixo.y - c.spec.l), Z0 + 0.0006 - baixo.raio);
    const pontos = contatosRodaChao(c, parede, CONTATO_PADRAO);
    // 3 pontos: a parede nos dois círculos (o de cima a 0,52 mm: a parede tem 89,4°) e o piso
    expect(pontos).toHaveLength(3);
    const naParede = pontos.find((p) => p.normal.z < -0.9)!, noPiso = pontos.find((p) => dot(p.normal, UP) > 0.999)!;
    expect(naParede.profundidade).toBeCloseTo(0.0006, 5);
    expect(noPiso.profundidade).toBeCloseTo(0.00005, 7);
  });
});
