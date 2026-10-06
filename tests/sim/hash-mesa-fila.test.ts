// claude---(hash-mesa-fila)
// D3: a crista que segura e o parado que segue entram no hash quando ligados (marcadores −19 e −20), sem mudá-lo desligados;
// a crista é só da batalha (a bancada não a liga, nem com o tuning ligado). D4: a fila de comandos não é varrida a cada tick.
import { describe, it, expect } from 'vitest';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import type { Arena } from '../../src/sim/arena.ts';
import type { Mesa } from '../../src/sim/mesa.ts';
import { tabelaUniforme } from '../../src/sim/materiais.ts';
import { enfileirar, passo, hashMundo } from '../../src/sim/mundo.ts';
import { criarMundoDeJogo } from '../../src/regras/mundo.ts'; // claude---(a2-ganchos)
import { comandosDoTick } from '../../src/sim/fila-comandos.ts';
import type { Comando } from '../../src/sim/comandos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { compilarArena } from '../../src/content/compilar-arena.ts';
import { criarContexto } from '../../src/tools/visao/batalha.ts';
import { specTeste, lancamentoParado } from './apoio.ts';

const PAR = { atrito: 0.3, restituicao: 0.5 };
const CONTATO = { metal: PAR, plastico: PAR, borracha: PAR };
const arena = (crista?: { raio: number; largura: number; vPassa: number }): Arena => (
  { raioFora: 0.5, saidas: [], contato: CONTATO, ...(crista ? { cristaSegura: crista } : {}) }
);
const mesa = (segue: boolean): Mesa => (
  { altura: -1, meiaLargura: 2, meiaProfundidade: 2, alturaChao: -2, raioEstadio: 1, contato: CONTATO, ...(segue ? { paradoSegue: true as const } : {}) }
);

const hash = (a: Arena, m?: Mesa) => hashMundo(
  criarMundoDeJogo(
    { chao: criarChaoPlano(), beys: [specTeste({})], semente: 1, materiais: tabelaUniforme(PAR), arena: a, ...(m ? { posRodada: { mesa: m } } : {}) }
  )
);

describe('hash: crista que segura e parado que segue', () => {
  it('a crista ligada muda o hash; cada número dela conta; sem ela, o hash é o de antes', () => {
    const base = hash(arena());
    const c = hash(arena({ raio: 0.125, largura: 0.0025, vPassa: 0.5 }));
    expect(c).not.toBe(base);
    expect(hash(arena({ raio: 0.125, largura: 0.0025, vPassa: 0.5 }))).toBe(c);
    expect(hash(arena({ raio: 0.126, largura: 0.0025, vPassa: 0.5 }))).not.toBe(c);
    expect(hash(arena({ raio: 0.125, largura: 0.003, vPassa: 0.5 }))).not.toBe(c);
    expect(hash(arena({ raio: 0.125, largura: 0.0025, vPassa: 0.6 }))).not.toBe(c);
  });

  it('o parado que segue ligado muda o hash; desligado, é o da mesa de antes', () => {
    expect(hash(arena(), mesa(true))).not.toBe(hash(arena(), mesa(false)));
    expect(hash(arena(), mesa(false))).not.toBe(hash(arena())); // a mesa em si já marca (não mudou)
  });

  it('a Arena da bancada não liga a crista nem com o tuning ligado; a da batalha liga', async () => {
    const dados = await carregarDadosNode();
    const ligado = { ...dados, tuning: { ...dados.tuning, 'fisica.cristaSegura': 1, 'fisica.cristaSeguraVelocidade': 0.6 } };
    expect(compilarArena('bb10', ligado).cristaSegura).toBeUndefined();
    expect(compilarArena('bb10', ligado, { cristaSegura: true }).cristaSegura).toBeDefined();
    expect(criarContexto(ligado).arena.cristaSegura).toBeDefined();
    expect(criarContexto(dados).arena.cristaSegura).toBeUndefined(); // desligada por padrão
  });
});

describe('fila de comandos', () => {
  const lancar = (tick: number, omega: number): Comando => ({ tick, tipo: 'lancar', corpo: 0, params: lancamentoParado(omega) });

  it('mesmo tick: sai na ordem de entrada; tick futuro não sai antes; o tick consumido não volta', () => {
    const fila: Comando[] = [];
    const a = lancar(3, 1), b = lancar(5, 2), c = lancar(3, 3);
    fila.push(a, b, c);
    expect(comandosDoTick(fila, 3)).toEqual([a, c]);
    expect(comandosDoTick(fila, 4)).toEqual([]);
    expect(comandosDoTick(fila, 3)).toEqual([]);
    expect(comandosDoTick(fila, 5)).toEqual([b]);
  });

  it('quem mexe na fila por fora (splice) é percebido', () => {
    const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [specTeste({})], semente: 1 });
    enfileirar(m, lancar(2, 1)); enfileirar(m, lancar(2, 2));
    passo(m);
    m.fila.splice(0, 1);
    enfileirar(m, lancar(2, 9));
    expect(comandosDoTick(m.fila, 2).map((x) => (x.tipo === 'lancar' ? x.params.omega : 0))).toEqual([2, 9]);
  });

  it('com 100 mil comandos futuros o passo não varre a fila (antes: ~1,8 ms por tick)', () => {
    const m = criarMundoDeJogo({ chao: criarChaoPlano(), beys: [specTeste({})], semente: 1 });
    for (let i = 0; i < 100000; i++) enfileirar(m, lancar(1000000 + i, 1));
    passo(m);
    const t0 = performance.now();
    for (let i = 0; i < 2000; i++) comandosDoTick(m.fila, i); // 2000 ticks só da consulta: o filtro antigo custaria ~3 s
    expect(performance.now() - t0).toBeLessThan(250);
  });
});
