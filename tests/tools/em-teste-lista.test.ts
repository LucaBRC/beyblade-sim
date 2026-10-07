// claude---(ux-efeitos)
// A seção "Efeitos visuais" da J mostra os efeitos como lista (nome em negrito + descrição, uma por linha, na ordem do V); os outros itens com `opcoes`
// (o cenário 3DS, as variações) seguem com o parágrafo "1 = nome: frase" de sempre. DOM falso (tests/tools/dom-falso.ts), sem navegador.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CHAVE_CAMERA_ORBITAL, CHAVE_EFEITO } from '../../src/content/efeito-ligado.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { EmTeste } from '../../src/tools/painel-arcade/em-teste-ui.ts';
import type { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import { EFEITOS, INDICE_PADRAO } from '../../src/tools/visao/vfx/efeitos-lista.ts';
import { achar, instalarDomFalso, NoFalso } from './dom-falso.ts';

describe('J: a lista dos efeitos visuais', () => {
  let desfazer = (): void => {};
  beforeAll(() => { desfazer = instalarDomFalso(); });
  afterAll(() => { desfazer(); });

  const textoDe = (n: NoFalso): string => (n.textContent !== '' ? n.textContent : n.filhos.map(textoDe).join(''));

  /** monta só os itens pedidos (o EstadoJanela de mentira só diz quais chaves existem) */
  function montar(chaves: readonly string[]): NoFalso {
    const raiz = new NoFalso('div');
    const e = { sliders: chaves.map((chave) => ({ chave })), valores: {}, desligados: new Set<string>() } as unknown as EstadoJanela;
    new EmTeste(raiz as unknown as HTMLElement, e, () => {});
    return raiz;
  }

  it('uma linha por efeito, na ordem do V, com o nome em negrito e a descrição do registro; o padrão marcado', () => {
    const raiz = montar([CHAVE_EFEITO]);
    const linhas = achar(raiz, 'muda').filter((n) => n.tag === 'div');
    expect(linhas).toHaveLength(EFEITOS.length);
    linhas.forEach((l, k) => {
      const e = EFEITOS[k]!, nome = l.filhos.find((f) => f.tag === 'b')!;
      expect(nome.textContent, `linha ${k}`).toBe(k === INDICE_PADRAO ? `${e.titulo} (padrão)` : e.titulo);
      expect(textoDe(l), `linha ${k}`).toBe(`${nome.textContent}: ${e.descricao}`);
    });
    expect(achar(raiz, 'muda').some((n) => n.tag === 'p' && textoDe(n).includes(' = '))).toBe(false); // sem o parágrafo "1 = nome: frase"
  });

  it('os botões seguem a mesma ordem (um por efeito, com o valor salvo do registro)', () => {
    const botoes = achar(montar([CHAVE_EFEITO]), 'opcao');
    expect(botoes.map((b) => b.textContent)).toEqual(EFEITOS.map((e, k) => (k === INDICE_PADRAO ? `${e.titulo} (padrão)` : e.titulo)));
  });

  it('a câmera orbital continua um interruptor com a frase dela (sem lista); os outros itens com opções mantêm o parágrafo', () => {
    const camera = achar(montar([CHAVE_CAMERA_ORBITAL]), 'muda');
    expect(camera.map(textoDe).join(' ')).toContain('A câmera dá a volta no estádio');
    expect(camera.every((n) => n.tag === 'p')).toBe(true);
    const outros = EM_TESTE.filter((i) => i.opcoes !== undefined && i.lista !== true);
    expect(outros.length).toBeGreaterThan(0); // o cenário 3DS e as variações: a lista é só do item que pediu
    const item = outros[0]!, primeira = item.opcoes![0]!;
    const paragrafos = achar(montar([item.chave]), 'muda').filter((n) => n.tag === 'p' && textoDe(n).startsWith(`${primeira.valor} = `));
    expect(paragrafos).toHaveLength(1);
  });
});

// claude---(ux-efeitos) pedido da Lâmina: a posição das duas linhas novas na J fica fixada (logo depois do cenário 3DS, no fim do bloco de tela, antes do
// giro na parede). O teste da Bússola (em-teste-atributos.test.ts) ignora estas duas ids de propósito; este é o que as segura no lugar.
describe('J: onde ficam as linhas dos efeitos visuais', () => {
  it('efeito-visual e camera-orbital vêm juntas, nessa ordem, logo depois do cenario-3ds e antes do giro-parede, no grupo visual', () => {
    const ids = EM_TESTE.map((i) => i.id);
    const de = ids.indexOf('cenario-3ds');
    expect(de).toBeGreaterThan(-1);
    expect(ids.slice(de, de + 4)).toEqual(['cenario-3ds', 'efeito-visual', 'camera-orbital', 'giro-parede']);
    for (const id of ['efeito-visual', 'camera-orbital']) expect(EM_TESTE.find((i) => i.id === id)!.grupo, id).toBe('visual');
    expect(ids.filter((id) => id === 'efeito-visual' || id === 'camera-orbital')).toHaveLength(2); // sem repetir
  });
});
