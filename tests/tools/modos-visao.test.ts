// claude---(sistema-4d) o modo de cada lado na batalha (tecla K / Shift+K).
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import type { Bey } from '../../src/content/tipos.ts';
import { ModosDaBatalha, textoDoModo } from '../../src/tools/visao/modos-visao.ts';

const bey = (id: string, modos?: Bey['modos']) => ({ id, ...(modos ? { modos } : {}) }) as unknown as Bey;
const dados = {
  beys: new Map<string, Bey>([
    ['dual', bey('dual', [{ id: 'direita', nome: 'Direita' }, { id: 'esquerda', nome: 'Esquerda', sentido: 'esquerda' }])],
    ['comum', bey('comum')],
    // claude---(modos-ui) o primeiro modo tem texto, o segundo não (modo novo ainda sem descrição)
    ['texto', bey('texto', [{ id: 'a', nome: 'Ataque', descricao: 'Frame virado: mais recuo.' }, { id: 'b', nome: 'Defesa' }])],
  ]),
};

describe('ModosDaBatalha', () => {
  it('começa no padrão, K cicla dando a volta, e o HUD mostra o nome', () => {
    const m = new ModosDaBatalha();
    expect(m.para(['dual', 'comum'])).toEqual([undefined, undefined]);
    expect(m.nomes(dados, ['dual', 'comum'])).toEqual(['Direita', '']);
    expect(m.ciclar(0, dados, 'dual')).toBe(true);
    expect(m.para(['dual', 'comum'])).toEqual(['esquerda', undefined]);
    expect(m.nomes(dados, ['dual', 'comum'])).toEqual(['Esquerda', '']);
    m.ciclar(0, dados, 'dual');
    expect(m.para(['dual', 'comum'])[0]).toBe('direita');
  });

  it('bey sem modos: K não faz nada (sem relançar); trocar de bey volta ao padrão', () => {
    const m = new ModosDaBatalha();
    expect(m.ciclar(1, dados, 'comum')).toBe(false);
    m.ciclar(0, dados, 'dual');
    expect(m.para(['comum', 'comum'])).toEqual([undefined, undefined]);
    expect(m.para(['dual', 'comum'])).toEqual([undefined, undefined]);
  });
});

// claude---(modos-ui) o aviso do canto ao apertar K / Shift+K na batalha: o lado, o nome e a descrição do modo que entrou
describe('aviso do K na batalha', () => {
  it('o texto diz o lado e o nome do modo no título e a descrição na linha; sem descrição a linha fica vazia', () => {
    expect(textoDoModo(0, dados, 'texto', 'a')).toEqual({ titulo: 'Vermelho: modo Ataque', linha: 'Frame virado: mais recuo.' });
    expect(textoDoModo(1, dados, 'texto', 'a')).toEqual({ titulo: 'Azul: modo Ataque', linha: 'Frame virado: mais recuo.' });
    expect(textoDoModo(0, dados, 'texto', 'b')).toEqual({ titulo: 'Vermelho: modo Defesa', linha: '' });
    expect(textoDoModo(0, dados, 'texto')).toEqual({ titulo: 'Vermelho: modo Ataque', linha: 'Frame virado: mais recuo.' }); // o padrão
  });

  it('trocar cicla o lado e avisa com o modo que ENTROU (K: vermelho; Shift+K: azul); dando a volta, volta ao primeiro', () => {
    const m = new ModosDaBatalha(), avisar = vi.fn();
    expect(m.trocar(0, dados, 'texto', avisar)).toBe(true);
    expect(avisar).toHaveBeenLastCalledWith({ titulo: 'Vermelho: modo Defesa', linha: '' });
    expect(m.trocar(1, dados, 'texto', avisar)).toBe(true);
    expect(avisar).toHaveBeenLastCalledWith({ titulo: 'Azul: modo Defesa', linha: '' });
    expect(m.trocar(0, dados, 'texto', avisar)).toBe(true);
    expect(avisar).toHaveBeenLastCalledWith({ titulo: 'Vermelho: modo Ataque', linha: 'Frame virado: mais recuo.' });
    expect(avisar).toHaveBeenCalledTimes(3);
  });

  it('bey sem modos: nada a relançar e nenhum aviso', () => {
    const avisar = vi.fn();
    expect(new ModosDaBatalha().trocar(0, dados, 'comum', avisar)).toBe(false);
    expect(avisar).not.toHaveBeenCalled();
  });

  it('só o K da batalha avisa: o `ciclar` da seleção não, e a seleção não chama `trocar` (aviso velho na volta à batalha)', () => {
    const fonte = (p: string): string => readFileSync(new URL(`../../src/tools/visao/${p}`, import.meta.url), 'utf8');
    expect(fonte('main.ts')).toMatch(/KeyK.*modos4d\.trocar\(.*avisar/);
    expect(fonte('selecao/tela-c.ts')).not.toMatch(/modos\.trocar\(/);
  });
});
