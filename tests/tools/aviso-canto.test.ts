// claude---(ux-efeitos)
// O aviso curto no canto da batalha (o nome e a descrição do efeito que o V acabou de pôr; o estado da câmera orbital na tecla O): guarda o texto por um
// tempo, troca o texto se vier outro (o V apertado de novo) e só escreve no DOM quando o texto muda.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AvisoCanto, DURACAO_AVISO } from '../../src/tools/visao/aviso-canto.ts';
import { NoFalso, instalarDomFalso } from './dom-falso.ts';

const A = { titulo: 'Anime limpo', linha: 'Pintura de anime' }, B = { titulo: 'Metal sob pressão', linha: 'Estalo branco curto' };

describe('AvisoCanto: o texto e o tempo', () => {
  it('sem aviso não há texto; depois de mostrar, vale por DURACAO_AVISO s e some', () => {
    const a = new AvisoCanto();
    expect(a.atual(0)).toBeNull();
    a.mostrar(A, 10);
    expect(a.atual(10)).toBe(A);
    expect(a.atual(10 + DURACAO_AVISO - 0.01)).toBe(A);
    expect(a.atual(10 + DURACAO_AVISO)).toBeNull();
  });

  it('mostrar de novo troca o texto e reinicia o tempo (V apertado em seguida)', () => {
    const a = new AvisoCanto();
    a.mostrar(A, 0);
    a.mostrar(B, DURACAO_AVISO - 1);
    expect(a.atual(DURACAO_AVISO + 1)).toBe(B);
    expect(a.atual(DURACAO_AVISO - 1 + DURACAO_AVISO)).toBeNull();
  });
});

describe('AvisoCanto: o desenho', () => {
  let desfazer = (): void => {};
  let corpo: NoFalso;
  beforeEach(() => {
    desfazer = instalarDomFalso();
    corpo = new NoFalso('body');
    (globalThis as unknown as { document: { body: NoFalso } }).document.body = corpo;
  });
  afterEach(() => desfazer());

  it('não cria nada enquanto não há o que dizer; cria a caixa uma vez, com o título e a linha, e esconde ao fim do tempo', () => {
    const a = new AvisoCanto();
    a.desenhar(0);
    expect(corpo.filhos).toHaveLength(0);
    a.mostrar(A, 0);
    a.desenhar(0.1);
    expect(corpo.filhos).toHaveLength(1);
    const caixa = corpo.filhos[0]!;
    expect(caixa.style['opacity']).toBe('1');
    expect(caixa.filhos.map((f) => f.textContent)).toEqual([A.titulo, A.linha]);
    a.desenhar(DURACAO_AVISO + 1);
    expect(corpo.filhos).toHaveLength(1);
    expect(caixa.style['opacity']).toBe('0');
  });

  it('só reescreve o texto quando ele muda (quadro a quadro não mexe no DOM)', () => {
    const a = new AvisoCanto();
    a.mostrar(A, 0);
    a.desenhar(0.1);
    const [titulo] = corpo.filhos[0]!.filhos;
    let escritas = 0;
    Object.defineProperty(titulo!, 'textContent', { get: () => A.titulo, set: () => { escritas++; } });
    for (let q = 0; q < 30; q++) a.desenhar(0.1 + q * 0.016);
    expect(escritas).toBe(0);
    a.mostrar(B, 1);
    a.desenhar(1.01);
    expect(escritas).toBe(1);
  });
});
