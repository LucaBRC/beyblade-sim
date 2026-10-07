// claude---(variacoes-grade)
// "Variações na grade" (`arcade.selecao.variacoes`): 0 = Soltas (cada bey no seu cartão, sem dropdown; o PADRÃO, porque o dono não gostou do dropdown) e
// 1 = Agrupadas (um cartão por besta com o dropdown de hoje). Escolha na J (Em teste), lida ao vivo; a URL ganha. Sem carregar data/ (o catálogo está em
// selecao-opcoes-catalogo.test.ts): a conta dos grupos é pura e a GradeC e a TelaSelecaoC rodam num DOM falso (dom-falso.ts) com beys de mentira, então
// a opção da J mudar (ou a tela ignorá-la) aparece na contagem de cartões. Cada teste aqui mata uma mutação do Revisor (veja o relatório).
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import type { Dados } from '../../src/content/carregar.ts';
import { GradeC } from '../../src/tools/visao/selecao/c/grade-c.ts';
import { agruparPorLinhagem, rostoDoGrupo, soltas } from '../../src/tools/visao/selecao/c/grupos-c.ts';
import type { Ficha } from '../../src/tools/visao/selecao/ficha.ts';
import type { Retratos } from '../../src/tools/visao/selecao/retratos.ts';
import { TelaSelecaoC } from '../../src/tools/visao/selecao/tela-c.ts';
import { achar, instalarDomFalso, NoFalso } from './dom-falso.ts';

// a ficha sai das peças de data/ e da compilação do bey; aqui os beys são de mentira (3 beastas: Pegasus ×3, L-Drago ×2, Leone ×1)
vi.mock('../../src/content/compilar-bey.ts', async (original) => ({ ...(await original<object>()), compilarPontaDoBey: () => ({}) }));
vi.mock('../../src/tools/visao/hud/marcas.ts', async (original) => ({ ...(await original<object>()), marcasDeTroca: () => [] }));

const BEYS = [
  { id: 'cyber-pegasus-105f', nome: 'Cyber Pegasus 105F', face: 'pegasus-cyber' },
  { id: 'galaxy-pegasus-w105r2f', nome: 'Galaxy Pegasus W105R2F', face: 'pegasus-galaxy' },
  { id: 'lightning-l-drago-100hf', nome: 'Lightning L-Drago 100HF', face: 'l-drago-lightning' },
  { id: 'meteo-l-drago-lw105lf', nome: 'Meteo L-Drago LW105LF', face: 'l-drago-meteo-v2' },
  { id: 'rock-leone-145wb', nome: 'Rock Leone 145WB', face: 'leone-i' },
  { id: 'storm-pegasus-105rf', nome: 'Storm Pegasus 105RF', face: 'pegasus-i' },
] as const;
const IDS = BEYS.map((b) => b.id);
const GRUPOS = 3, SOLTOS = 6;

const peca = (rotulo: Ficha['pecas'][number]['rotulo']): Ficha['pecas'][number] => ({ rotulo, nome: `${rotulo} x`, massaG: 2 });
const fichaDe = (b: (typeof BEYS)[number]): Ficha => ({
  id: b.id, nome: b.nome.split(' ').slice(0, -1).join(' '), combo: b.nome.split(' ').at(-1)!, tipo: 'ataque', sentido: 'direita', massaG: 10,
  alturaDaRodaMm: 12, quatroD: false, modos: [], trocaRpm: [], pecas: [peca('face'), peca('clear wheel'), peca('metal wheel'), peca('track'), peca('ponta')],
});
const FICHAS = new Map(BEYS.map((b) => [b.id, fichaDe(b)]));
const dado = (id: string) => ({ face: BEYS.find((b) => b.id === id)?.face, nome: id });
const retratos = { url: () => 'r.png', temFoto: () => false } as unknown as Retratos;

/** os dados mínimos para `fichaDoBey` (a compilação está mockada) */
const parte = (nome: string, g: number) => ({ nome, massa: { si: g / 1000 } });
const dadosFalsos = {
  beys: new Map(BEYS.map((b) => [b.id, {
    nome: b.nome, tipo: 'ataque', sentido: 'direita', modos: [], alturaDaRoda: { si: 0.01 },
    pecas: { face: b.face, clearWheel: 'cw', metalWheel: 'mw', tip: 'tp' },
  }])),
  faces: new Map(BEYS.map((b) => [b.face, parte(`Face ${b.face}`, 1)])), clearWheels: new Map([['cw', parte('Clear X', 2)]]),
  metalWheels: new Map([['mw', parte('Metal X', 30)]]), tracks: new Map(), tips: new Map([['tp', parte('Tip X', 1)]]),
} as unknown as Dados;

describe('soltas (a conta dos cartões)', () => {
  const grupos = agruparPorLinhagem(IDS, dado);

  it('as três bestas viram três grupos, e soltas dá um cartão por bey, na ordem da grade agrupada', () => {
    expect(grupos.map((g) => g.ids.length).sort()).toEqual([1, 2, 3]);
    const s = soltas(grupos);
    expect(s.length).toBe(SOLTOS);
    expect(s.every((g) => g.ids.length === 1)).toBe(true);
    expect(new Set(s.map((g) => g.chave)).size).toBe(SOLTOS);
    expect(s.flatMap((g) => g.ids)).toEqual(grupos.flatMap((g) => g.ids));
    for (const g of s) expect(rostoDoGrupo(g, new Set(g.ids), [])).toBe(g.ids[0]);
  });

  it('com filtro ou busca, o cartão solto some se o bey não passa (e fica se passa)', () => {
    const [a, b] = soltas(grupos);
    expect(rostoDoGrupo(a!, new Set(b!.ids), [])).toBeUndefined();
    expect(rostoDoGrupo(b!, new Set(b!.ids), [])).toBe(b!.ids[0]);
  });
});

describe('GradeC e TelaSelecaoC no DOM falso', () => {
  let desfazer = (): void => {};
  beforeAll(() => { desfazer = instalarDomFalso(); });
  afterAll(() => { desfazer(); });

  const cartoes = (raiz: NoFalso): NoFalso[] => achar(raiz, 'sc-grade')[0]!.filhos.filter((c) => !c.classList.contains('aleatorio'));
  const visiveis = (raiz: NoFalso): number => cartoes(raiz).filter((c) => c.style['display'] !== 'none').length;
  const gradeCom = (agrupadas: { valor: boolean }) => {
    const grade = new GradeC(IDS, FICHAS, retratos, agruparPorLinhagem(IDS, dado), () => agrupadas.valor);
    return { grade, raiz: grade.raiz as unknown as NoFalso };
  };
  const dropdownAberto = (raiz: NoFalso): boolean => achar(raiz, 'sc-var')[0]!.classList.contains('on');

  it('a opção da J decide os cartões: soltas um por bey, agrupadas um por besta; sem a opção, soltas', () => {
    expect(cartoes(gradeCom({ valor: false }).raiz).length).toBe(SOLTOS);
    expect(cartoes(gradeCom({ valor: true }).raiz).length).toBe(GRUPOS);
    const sem = new GradeC(IDS, FICHAS, retratos, agruparPorLinhagem(IDS, dado));
    expect(cartoes(sem.raiz as unknown as NoFalso).length).toBe(SOLTOS);
  });

  it('trocar a opção refaz os cartões na hora (conferir), nos dois sentidos, e fecha o dropdown aberto', () => {
    const opcao = { valor: true };
    const { grade, raiz } = gradeCom(opcao);
    grade.abrirVariacoes(0, 'storm-pegasus-105rf');
    expect(dropdownAberto(raiz)).toBe(true);
    opcao.valor = false;
    grade.conferir();
    expect(cartoes(raiz).length).toBe(SOLTOS);
    expect(grade.emGrupos).toBe(false);
    expect(dropdownAberto(raiz)).toBe(false);
    opcao.valor = true;
    grade.conferir();
    expect(cartoes(raiz).length).toBe(GRUPOS);
    expect(grade.emGrupos).toBe(true);
  });

  it('sem a troca da opção, conferir não refaz nada (os mesmos cartões)', () => {
    const { grade, raiz } = gradeCom({ valor: false });
    const antes = cartoes(raiz);
    grade.conferir();
    expect(cartoes(raiz)).toEqual(antes);
    expect(cartoes(raiz).every((c, i) => c === antes[i])).toBe(true);
  });

  it('a tecla V só abre o dropdown em Agrupadas; o clique em Soltas escolhe direto', () => {
    const soltasG = gradeCom({ valor: false }), agrupadasG = gradeCom({ valor: true });
    const escolhas: string[] = [];
    soltasG.grade.aoEscolher = (lado, id) => { escolhas.push(`${lado}:${id}`); };
    soltasG.grade.abrirVariacoes(0, 'storm-pegasus-105rf');
    expect(dropdownAberto(soltasG.raiz)).toBe(false);
    cartoes(soltasG.raiz)[0]!.disparar('click');
    expect(escolhas).toEqual([`0:${soltas(agruparPorLinhagem(IDS, dado))[0]!.ids[0]}`]); // o primeiro cartão solto, sem passar pelo dropdown
    agrupadasG.grade.abrirVariacoes(0, 'storm-pegasus-105rf');
    expect(dropdownAberto(agrupadasG.raiz)).toBe(true);
  });

  it('o teclado anda cartão a cartão: em Soltas, bey a bey; em Agrupadas, de besta em besta', () => {
    const s = gradeCom({ valor: false }).grade, a = gradeCom({ valor: true }).grade;
    const grupos = agruparPorLinhagem(IDS, dado), ordem = grupos.flatMap((g) => g.ids);
    expect(s.vizinho(ordem[0]!, 1)).toBe(ordem[1]); // soltas: o próximo bey
    expect(grupos[1]!.ids).toContain(a.vizinho(grupos[0]!.ids[0]!, 1)); // agrupadas: o rosto da próxima besta
  });

  it('filtro e busca valem nos dois modos: "pegasus" deixa 3 cartões soltos ou 1 agrupado', () => {
    for (const [agrupadas, esperado] of [[false, 3], [true, 1]] as const) {
      const { raiz } = gradeCom({ valor: agrupadas });
      const busca = achar(raiz, 'sc-busca')[0]!;
      busca.value = 'pegasus';
      busca.disparar('input');
      expect(visiveis(raiz)).toBe(esperado);
      busca.value = '';
      busca.disparar('input');
      expect(visiveis(raiz)).toBe(agrupadas ? GRUPOS : SOLTOS);
    }
  });

  function telaCom(opcao: { valor: boolean | undefined }): { tela: TelaSelecaoC; raiz: NoFalso } {
    const tela = new TelaSelecaoC({
      dados: dadosFalsos, ids: IDS, estadios: ['bb10'], modos: {} as never, historico: {} as never, confirmar: () => {}, fechar: () => {},
      ...(opcao.valor === undefined ? {} : { variacoesAgrupadas: () => opcao.valor === true }),
    }, 1);
    return { tela, raiz: tela.raiz as unknown as NoFalso };
  }

  it('a tela repassa a opção da J à grade: soltas por padrão, agrupadas quando a J pede, e marca a raiz para o CSS da dica do V', () => {
    expect(cartoes(telaCom({ valor: false }).raiz).length).toBe(SOLTOS);
    expect(telaCom({ valor: false }).raiz.dataset['variacoes']).toBe('soltas');
    expect(cartoes(telaCom({ valor: true }).raiz).length).toBe(GRUPOS);
    expect(telaCom({ valor: true }).raiz.dataset['variacoes']).toBe('agrupadas');
    expect(cartoes(telaCom({ valor: undefined }).raiz).length).toBe(SOLTOS); // sem a ligação: soltas
  });

  it('a J muda a opção com a tela aberta: o mouse que volta (pointerenter) refaz a grade e a marca da raiz', () => {
    const opcao = { valor: false as boolean | undefined };
    const { raiz } = telaCom(opcao);
    expect(cartoes(raiz).length).toBe(SOLTOS);
    opcao.valor = true;
    raiz.disparar('pointerenter');
    expect(cartoes(raiz).length).toBe(GRUPOS);
    expect(raiz.dataset['variacoes']).toBe('agrupadas');
    opcao.valor = false;
    raiz.disparar('pointerenter');
    expect(cartoes(raiz).length).toBe(SOLTOS);
    expect(raiz.dataset['variacoes']).toBe('soltas');
  });
});
