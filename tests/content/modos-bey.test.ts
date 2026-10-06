// claude---(sistema-4d) modos do bey (4D e dual-spin): esquema, compilação por modo, funções puras e o efeito no mundo.
import { describe, expect, it } from 'vitest';
import { bey, faixa, faixaMm, faixaRpm, fonte, g, mm, tip } from '../../src/content/autoria.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import type { Dados } from '../../src/content/carregar.ts';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { modosDoBey, nomeDoModo, proximoModo } from '../../src/content/modos-bey.ts';
import type { ContatoDaPonta, ModoBey } from '../../src/content/tipos.ts';
import { criarChaoPlano } from '../../src/sim/chao.ts';
import { giro } from '../../src/sim/corpo.ts';
import { criarMundo, enfileirar, hashMundo, passo } from '../../src/sim/mundo.ts';
import { montarMundoDoReplay } from '../../src/tools/replay.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { CILINDROS, modulosMinimos } from './fixtures.ts';

const F = fonte('medicao', 'teste');
const D = fonte('design', 'teste');
const mod = (valor: unknown) => ({ default: valor });
const contato = (forma: ContatoDaPonta['forma'], raioMm: number): ContatoDaPonta => ({
  forma, raio: mm(raioMm, F), atrito: faixa(0.1, 0.45, F), raioGiro: faixaMm(0.02, 0.5, D),
});
const MODOS: ModoBey[] = [
  { id: 'ataque', nome: 'Ataque · XF' },
  { id: 'ataque-s', nome: 'Ataque · S', ponta: 's' },
  { id: 'ub', nome: 'Ultimate Balance', ponta: 'ub', frameLivre: faixa(0.2, 0.4, D) },
  { id: 'esquerda', nome: 'Esquerda', sentido: 'esquerda' },
];

function carregar(modos: unknown = MODOS, extraTip: object = {}): Dados {
  return validarModulos({
    ...modulosMinimos(),
    '/data/parts/tips/x.ts': mod(tip({
      id: 'x', nome: 'X', massa: g(CILINDROS.tip.gramas, F), geometria: CILINDROS.tip.id, ...contato('flat', 2.7),
      variantes: { s: contato('afiada', 0.7), ub: { ...contato('flat', 2.7), troca: { abaixoDe: faixaRpm(2000, 2000, D), ponta: contato('bola', 6.5) } } },
      ...extraTip,
    })),
    '/data/beys/bm.ts': mod(bey({
      id: 'bm', nome: 'BM', sentido: 'direita', tipo: 'ataque', fonteTipo: F, alturaDaRoda: mm(15, F), modos: modos as ModoBey[],
      pecas: { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', track: 't1', tip: 'x' },
    })),
  });
}

describe('modos do bey (content)', () => {
  const d = carregar();

  it('cada modo compila; sem modo vale o primeiro; o que não muda fica igual (massa, inércia, contorno)', () => {
    expect(d.erros).toEqual([]);
    const padrao = compilarBey('bm', d);
    expect(compilarBey('bm', d, 'ataque')).toEqual(padrao);
    for (const m of MODOS) {
      const s = compilarBey('bm', d, m.id);
      expect([s.massa, s.I1, s.I3, s.l, s.contorno, s.ar]).toEqual([padrao.massa, padrao.I1, padrao.I3, padrao.l, padrao.contorno, padrao.ar]);
    }
  });

  it('os modos dão specs diferentes onde devem: ponta, troca, frame livre e sentido', () => {
    const [a, s, ub, esq] = MODOS.map((m) => compilarBey('bm', d, m.id));
    expect(a!.ponta.forma).toBe('flat');
    expect(a!.escalaAtritoMetal).toBeUndefined();
    expect(s!.ponta.forma).toBe('afiada');
    expect(s!.ponta.raio).toBe(0.0007);
    expect(ub!.ponta.troca!.ponta.forma).toBe('bola');
    expect(ub!.escalaAtritoMetal).toBeCloseTo(0.3, 12);
    expect([a!.sentido, esq!.sentido]).toEqual([1, -1]);
    expect(esq!.ponta).toEqual(a!.ponta);
  });

  it('modo que não existe, e modo num bey sem modos, são erro', () => {
    expect(() => compilarBey('bm', d, 'xx')).toThrow(/modo 'xx' não existe/);
    expect(() => compilarBey('b1', d, 'ataque')).toThrow(/não tem modos/);
  });

  it('erros de carga: variante que a ponta não tem, id repetido', () => {
    expect(carregar([{ id: 'a', nome: 'A', ponta: 'zz' }]).erros).toEqual(
      [expect.stringMatching(/data\/beys\/bm\.ts → modos\.0\.ponta: a ponta 'x' não tem a variante 'zz'/)]
    );
    expect(carregar([{ id: 'a', nome: 'A' }, { id: 'a', nome: 'B' }]).erros).toEqual(
      [expect.stringMatching(/data\/beys\/bm\.ts → modos: ids de modo repetidos/)]
    );
  });

  it('funções puras (janela arcade e tecla K): lista, próximo com a volta, nome', () => {
    expect(modosDoBey(d, 'bm').map((m) => m.id)).toEqual(['ataque', 'ataque-s', 'ub', 'esquerda']);
    expect(modosDoBey(d, 'b1')).toEqual([]);
    expect(proximoModo(d, 'bm')).toBe('ataque-s');
    expect(proximoModo(d, 'bm', 'ub')).toBe('esquerda');
    expect(proximoModo(d, 'bm', 'esquerda')).toBe('ataque');
    expect(proximoModo(d, 'b1')).toBeUndefined();
    expect(nomeDoModo(d, 'bm')).toBe('Ataque · XF');
    expect(nomeDoModo(d, 'bm', 'ub')).toBe('Ultimate Balance');
    expect(nomeDoModo(d, 'b1')).toBe('');
  });
});

describe('modos no mundo', () => {
  const d = carregar();
  const lancar = {
    tick: 0, tipo: 'lancar' as const, corpo: 0, params: { x: 0, z: 0, inclinacao: 0.05, direcao: 0, velocidade: 0.3, omega: 400, alturaQueda: 0 }
  };
  function rodar(modo: string | undefined, ticks: number) {
    const m = criarMundo({ chao: criarChaoPlano(), beys: [compilarBey('bm', d, modo)], semente: 7 });
    enfileirar(m, lancar);
    for (let i = 0; i < ticks; i++) passo(m);
    return m;
  }

  it('dual-spin: o modo esquerda lança com o giro de sinal trocado', () => {
    const dir = rodar('ataque', 1), esq = rodar('esquerda', 1);
    expect(Math.sign(giro(dir.corpos[0]!))).toBe(-Math.sign(giro(esq.corpos[0]!)));
    expect(Math.abs(giro(esq.corpos[0]!))).toBeCloseTo(Math.abs(giro(dir.corpos[0]!)), 9);
  });

  it('o replay guarda o modo: montarMundoDoReplay compila cada bey no modo dele (null = o padrão)', async () => {
    // dados reais (o BB-10), com um bey dual de mentira só na memória
    const reais = await carregarDadosNode();
    const storm = reais.beys.get('storm-pegasus-105rf')!;
    const dual = { ...storm, modos: [{ id: 'direita', nome: 'Direita' }, { id: 'esquerda', nome: 'Esquerda', sentido: 'esquerda' as const }] };
    const dd: Dados = { ...reais, beys: new Map(reais.beys).set(storm.id, dual) };
    const r = { beys: [storm.id, storm.id], estadio: 'bb10', semente: 1, comandos: [], ticks: 0 };
    const sem = montarMundoDoReplay(r, dd), com = montarMundoDoReplay({ ...r, modos: [null, 'esquerda'] }, dd);
    expect(sem.corpos.map((c) => c.spec.sentido)).toEqual([1, 1]);
    expect(com.corpos.map((c) => c.spec.sentido)).toEqual([1, -1]);
  });

  it('o hash muda com o modo e se repete no mesmo modo', () => {
    const h = (modo?: string) => hashMundo(rodar(modo, 400));
    expect(h('ataque')).toBe(h(undefined));
    expect(h('ataque')).toBe(h('ataque'));
    expect(h('ataque-s')).not.toBe(h('ataque'));
    expect(h('esquerda')).not.toBe(h('ataque'));
  });
});
