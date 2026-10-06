// claude---(selecao-c) o agrupamento por besta (linhagem) da grade do layout C: automático, todo bey cai num grupo.
import { describe, expect, it } from 'vitest';
import { linhagemDoBey, nomeDaLinhagem } from '../../src/content/linhagem.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { agruparPorLinhagem, rostoDoGrupo } from '../../src/tools/visao/selecao/c/grupos-c.ts';

const dados = await carregarDadosNode();
const ids = [...dados.beys.keys()].sort();
const dado = (id: string) => ({ face: dados.beys.get(id)?.pecas.face, nome: dados.beys.get(id)?.nome ?? id });
const grupos = agruparPorLinhagem(ids, dado);
const grupoDe = (id: string) => grupos.find((g) => g.ids.includes(id))!;

describe('linhagem pelo id da face', () => {
  it('tira geração e versão, aplica os apelidos Takara/Hasbro e junta as famílias compostas', () => {
    const k = (f: string) => linhagemDoBey(f, '');
    expect(['pegasus', 'pegasis', 'pegasus-iii', 'pegasus-v2', 'pegasus-galaxy-v2'].map(k)).toEqual(Array(5).fill('pegasus'));
    expect(['l-drago', 'l-drago-i', 'l-drago-iii', 'l-drago-meteo-v2'].map(k)).toEqual(Array(4).fill('l-drago'));
    expect(['leone', 'leone-ii'].map(k)).toEqual(['leone', 'leone']);
    expect(['unicorno', 'striker-ii', 'unicorno-v2'].map(k)).toEqual(Array(3).fill('unicorno'));
    expect(['aquila', 'eagle'].map(k)).toEqual(['eagle', 'eagle']);
    expect(k('capricorne')).toBe(k('capricorn'));
    expect(k('ice-titan')).toBe(k('uranus'));
    expect(k('lyra')).toBe('lyre');
    expect(k('escolpio')).toBe('scorpio');
    expect(k('horogium')).toBe('tempo');
    expect(k('phoenix')).toBe('fireblaze');
    expect(k('cancer')).toBe('gasher');
  });
  it('sem face, vale o nome do bey; o nome do grupo é a besta', () => {
    expect(linhagemDoBey(undefined, 'Variares D:D')).toBe('variares-d-d');
    expect(nomeDaLinhagem('pegasus')).toBe('Pegasus');
    expect(nomeDaLinhagem('l-drago')).toBe('L-Drago');
    expect(nomeDaLinhagem('unicorno')).toBe('Striker/Unicorno');
  });
});

describe('grupos da grade', () => {
  it('todo bey cai em exatamente um grupo, com o representante primeiro', () => {
    expect(grupos.flatMap((g) => g.ids).sort()).toEqual(ids);
    for (const g of grupos) expect(new Set(g.ids).size).toBe(g.ids.length);
  });
  it('Storm, Galaxy e Big Bang Pegasus juntos; Ray e Blitz Striker juntos; os L-Drago de todas as gerações juntos', () => {
    const peg = grupoDe('storm-pegasus-105rf');
    const outros = ['galaxy-pegasus-w105r2f', 'big-bang-pegasis-f-d', 'storm-pegasis-100rf', 'cyber-pegasus-105f', 'wing-pegasis-90wf'];
    for (const id of [...outros, 'storm-pegasus-105rf-v2']) {
      expect(peg.ids, id).toContain(id);
    }
    expect(peg.nome).toBe('Pegasus');
    expect(peg.ids[0]).toBe('storm-pegasus-105rf');
    expect(grupoDe('blitz-striker-100rsf')).toBe(grupoDe('ray-unicorno-d125cs'));
    expect(grupoDe('burn-unicorno-sw145jb')).toBe(grupoDe('ray-unicorno-d125cs'));
    const ld = grupoDe('meteo-l-drago-lw105lf');
    for (const id of ['lightning-l-drago-100hf', 'l-drago-destroy-f-s', 'meteo-l-drago-lw105lf-v2']) expect(ld.ids).toContain(id);
    expect(grupoDe('fang-leone-130w2d')).toBe(grupoDe('rock-leone-145wb'));
    expect(grupoDe('counter-leone-d125b')).toBe(grupoDe('storm-leone-100hf'));
  });
  it('os grupos saem em ordem alfabética da besta e o rosto do cartão segue o escolhido e os filtros', () => {
    const nomes = grupos.map((g) => g.nome.toLowerCase());
    expect(nomes).toEqual([...nomes].sort());
    const peg = grupoDe('storm-pegasus-105rf');
    const todos = new Set(peg.ids);
    expect(rostoDoGrupo(peg, todos, [])).toBe('storm-pegasus-105rf');
    expect(rostoDoGrupo(peg, todos, ['galaxy-pegasus-w105r2f'])).toBe('galaxy-pegasus-w105r2f');
    const so = new Set(['galaxy-pegasus-w105r2f', 'cyber-pegasus-105f']);
    expect(rostoDoGrupo(peg, so, ['big-bang-pegasis-f-d'])).toBe('cyber-pegasus-105f'); // o escolhido não passa no filtro: o primeiro que passa
    expect(rostoDoGrupo(peg, new Set(), [])).toBeUndefined();
  });
});
