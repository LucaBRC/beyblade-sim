// claude---(desempenho-boot)
// O boot parava ~10 s no catálogo e na ficha da seleção. As três correções NÃO podem mudar nenhum número: a ponta só, a grade do estádio em escopo e o
// catálogo. Os hashes completos antes × depois (efetivos, catálogo, 175 specs, 66 de estádio/arena/mesa) estão no relatório; aqui ficam as garantias.
import { describe, expect, it } from 'vitest';
import { compilarBey, compilarPontaDoBey } from '../../src/content/compilar-bey.ts';
import { comGradesEmEscopo, compilarEstadio } from '../../src/content/compilar-estadio.ts';
import { modosParaCompilar } from '../../src/content/modos-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';

const dados = await carregarDadosNode();

describe('compilarPontaDoBey', () => {
  it('é a ponta de compilarBey, igual em todos os beys e modos', () => {
    let n = 0;
    for (const [id, b] of dados.beys) {
      for (const modo of modosParaCompilar(b)) {
        expect(compilarPontaDoBey(id, dados, modo), `${id} ${modo}`).toEqual(compilarBey(id, dados, modo).ponta);
        n++;
      }
    }
    expect(n).toBeGreaterThan(150);
  });

  it('sem modo, o primeiro modo (como compilarBey); objeto novo a cada chamada (nada compartilhado com a física)', () => {
    const id = [...dados.beys.keys()][0]!;
    expect(compilarPontaDoBey(id, dados)).toEqual(compilarBey(id, dados).ponta);
    expect(compilarPontaDoBey(id, dados)).not.toBe(compilarPontaDoBey(id, dados));
  });

  it('bey ou modo que não existe dá o mesmo erro de compilarBey', () => {
    expect(() => compilarPontaDoBey('nao-existe', dados)).toThrow(/não existe/);
    const id = [...dados.beys.keys()][0]!;
    expect(() => compilarPontaDoBey(id, dados, 'modo-que-nao-existe')).toThrow(/modo 'modo-que-nao-existe' não existe/);
  });
});

describe('comGradesEmEscopo', () => {
  const id = [...dados.estadios.keys()][0]!;

  it('fora do escopo: uma grade nova a cada chamada (a batalha e o replay não dividem nada)', () => {
    const a = compilarEstadio(id, dados), b = compilarEstadio(id, dados);
    expect(b).not.toBe(a);
    expect(b).toEqual(a);
  });

  it('dentro do escopo: a mesma grade para o mesmo estádio e os mesmos dados; outros dados (ou outro estádio) não entram nele', () => {
    comGradesEmEscopo(dados, () => {
      const a = compilarEstadio(id, dados);
      expect(compilarEstadio(id, dados)).toBe(a);
      expect(compilarEstadio(id, { ...dados })).not.toBe(a); // outro objeto Dados: compila de novo
      const outro = [...dados.estadios.keys()].find((x) => x !== id);
      if (outro) expect(compilarEstadio(outro, dados)).not.toBe(a);
    });
  });

  it('a grade do escopo vale o mesmo que a de fora, e o escopo some ao fim (mesmo se f lançar)', () => {
    const fora = compilarEstadio(id, dados);
    let dentro: unknown;
    comGradesEmEscopo(dados, () => { dentro = compilarEstadio(id, dados); });
    expect(dentro).toEqual(fora);
    expect(compilarEstadio(id, dados)).not.toBe(dentro);
    expect(() => comGradesEmEscopo(dados, () => { throw new Error('x'); })).toThrow('x');
    expect(compilarEstadio(id, dados)).not.toBe(compilarEstadio(id, dados));
  });
});
