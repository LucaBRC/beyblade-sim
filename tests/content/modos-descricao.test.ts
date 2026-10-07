// claude---(modos-ui)
// Cada modo diz, em uma linha, o que muda na peça e o efeito declarado (o dono não sabia o que cada modo fazia): o campo `descricao` do esquema,
// as funções puras que o aviso do K e a seleção leem, e a trava de que nenhum modo dos dados fica sem texto.
import { describe, expect, it } from 'vitest';
import { bey, fonte, mm } from '../../src/content/autoria.ts';
import { validarModulos } from '../../src/content/carregar.ts';
import { descricaoDoModo, modosDoBey } from '../../src/content/modos-bey.ts';
import type { ModoBey } from '../../src/content/tipos.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { modulosMinimos } from './fixtures.ts';

const F = fonte('medicao', 'teste');
const mod = (valor: unknown) => ({ default: valor });
const carregar = (modos: unknown) => validarModulos({
  ...modulosMinimos(),
  '/data/beys/bm.ts': mod(bey({
    id: 'bm', nome: 'BM', sentido: 'direita', tipo: 'ataque', fonteTipo: F, alturaDaRoda: mm(15, F), modos: modos as ModoBey[],
    pecas: { face: 'f1', clearWheel: 'cw1', metalWheel: 'mw1', track: 't1', tip: 'lf' },
  })),
});

describe('descrição do modo: esquema e funções puras', () => {
  const modos = [{ id: 'a', nome: 'A', descricao: 'Frame virado: rampas suaves.' }, { id: 'b', nome: 'B' }];
  const d = carregar(modos);

  it('o esquema aceita `descricao`; texto vazio é erro; o campo é opcional', () => {
    expect(d.erros).toEqual([]);
    expect(carregar([{ id: 'a', nome: 'A', descricao: '' }]).erros).toEqual([expect.stringMatching(/data\/beys\/bm\.ts → modos\.0\.descricao/)]);
    expect(d.beys.get('bm')!.modos).toEqual(modos);
  });

  it('modosDoBey traz a descrição quando existe; descricaoDoModo lê o modo pedido (ou o padrão) e dá "" sem texto, sem modos ou sem bey', () => {
    expect(modosDoBey(d, 'bm')).toEqual([{ id: 'a', nome: 'A', descricao: 'Frame virado: rampas suaves.' }, { id: 'b', nome: 'B' }]);
    expect(descricaoDoModo(d, 'bm')).toBe('Frame virado: rampas suaves.');
    expect(descricaoDoModo(d, 'bm', 'a')).toBe('Frame virado: rampas suaves.');
    expect(descricaoDoModo(d, 'bm', 'b')).toBe('');
    expect(descricaoDoModo(d, 'nao-existe')).toBe('');
  });
});

const dados = await carregarDadosNode();
const comModos = [...dados.beys.values()].filter((b) => (b.modos?.length ?? 0) > 0);

describe('descrição do modo: os dados do jogo', () => {

  it('os dados carregam sem erro e há beys com modos (a trava abaixo não passa vazia)', () => {
    expect(dados.erros).toEqual([]);
    expect(comModos.length).toBeGreaterThanOrEqual(15);
  });

  it('todo modo de todo bey tem descrição: uma linha, com texto, até 130 caracteres', () => {
    const sem: string[] = [], ruins: string[] = [];
    for (const b of comModos) {
      for (const m of b.modos!) {
        const t = m.descricao;
        if (t === undefined) sem.push(`${b.id}/${m.id}`);
        else if (t !== t.trim() || t.includes('\n') || t.length < 20 || t.length > 130) ruins.push(`${b.id}/${m.id} (${t.length})`);
      }
    }
    expect(sem, 'modos sem `descricao` (data/beys/<bey>.ts)').toEqual([]);
    expect(ruins, 'descrição fora de uma linha de 20 a 130 caracteres').toEqual([]);
  });

  it('dois modos do mesmo bey não repetem o texto (descrição colada por engano)', () => {
    for (const b of comModos) {
      const textos = b.modos!.map((m) => m.descricao);
      expect(new Set(textos).size, b.id).toBe(textos.length);
    }
  });
});
