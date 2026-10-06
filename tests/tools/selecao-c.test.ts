// claude---(selecao-c) a lógica pura do layout C da seleção: filtros e busca da grade, categorias e forma dos estádios.
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { idsDosEstadios } from '../../src/tools/visao/ciclo-estadio.ts';
import { categoriaDoEstadio, CATEGORIAS, formaDoEstadio, posicaoDoEstadio } from '../../src/tools/visao/selecao/c/estadios-c.ts';
import { contagens, FILTRO_C_INICIAL, filtrarBeys, passaNaBusca, semAcento } from '../../src/tools/visao/selecao/c/filtros-c.ts';
import { fichaDoBey } from '../../src/tools/visao/selecao/ficha.ts';

const dados = await carregarDadosNode();
const ids = [...dados.beys.keys()].sort();
const fichas = new Map(ids.map((id) => [id, fichaDoBey(dados, id)]));
const filtrar = (c: Partial<typeof FILTRO_C_INICIAL>): string[] => filtrarBeys(ids, fichas, { ...FILTRO_C_INICIAL, ...c });

describe('filtros da grade do layout C', () => {
  it('sem filtro passa todos, na ordem recebida', () => {
    expect(filtrar({})).toEqual(ids);
  });
  it('tipo, giro, 4D e modos olham a ficha; os filtros se somam', () => {
    for (const id of filtrar({ tipo: 'ataque' })) expect(fichas.get(id)!.tipo).toBe('ataque');
    for (const id of filtrar({ giro: 'esquerda' })) expect(fichas.get(id)!.sentido).toBe('esquerda');
    for (const id of filtrar({ quatroD: true })) expect(fichas.get(id)!.quatroD).toBe(true);
    for (const id of filtrar({ modos: true })) expect(fichas.get(id)!.modos.length).toBeGreaterThan(0);
    const junto = filtrar({ tipo: 'stamina', giro: 'direita' });
    expect(junto.length).toBeLessThanOrEqual(filtrar({ tipo: 'stamina' }).length);
    expect(junto.every((id) => fichas.get(id)!.tipo === 'stamina' && fichas.get(id)!.sentido === 'direita')).toBe(true);
  });
  it('as contagens dos botões batem com o filtro', () => {
    const n = contagens(ids, fichas);
    expect(n['todos']).toBe(ids.length);
    expect(n['ataque']! + n['defesa']! + n['stamina']! + n['equilibrio']!).toBe(ids.length);
    expect(n['direita']! + n['esquerda']!).toBe(ids.length);
    expect(n['quatroD']).toBe(filtrar({ quatroD: true }).length);
    expect(n['modos']).toBe(filtrar({ modos: true }).length);
    expect(n['combos']).toBe(0); // os combos do dono só entram com a Oficina ligada
  });
  it('a busca ignora acento e caixa, aceita as palavras em qualquer ordem e olha o código do bey', () => {
    expect(semAcento('Equilíbrio FÊNIX')).toBe('equilibrio fenix');
    const f = fichas.get('big-bang-pegasis-f-d')!;
    expect(passaNaBusca(f, '')).toBe(true);
    expect(passaNaBusca(f, 'PEGASIS big')).toBe(true);
    expect(passaNaBusca(f, 'f:d')).toBe(true);
    expect(passaNaBusca(f, 'diablo')).toBe(false);
    const r = filtrar({ busca: 'pegas' });
    expect(r).toContain('big-bang-pegasis-f-d');
    expect(r.length).toBeGreaterThan(0);
    expect(r.length).toBeLessThan(ids.length);
    expect(filtrar({ busca: 'zzzz' })).toEqual([]);
  });
});

describe('estádios do layout C', () => {
  it('cada estádio do jogo cai numa categoria da lista, e as categorias cobrem os 23', () => {
    const todos = ['bb10', ...idsDosEstadios(dados)];
    const nomes = new Set(CATEGORIAS.map((c) => c.id));
    for (const id of todos) expect(nomes.has(categoriaDoEstadio(id)), id).toBe(true);
    expect(categoriaDoEstadio('bb10')).toBe('oficial');
    expect(categoriaDoEstadio('bb10-liso')).toBe('oficial');
    expect(categoriaDoEstadio('dump-bb4')).toBe('dump');
    expect(categoriaDoEstadio('ds-ice')).toBe('ds');
    expect(categoriaDoEstadio('estadio-ikpoo-modular')).toBe('acervo');
    expect(categoriaDoEstadio('lab-padrao')).toBe('lab');
    expect(categoriaDoEstadio('arena')).toBe('outros');
    expect(posicaoDoEstadio('bb10', todos)).toBe(`OFICIAL · 1 DE ${todos.length}`);
  });
  it('hexágono e octógono têm contorno próprio', () => {
    expect(formaDoEstadio('hexagono-fixed')).toBe('hex');
    expect(formaDoEstadio('caneruyank-octogono')).toBe('oct');
    expect(formaDoEstadio('bb10')).toBe('redondo');
  });
});
