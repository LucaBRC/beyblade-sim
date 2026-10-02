// claude---(testes-arena)
// Portão 5: a parede devolve e a saída elimina, num estádio sintético.
// Fundo plano até r = 150 mm; parede de 50 mm entre 150 e 170 mm, aberta num setor de 60° em
// torno de θ = 0 (a saída). Fora da grade o chão some.
import { describe, it, expect } from 'vitest';
import { criarChaoGrade } from '../../src/sim/chao-grade.ts';
import type { Arena } from '../../src/sim/arena.ts';
import { saidaNoAngulo } from '../../src/sim/arena.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { criarMundo, enfileirar, passo, DT } from '../../src/sim/mundo.ts';
import type { Fato } from '../../src/sim/comandos.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const grau = Math.PI / 180;
const PAR = { atrito: 0, restituicao: 0.5 }; // claude---(arena-contato)
const ARENA: Arena = { raioFora: 0.18, saidas: [{ angulo: 0, largura: 60 * grau }], contato: { metal: PAR, plastico: PAR, borracha: PAR } };

function estadioSintetico() {
  const n = 401, passo = 0.001, origem = -0.2;
  const alturas = new Float64Array(n * n);
  for (let iz = 0; iz < n; iz++) {
    for (let ix = 0; ix < n; ix++) {
      const x = origem + ix * passo, z = origem + iz * passo;
      const r = Math.hypot(x, z);
      const naSaida = Math.abs(Math.atan2(z, x)) <= 30 * grau;
      alturas[iz * n + ix] = r >= 0.15 && r <= 0.17 && !naSaida ? 0.05 : 0;
    }
  }
  return criarChaoGrade({ n, passo, origem, alturas });
}

/** Bey liso (sem atrito na ponta nem na parede), lançado do centro na direção dada. */
function lancarDoCentro(direcao: number, velocidade: number) {
  const m = criarMundo({
    chao: estadioSintetico(),
    beys: [specTeste({ ponta: { atrito: 0 } })],
    semente: 1,
    materiais: tabelaUniforme({ atrito: 0, restituicao: 0.5 }),
    arena: ARENA,
  });
  enfileirar(m, { tick: 0, tipo: 'lancar', corpo: 0, params: { ...lancamentoParado(300), direcao, velocidade } });
  return m;
}

function rodar(m: ReturnType<typeof lancarDoCentro>, segundos: number): Fato[] {
  const fatos: Fato[] = [];
  for (let i = 0; i < segundos / DT; i++) {
    fatos.push(...passo(m));
    if (!m.corpos[0]!.ativo) break;
  }
  return fatos;
}

describe('arena (portão 5)', () => {
  it('saidaNoAngulo acha a saída pelo ângulo, dando a volta em 2π', () => {
    expect(saidaNoAngulo(ARENA, 10 * grau)).toBe(0);
    expect(saidaNoAngulo(ARENA, 2 * Math.PI - 10 * grau)).toBe(0);
    expect(saidaNoAngulo(ARENA, 90 * grau)).toBeNull();
  });

  it('lançado contra a saída, sai pela saída 0 e para de simular', () => {
    const m = lancarDoCentro(0, 1.5);
    const fatos = rodar(m, 0.5);
    expect(fatos.find((f) => f.tipo === 'saiu')).toMatchObject({ tipo: 'saiu', corpo: 0, saida: 0 });
    expect(m.corpos[0]!.ativo).toBe(false);
  });

  it('lançado contra a parede, volta com parte da velocidade e não sai', () => {
    const v0 = 1.0;
    const m = lancarDoCentro(90 * grau, v0);
    const fatos = rodar(m, 0.4);
    expect(fatos.some((f) => f.tipo === 'saiu')).toBe(false);
    const c = m.corpos[0]!;
    expect(c.v.z).toBeLessThan(-0.25 * v0); // voltou
    expect(c.v.z).toBeGreaterThan(-0.55 * v0); // perdeu energia (e = 0,5 e parte vira giro do corpo)
    expect(Math.hypot(c.p.x, c.p.z)).toBeLessThan(0.15);
  });
});
