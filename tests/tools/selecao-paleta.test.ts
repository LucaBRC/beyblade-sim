// claude---(ux-efeitos)
// A troca das 3 paletas na própria tela de seleção: a tecla C e um botão discreto giram 1 → 2 → 3 → 1, a tela troca na hora (sem recarregar) e a escolha
// vai para o painel pelo mesmo caminho do Salvar da J (`arcade.selecao.paleta`: mudar + salvar). As partes puras (o ciclo, a conferência) e a tela real
// no DOM falso (como em selecao-variacoes-grade.test.ts, com beys de mentira).
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Dados } from '../../src/content/carregar.ts';
import { CHAVE_PALETA_SELECAO } from '../../src/content/selecao-ligada.ts';
import { PALETAS, PaletaDaTela, guardarPaleta, paletaValida, proximaPaleta } from '../../src/tools/visao/selecao/paleta.ts';
import { TelaSelecaoC } from '../../src/tools/visao/selecao/tela-c.ts';
import { achar, instalarDomFalso, NoFalso } from './dom-falso.ts';

vi.mock('../../src/content/compilar-bey.ts', async (original) => ({ ...(await original<object>()), compilarBey: () => ({}) }));
vi.mock('../../src/tools/visao/hud/marcas.ts', async (original) => ({ ...(await original<object>()), marcasDeTroca: () => [] }));

const tecla = (code: string, extra: object = {}): KeyboardEvent => ({ code, repeat: false, shiftKey: false, preventDefault: () => {}, ...extra }) as unknown as KeyboardEvent;

describe('o ciclo das paletas (puro)', () => {
  it('1 → 2 → 3 → 1; valor quebrado ou fora vira a paleta mais perto (ou a 1)', () => {
    expect([1, 2, 3].map(proximaPaleta)).toEqual([2, 3, 1]);
    expect(PALETAS).toHaveLength(3);
    expect([0, -4, 9, 2.4, 2.6, Number.NaN, Infinity].map(paletaValida)).toEqual([1, 1, 3, 2, 3, 1, 1]);
    expect(proximaPaleta(Number.NaN)).toBe(2);
    expect(proximaPaleta(7)).toBe(1);
  });

  it('cada paleta tem nome e cor (o botão e o aviso falam dela pelo nome)', () => {
    expect(PALETAS.map((p) => p.nome)).toEqual(['Neon ciano', 'Brasa', 'Galáxia']);
    expect(new Set(PALETAS.map((p) => p.cor)).size).toBe(3);
  });

  it('guardarPaleta: muda a chave arcade.selecao.paleta no painel e salva só ela (o caminho do Salvar da J)', async () => {
    const chamadas: string[] = [];
    const salvos: string[] = [];
    const painel = {
      mudar: (k: string, v: number) => { chamadas.push(`${k}=${v}`); return true; },
      salvar: async (filtro?: (k: string) => boolean) => { for (const k of ['arcade.selecao.paleta', 'arcade.ds3.efeitos', 'fisica.x']) if (filtro?.(k)) salvos.push(k); return ''; },
    };
    guardarPaleta(painel)(3);
    await Promise.resolve();
    expect(CHAVE_PALETA_SELECAO).toBe('arcade.selecao.paleta');
    expect(chamadas).toEqual(['arcade.selecao.paleta=3']);
    expect(salvos).toEqual(['arcade.selecao.paleta']);
  });
});

describe('PaletaDaTela (a tecla C e o botão)', () => {
  let desfazer = (): void => {};
  beforeAll(() => { desfazer = instalarDomFalso(); });
  afterAll(() => { desfazer(); });

  function nova(inicial: number) {
    const aplicadas: number[] = [], guardadas: number[] = [];
    const p = new PaletaDaTela(inicial, (n) => guardadas.push(n), (n) => aplicadas.push(n));
    return { p, aplicadas, guardadas, botao: p.botao as unknown as NoFalso };
  }

  it('a tecla C gira a paleta, aplica na tela e guarda; segurar a tecla (repeat) e as outras teclas não fazem nada', () => {
    const { p, aplicadas, guardadas } = nova(1);
    expect(p.tecla(tecla('KeyC'))).toBe(true);
    expect(p.tecla(tecla('KeyC'))).toBe(true);
    expect(p.tecla(tecla('KeyC'))).toBe(true);
    expect(aplicadas).toEqual([2, 3, 1]);
    expect(guardadas).toEqual([2, 3, 1]);
    expect(p.tecla(tecla('KeyC', { repeat: true }))).toBe(true); // a tecla é da paleta, mas segurar não gira de novo
    expect(aplicadas).toEqual([2, 3, 1]);
    for (const c of ['KeyV', 'KeyK', 'Enter', 'Tab', 'KeyX']) expect(p.tecla(tecla(c)), c).toBe(false);
    expect(aplicadas).toEqual([2, 3, 1]);
  });

  it('o botão gira do mesmo jeito, não rouba o foco (mousedown) e mostra a paleta em vigor (marca e dica)', () => {
    const { botao, aplicadas, guardadas } = nova(2);
    expect(botao.dataset['paleta']).toBe('2');
    expect(String(botao['title'])).toContain('Brasa');
    let impediu = 0;
    botao.disparar('mousedown', { preventDefault: () => { impediu++; } });
    expect(impediu).toBe(1);
    botao.disparar('click');
    expect([aplicadas, guardadas]).toEqual([[3], [3]]);
    expect(botao.dataset['paleta']).toBe('3');
    expect(String(botao['title'])).toContain('Galáxia');
    expect(botao.filhos).toHaveLength(3); // as três bolinhas
  });

  it('definir (a seleção abre com a paleta do painel) só troca a tela: não guarda', () => {
    const { p, aplicadas, guardadas, botao } = nova(1);
    p.definir(3);
    expect(aplicadas).toEqual([3]);
    expect(guardadas).toEqual([]);
    expect(botao.dataset['paleta']).toBe('3');
    p.definir(99);
    expect(aplicadas).toEqual([3, 3]); // presa em 3
  });

  it('sem a ligação (testes, replay): gira a tela mesmo assim e não quebra', () => {
    const aplicadas: number[] = [];
    const p = new PaletaDaTela(1, undefined, (n) => aplicadas.push(n));
    p.tecla(tecla('KeyC'));
    expect(aplicadas).toEqual([2]);
  });
});

describe('TelaSelecaoC com a troca de paletas', () => {
  let desfazer = (): void => {};
  beforeAll(() => { desfazer = instalarDomFalso(); });
  afterAll(() => { desfazer(); });

  const parte = (nome: string, g: number) => ({ nome, massa: { si: g / 1000 } });
  const dadosFalsos = {
    beys: new Map(['a', 'b'].map((id) => [id, {
      nome: `Bey ${id} X1`, tipo: 'ataque', sentido: 'direita', modos: [], alturaDaRoda: { si: 0.01 },
      pecas: { face: `f-${id}`, clearWheel: 'cw', metalWheel: 'mw', tip: 'tp' },
    }])),
    faces: new Map(['a', 'b'].map((id) => [`f-${id}`, parte(`Face ${id}`, 1)])), clearWheels: new Map([['cw', parte('Clear X', 2)]]),
    metalWheels: new Map([['mw', parte('Metal X', 30)]]), tracks: new Map(), tips: new Map([['tp', parte('Tip X', 1)]]),
  } as unknown as Dados;

  function tela(inicial: number, trocarPaleta?: (n: number) => void) {
    const t = new TelaSelecaoC({
      dados: dadosFalsos, ids: ['a', 'b'], estadios: ['bb10'], modos: {} as never, historico: {} as never, confirmar: () => {}, fechar: () => {},
      ...(trocarPaleta ? { trocarPaleta } : {}),
    }, inicial);
    return { t, raiz: t.raiz as unknown as NoFalso };
  }

  it('abre na paleta pedida; C troca o atributo que o CSS lê (na hora) e guarda; o botão está no topo, ao lado do ⚙', () => {
    const guardadas: number[] = [];
    const { t, raiz } = tela(2, (n) => guardadas.push(n));
    expect(raiz.dataset['paleta']).toBe('2');
    t.tecla(tecla('KeyC'));
    expect(raiz.dataset['paleta']).toBe('3');
    t.tecla(tecla('KeyC'));
    t.tecla(tecla('KeyC'));
    expect(raiz.dataset['paleta']).toBe('2');
    expect(guardadas).toEqual([3, 1, 2]);
    const topo = achar(raiz, 'sc-topo')[0]!;
    expect(topo.filhos.some((f) => f.classList.contains('pal'))).toBe(true);
    expect(topo.filhos.some((f) => f.classList.contains('cfg'))).toBe(true);
  });

  it('a seleção que reabre aplica a paleta do painel (definir), sem guardar de novo', () => {
    const guardadas: number[] = [];
    const { t, raiz } = tela(1, (n) => guardadas.push(n));
    t.paleta.definir(3);
    expect(raiz.dataset['paleta']).toBe('3');
    expect(guardadas).toEqual([]);
  });

  it('sem a ligação a tela gira mesmo assim; uma tecla sem uso não mexe na paleta', () => {
    const { t, raiz } = tela(1);
    t.tecla(tecla('KeyC'));
    expect(raiz.dataset['paleta']).toBe('2');
    t.tecla(tecla('KeyZ'));
    expect(raiz.dataset['paleta']).toBe('2');
  });
});
