// claude---(oficina-visual)
// O bey nativo de cada peça (src/core/peca-nativa.ts): o doador da malha e da cor na Oficina não pode depender da ordem dos ids nem
// mudar quando entra um bey novo de id menor (o bug: o track 90 passou a vir do Divine Fox).
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { NATIVAS, beyNativo } from '../../src/core/peca-nativa.ts';
import type { EncaixeDaPeca } from '../../src/core/peca-nativa.ts';
import type { Dados } from '../../src/content/carregar.ts';

const TIPOS: readonly (readonly [EncaixeDaPeca, 'faces' | 'clearWheels' | 'metalWheels' | 'tracks' | 'tips'])[] = [
  ['face', 'faces'], ['clearWheel', 'clearWheels'], ['metalWheel', 'metalWheels'], ['track', 'tracks'], ['tip', 'tips'],
];

/** `encaixe:id` → beys de fábrica que usam a peça, de todas as peças de data/parts (as sem bey ficam com lista vazia). */
function usuarios(dados: Dados): Map<string, string[]> {
  const mapa = new Map<string, string[]>();
  for (const [encaixe, tipo] of TIPOS) for (const id of dados[tipo].keys()) mapa.set(`${encaixe}:${id}`, []);
  for (const b of dados.beys.values()) {
    if (b.id.startsWith('combo-')) continue;
    for (const [encaixe] of TIPOS) {
      const id = b.pecas[encaixe];
      if (id !== undefined) mapa.get(`${encaixe}:${id}`)!.push(b.id);
    }
  }
  return mapa;
}

describe('bey nativo da peça', () => {
  it('toda peça usada por mais de um bey de fábrica tem o nativo na tabela, e o nativo é um dos beys que a usam', async () => {
    const dados = await carregarDadosNode();
    const faltam: string[] = [], errados: string[] = [];
    for (const [chave, lista] of usuarios(dados)) {
      if (lista.length < 2) continue;
      const e = NATIVAS[chave];
      if (e === undefined) faltam.push(`${chave} (${lista.join(', ')})`);
      else if (!lista.includes(e)) errados.push(`${chave} → ${e}`);
    }
    expect(faltam, 'peça compartilhada sem entrada em NATIVAS (src/core/peca-nativa.ts)').toEqual([]);
    expect(errados, 'nativo que não usa a peça').toEqual([]);
  });

  it('a tabela não guarda peça que deixou de ser compartilhada', async () => {
    const dados = await carregarDadosNode();
    const u = usuarios(dados);
    expect(Object.keys(NATIVAS).filter((k) => (u.get(k)?.length ?? 0) < 2)).toEqual([]);
  });

  it('o nativo não muda com a ordem dos beys nem com um bey novo de id menor (aaa-falso) que use a peça', async () => {
    const dados = await carregarDadosNode();
    let comparadas = 0;
    for (const [chave, lista] of usuarios(dados)) {
      const [encaixe, ...resto] = chave.split(':') as [EncaixeDaPeca, ...string[]];
      const id = resto.join(':');
      if (lista.length === 0) { expect(beyNativo(encaixe, id, lista), chave).toBeUndefined(); continue; }
      const base = beyNativo(encaixe, id, lista);
      expect(base, chave).toBeDefined();
      expect(beyNativo(encaixe, id, [...lista].reverse()), `${chave} invertida`).toBe(base);
      if (lista.length > 1) { // compartilhada: bey novo de id menor, e de id maior, não tiram o nativo
        expect(beyNativo(encaixe, id, ['aaa-falso', ...lista]), `${chave} com aaa-falso`).toBe(base);
        expect(beyNativo(encaixe, id, [...lista, 'zzz-falso']), `${chave} com zzz-falso`).toBe(base);
        comparadas++;
      }
    }
    expect(comparadas).toBeGreaterThan(20);
  });

  it('combo salvo (combo-...) nunca é nativo', () => {
    expect(beyNativo('track', '90', ['combo-1', 'combo-2'])).toBeUndefined();
    expect(beyNativo('track', '90', ['combo-aaa', 'wing-pegasis-90wf'])).toBe('wing-pegasis-90wf');
  });
});
