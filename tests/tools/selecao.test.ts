// claude---(selecao-hud) a lógica da tela de seleção que não é desenho: a escolha, a ficha, o histórico, a revanche e trocar lados.
import { describe, expect, it } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { escolhaDaUrl, escolhaDoBey } from '../../src/tools/visao/selecao/escolha.ts';
import type { Escolha } from '../../src/tools/visao/selecao/escolha.ts';
import { fichaDoBey, nomeCurto, separarNome } from '../../src/tools/visao/selecao/ficha.ts';
import { Historico, trocarLados } from '../../src/tools/visao/selecao/historico.ts';

const dados = await carregarDadosNode();
const esc = (id: string): Escolha => escolhaDoBey(dados, id);

describe('escolha: a lista de peças mais o id de origem', () => {
  it('a escolha de um bey pronto tem as peças dele, não só o id', () => {
    const e = esc('big-bang-pegasis-f-d');
    expect(e.origem).toBe('big-bang-pegasis-f-d');
    expect(e.pecas).toEqual(dados.beys.get('big-bang-pegasis-f-d')!.pecas);
    expect(e.pecas.track).toBeUndefined(); // fundo 4D: a ponta faz o papel do track
    expect(esc('storm-pegasus-105rf').pecas).toEqual({ face: 'pegasus', clearWheel: 'pegasus', metalWheel: 'storm', track: '105', tip: 'rf' });
  });
  it('bey que não existe é erro; na URL, id inválido ou ausente vira null', () => {
    expect(() => esc('nao-existe')).toThrow(/nao-existe/);
    expect(escolhaDaUrl(dados, 'nao-existe')).toBeNull();
    expect(escolhaDaUrl(dados, null)).toBeNull();
    expect(escolhaDaUrl(dados, 'rock-leone-145wb')?.origem).toBe('rock-leone-145wb');
  });
});

describe('ficha do cartão', () => {
  it('massa é a soma das peças de data/parts, em gramas', () => {
    const f = fichaDoBey(dados, 'big-bang-pegasis-f-d');
    const b = dados.beys.get('big-bang-pegasis-f-d')!;
    const soma = [dados.faces.get(b.pecas.face)!, dados.clearWheels.get(b.pecas.clearWheel)!, dados.metalWheels.get(b.pecas.metalWheel)!,
      dados.tips.get(b.pecas.tip)!].reduce((s, p) => s + p.massa.si * 1000, 0);
    expect(f.massaG).toBeCloseTo(soma, 9);
    expect(f.pecas.map((p) => p.rotulo)).toEqual(['face', 'clear wheel', 'metal wheel', 'track', 'ponta']);
    expect(f.pecas[3]!.nome).toBeNull(); // sem track
    expect(f.quatroD).toBe(true);
    expect(f.tipo).toBe('ataque');
    expect(f.trocaRpm).toEqual([2500]);
    expect(fichaDoBey(dados, 'storm-pegasus-105rf').trocaRpm).toEqual([]);
  });
  it('separa o nome do combo (a última palavra com número ou dois-pontos)', () => {
    expect(separarNome('Big Bang Pegasis F:D')).toEqual({ nome: 'Big Bang Pegasis', combo: 'F:D' });
    expect(separarNome('Storm Aquario 100HF/S')).toEqual({ nome: 'Storm Aquario', combo: '100HF/S' });
    expect(separarNome('Pegasus')).toEqual({ nome: 'Pegasus', combo: '' });
  });
  it('o nome da peça perde o tipo da frente (a linha da ficha já diz)', () => {
    expect(nomeCurto('4D Fusion Wheel Cosmic (Big Bang)')).toBe('Cosmic (Big Bang)');
    expect(nomeCurto('Performance Tip RF (Rubber Flat)')).toBe('RF (Rubber Flat)');
    expect(nomeCurto('Spin Track 105')).toBe('105');
    expect(fichaDoBey(dados, 'storm-pegasus-105rf').pecas.map((p) => p.nome)).toEqual(
      ['Pegasus I', 'Pegasus I', 'Storm', '105', 'RF (Rubber Flat)']);
  });
});

describe('histórico, revanche e trocar lados', () => {
  const a = esc('storm-pegasus-105rf'), b = esc('meteo-l-drago-lw105lf'), c = esc('rock-leone-145wb');
  it('guarda as N últimas, a mais nova primeiro; revanche é o par e o estádio da última', () => {
    const h = new Historico(2);
    expect(h.revanche()).toBeNull();
    h.registrar({ escolhas: [a, b], estadio: 'bb10', resultado: 'vermelho · ring-out' });
    h.registrar({ escolhas: [b, c], estadio: 'lab-ataque', resultado: 'empate' });
    h.registrar({ escolhas: [c, a], estadio: 'bb10', resultado: 'azul · sleep-out' });
    expect(h.lista.map((p) => p.escolhas.map((e) => e.origem))).toEqual([[c.origem, a.origem], [b.origem, c.origem]]);
    expect(h.revanche()).toEqual({ escolhas: [c, a], estadio: 'bb10' });
  });
  it('trocar lados inverte 1P e 2P sem mexer no original', () => {
    const par = [a, b] as const;
    expect(trocarLados(par)).toEqual([b, a]);
    expect(par).toEqual([a, b]);
  });
});
