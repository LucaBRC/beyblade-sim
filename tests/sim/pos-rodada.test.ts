// claude---(pos-rodada)
// Pós-rodada: com a opção, o bey que sai continua simulado (voa, cai na mesa, para) e o fato 'saiu' sai uma vez,
// no mesmo tick de sem a opção. A mesa é um plano em volta do estádio; fora dela, o chão 0,75 m abaixo.
import { describe, it, expect } from 'vitest';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import type { Chao } from '../../src/sim/chao.ts';
import type { Arena } from '../../src/sim/arena.ts';
import type { Mesa } from '../../src/sim/mesa.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { criarMundo, enfileirar, passo, hashMundo, DT } from '../../src/sim/mundo.ts';
import type { Mundo } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const grau = Math.PI / 180;
const PAR = { atrito: 0, restituicao: 0.5 };
const ARENA: Arena = { raioFora: 0.18, saidas: [{ angulo: 0, largura: 60 * grau }], contato: { metal: PAR, plastico: PAR, borracha: PAR } };
const MADEIRA = { atrito: 0.4, restituicao: 0.4 };
const MESA: Mesa = {
  altura: 0, meiaLargura: 0.6, meiaProfundidade: 0.4, alturaChao: -0.75, raioEstadio: 0.2, contato: { metal: MADEIRA, plastico: MADEIRA, borracha: MADEIRA }
};

/** Fundo plano até 150 mm, parede de 50 mm entre 150 e 170 mm, aberta em ±30° de θ = 0; grade de ±200 mm. */
function estadio(): Chao {
  const n = 401, passo = 0.001, origem = -0.2;
  const alturas = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) for (let ix = 0; ix < n; ix++) {
    const x = origem + ix * passo, z = origem + iz * passo, r = Math.hypot(x, z);
    alturas[iz * n + ix] = r >= 0.15 && r <= 0.17 && Math.abs(Math.atan2(z, x)) > 30 * grau ? 0.05 : 0;
  }
  return criarChaoGrade({ n, passo, origem, alturas });
}

function mundo(pos: boolean, direcao: number, velocidade: number, chao = estadio(), x = 0): Mundo {
  const m = criarMundo({
    chao, beys: [specTeste({ ponta: { atrito: 0.3, raioGiro: 0.003 } })], semente: 1, materiais: tabelaUniforme(PAR), arena: ARENA,
    ...(pos ? { posRodada: { mesa: MESA } } : {}),
  });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(300), x, direcao, velocidade } });
  return m;
}

function rodar(m: Mundo, segundos: number, aoTick?: (m: Mundo) => void): Fato[] {
  const fatos: Fato[] = [];
  for (let i = 0; i < segundos / DT && (i === 0 || m.corpos.some((c) => c.ativo)); i++) { fatos.push(...passo(m)); aoTick?.(m); }
  return fatos;
}

describe('pós-rodada: o bey que sai continua', () => {
  it('sem a opção, congela na saída; com ela, sai no mesmo tick, com o mesmo estado até ali', () => {
    const sem = mundo(false, 0, 1.5), com = mundo(true, 0, 1.5);
    const fSem = rodar(sem, 3);
    const saiu = fSem.filter((f) => f.tipo === 'saiu');
    expect(saiu.length).toBe(1);
    const tSaida = saiu[0]!.tick;
    const fCom: Fato[] = [];
    while (com.tick <= tSaida) fCom.push(...passo(com));
    expect(fCom.filter((f) => f.tipo === 'saiu')).toEqual(saiu);
    expect(com.corpos[0]!.p).toEqual(sem.corpos[0]!.p);
    expect(com.corpos[0]!.L).toEqual(sem.corpos[0]!.L);
    expect(sem.corpos[0]!.ativo).toBe(false);
    expect(com.corpos[0]!.ativo).toBe(true);
  });

  it('com a opção: um só "saiu", cai na mesa, não atravessa o tampo e para em tempo finito', () => {
    const m = mundo(true, 0, 1.5);
    let menorY = Infinity, ativoDepois = 0, tSaida = -1;
    const fatos = rodar(m, 20, (w) => {
      const c = w.corpos[0]!;
      if (tSaida >= 0 && c.ativo) ativoDepois++;
      if (Math.hypot(c.p.x, c.p.z) > 0.21) menorY = Math.min(menorY, c.p.y);
      if (tSaida < 0 && Math.hypot(c.p.x, c.p.z) > ARENA.raioFora) tSaida = w.tick;
    });
    const c = m.corpos[0]!;
    console.log(
      `[pos-rodada] saída no tick ${tSaida}, ativo mais ${ativoDepois} ticks, repouso em (${
        c.p.x.toFixed(3)
      }, ${c.p.y.toFixed(4)}, ${c.p.z.toFixed(3)}), menor y do centro na mesa ${
        menorY.toFixed(4)
      }`
    );
    expect(fatos.filter((f) => f.tipo === 'saiu').length).toBe(1);
    expect(fatos.filter((f) => f.tipo === 'parou').length).toBe(0); // o corpo fora não emite mais nada
    expect(ativoDepois).toBeGreaterThan(200); // simulado depois da saída
    expect(c.ativo).toBe(false); // para (dorme) antes dos 20 s
    expect(Math.hypot(c.p.x, c.p.z)).toBeGreaterThan(0.2);
    expect(Math.abs(c.p.x)).toBeLessThan(MESA.meiaLargura);
    expect(menorY).toBeGreaterThan(MESA.altura - 0.001); // o centro nunca desce ao tampo: não atravessa
    expect(c.p.y).toBeLessThan(0.03);
  });

  it('passou da borda da mesa: cai no chão 0,75 m abaixo', () => {
    const m = mundo(true, 0, 4);
    rodar(m, 20);
    const c = m.corpos[0]!;
    expect(c.p.x).toBeGreaterThan(MESA.meiaLargura);
    expect(c.p.y).toBeGreaterThan(MESA.alturaChao - 0.001);
    expect(c.p.y).toBeLessThan(MESA.alturaChao + 0.03);
  });

  it('mesma semente, mesmo hash; com a opção o hash não é o de sem ela', () => {
    const a = mundo(true, 0, 1.5), b = mundo(true, 0, 1.5);
    rodar(a, 4); rodar(b, 4);
    expect(hashMundo(a)).toBe(hashMundo(b));
    const s = mundo(false, 0, 1.5);
    expect(hashMundo(s)).not.toBe(hashMundo(mundo(true, 0, 1.5)));
  });
});

describe('mesa', () => {
  it('o bey solto sobre ela fica parado, sem atravessar', () => {
    const m = criarMundo({ chao: criarChaoPlano(0), beys: [specTeste()], semente: 1, posRodada: { mesa: { ...MESA, raioEstadio: 0.1 } } });
    enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(300), x: 0.3, z: 0.2, alturaQueda: 0.005 } });
    let menor = Infinity;
    rodar(m, 1, (w) => { menor = Math.min(menor, w.corpos[0]!.p.y - w.corpos[0]!.spec.l); });
    const c = m.corpos[0]!;
    expect(menor).toBeGreaterThan(-0.0005);
    expect(Math.hypot(c.p.x - 0.3, c.p.z - 0.2)).toBeLessThan(0.002);
    expect(c.ativo).toBe(true);
  });

  it('fora do retângulo, o chão; dentro do raio do estádio, o chão de dentro', () => {
    const m = criarMundo({ chao: criarChaoPlano(0.01), beys: [], semente: 1, posRodada: { mesa: MESA } });
    expect(m.chao.altura(0, 0)).toBe(0.01);
    expect(m.chao.altura(0.5, 0.3)).toBe(0);
    expect(m.chao.altura(0.7, 0)).toBe(-0.75);
    expect(m.chao.altura(0, 0.45)).toBe(-0.75);
  });
});
