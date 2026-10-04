// claude---(oficina-tela)
// O combo da Oficina como bey do jogo (sem DOM): registrar põe no Map e no fim dos ids, a batalha compila pelo id, a seleção só o
// vê com a Oficina ligada, e o rodapé da bancada sai do montarCombo.
import { describe, expect, it } from 'vitest';
import { compilarBey } from '../../src/content/compilar-bey.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { comboComPecas, idsDaSelecao, registrarCombo, retirarCombo } from '../../src/tools/visao/oficina/combos-no-jogo.ts';
import { resumoDaBancada } from '../../src/tools/visao/oficina/resumo-oficina.ts';
import { criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';

const dados = await carregarDadosNode();
const galaxy = dados.beys.get('galaxy-pegasus-w105r2f')!;
const pecas = { ...galaxy.pecas, track: '105', tip: 'wd' };

describe('combo da Oficina no jogo', () => {
  it('registra no fim dos ids (os de fábrica ficam no lugar), a rodada o compila pelo id, e retirar devolve tudo como era', () => {
    const d = { ...dados, beys: new Map(dados.beys) }, ids = [...d.beys.keys()].sort(), antes = [...ids];
    expect(registrarCombo(d, ids, { id: 'combo-meu', nome: 'Meu', pecas })).toBeNull();
    expect(ids.slice(0, -1)).toEqual(antes);
    expect(ids.at(-1)).toBe('combo-meu');
    expect(compilarBey('combo-meu', d).nome).toBe('Meu');
    const r = novaRodada(criarContexto(d), 'combo-meu', 'rock-leone-145wb', 7);
    expect(r.specs[0].massa).toBeCloseTo(resumoDaBancada(d, pecas).massaG! / 1000, 12);
    expect(idsDaSelecao(ids, false)).toEqual(antes);
    expect(idsDaSelecao(ids, true)).toEqual(ids);
    retirarCombo(d, ids, 'combo-meu');
    retirarCombo(d, ids, 'galaxy-pegasus-w105r2f'); // bey de fábrica nunca sai
    expect(ids).toEqual(antes);
    expect(d.beys.size).toBe(dados.beys.size);
  });

  it('combo igual a um bey de fábrica não escreve por cima dele; combo que não monta fica de fora com o motivo', () => {
    const d = { ...dados, beys: new Map(dados.beys) }, ids = [...d.beys.keys()];
    expect(registrarCombo(d, ids, { id: 'combo-igual', nome: 'Igual', pecas: galaxy.pecas })).toBeNull();
    expect(d.beys.get(galaxy.id)).toBe(galaxy);
    expect(registrarCombo(d, ids, { id: 'combo-ruim', nome: 'Ruim', pecas: { ...pecas, tip: 'nao-existe' } })).toMatch(/não existe/);
    expect(registrarCombo(d, ids, { id: 'sem-prefixo', nome: 'X', pecas })).toMatch(/prefixo/);
    expect(ids).not.toContain('combo-ruim');
    expect(comboComPecas([{ id: 'combo-a', nome: 'A', pecas }], { ...pecas })?.id).toBe('combo-a');
  });

  it('rodapé: massa, altura e ATK/DEF/STA do montarCombo; o selo diz o erro quando não monta', () => {
    const ok = resumoDaBancada(dados, pecas);
    expect(ok.selo.tipo).toBe('ok'); // a altura estimada é nota, não aviso
    expect(ok.massaG!).toBeGreaterThan(30);
    expect(ok.barras.map((b) => b.chave)).toEqual(['atk', 'def', 'sta']);
    const ruim = resumoDaBancada(dados, { ...pecas, tip: 'x-d' });
    expect(ruim.selo).toMatchObject({ tipo: 'erro' });
    expect(ruim.selo.detalhe).toMatch(/fundo 4D/);
    expect(ruim.massaG).toBeNull();
  });
});
