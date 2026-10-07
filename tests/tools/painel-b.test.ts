// claude---(painel-b) // claude---(faxina) dividido em mais de um arquivo
// A janela J do mockup B2: sensações prontas, ajuste fino (controles nomeados), Avançado e a seção Em teste.
import { describe, it, expect } from 'vitest';
import { CONTROLES, valoresEm } from '../../src/tools/painel-arcade/controles-nomeados.ts';
import { EstadoJanela } from '../../src/tools/painel-arcade/estado-janela.ts';
import { GRUPOS_AVANCADO, agruparPorCategoria } from '../../src/tools/painel-arcade/categorias.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { SENSACOES, barras, sensacaoAtual } from '../../src/tools/painel-arcade/sensacoes.ts';
import { botoes, montar, padroes, porChave } from './painel-b-base.ts';

describe('sensações prontas', () => {
  it('são 5, com id e nome distintos, e só usam chaves que existem no catálogo, dentro da faixa', () => {
    expect(SENSACOES).toHaveLength(5);
    expect(new Set(SENSACOES.map((s) => s.id)).size).toBe(5);
    expect(SENSACOES.map((s) => s.nome)).not.toContain('Realista'); // o modo do topo não se repete
    for (const s of SENSACOES) for (const [k, v] of Object.entries(s.valores)) {
      const b = botoes.find((x) => x.chave === k);
      expect(b, k).toBeDefined();
      expect(v).toBeGreaterThanOrEqual(b!.minSi);
      expect(v).toBeLessThanOrEqual(b!.maxSi);
    }
  });

  it('clicar aplica as chaves da sensação; mexer num ajuste depois vira "<sensação> + ajustes"', () => {
    const j = new EstadoJanela(botoes, padroes);
    const porrada = SENSACOES.find((s) => s.id === 'porrada')!;
    const ms = j.aplicarSensacao(porrada);
    expect(porChave(ms)).toEqual(porrada.valores);
    expect(ms.at(-1)).toEqual(P.pedirEstado());
    expect(j.rotulo()).toBe('Porrada');
    j.mudar('arcade.choque.forca', 60);
    expect(j.rotulo()).toBe('Porrada + ajustes');
    expect(sensacaoAtual({}, new Set(), null)).toEqual({ id: null, ajustes: false });
  });

  it('as mini-barras saem dos valores: Porrada bate mais e machuca mais que o Treino calmo', () => {
    const porrada = barras(SENSACOES.find((s) => s.id === 'porrada')!), calmo = barras(SENSACOES.find((s) => s.id === 'calmo')!);
    expect(porrada.batidas).toBeGreaterThan(calmo.batidas);
    expect(porrada.dano).toBeGreaterThan(calmo.dano);
    expect(porrada.duracao).toBeLessThan(calmo.duracao);
    for (const b of [porrada, calmo]) for (const x of Object.values(b)) expect(x >= 0 && x <= 1).toBe(true);
  });
});

describe('ajuste fino: controles nomeados', () => {
  it('o controle mexe nas chaves do mapa, nas posições nomeadas e entre elas', () => {
    const j = new EstadoJanela(botoes, padroes);
    const forca = CONTROLES.find((c) => c.id === 'forca')!, dano = CONTROLES.find((c) => c.id === 'dano')!;
    expect(porChave(j.aplicarControle(forca, 3))).toEqual({ 'arcade.choque.forca': 125 });
    expect(j.valores['arcade.choque.forca']).toBe(125);
    expect(Object.keys(porChave(j.aplicarControle(dano, 2))).sort()).toEqual(['arcade.dano.escalaDano', 'arcade.dano.tetoDano']);
    const meio = valoresEm(dano, 2.5);
    expect(meio[0]).toBeCloseTo(750, 6);
    expect(j.posicao(forca)).toBeCloseTo(3, 6);
  });

  it('voltar só aquele controle devolve as chaves dele ao padrão do preset e deixa as outras', () => {
    const j = new EstadoJanela(botoes, padroes);
    const forca = CONTROLES.find((c) => c.id === 'forca')!;
    j.aplicarControle(forca, 3);
    j.mudar('arcade.jogo.velocidade', 1.5);
    expect(j.controleMudou(forca)).toBe(true);
    j.voltar(forca.chaves);
    expect(j.controleMudou(forca)).toBe(false);
    expect(j.valores['arcade.jogo.velocidade']).toBe(1.5);
  });

  // claude---(opcoes-j) a Força das batidas mostrava Normal = 75 N com o padrão em 45 N: a posição "Normal" de todo controle é o padrão do Arcade
  it('a posição Normal de cada controle é o padrão do preset Arcade (Força das batidas: 45 N)', () => {
    for (const c of CONTROLES) {
      const normal = c.posicoes.find((p) => p.nome === 'Normal');
      if (normal) expect(normal.valores, c.id).toEqual(c.chaves.map((k) => padroes.arcade[k]));
    }
    expect(CONTROLES.find((c) => c.id === 'forca')!.posicoes.find((p) => p.nome === 'Normal')!.valores).toEqual([45]);
  });

  it('todo controle usa só chaves do catálogo, e a 1ª chave é monótona ao longo das posições', () => {
    for (const c of CONTROLES) {
      for (const k of c.chaves) expect(botoes.some((b) => b.chave === k), k).toBe(true);
      const xs = c.posicoes.map((p) => p.valores[0]!);
      const cresce = xs.every((x, i) => i === 0 || x >= xs[i - 1]!), desce = xs.every((x, i) => i === 0 || x <= xs[i - 1]!);
      expect(cresce || desce, c.id).toBe(true);
    }
  });
});

describe('Realista: grupos desligados travam', () => {
  it('Dano e Duração(HP) vêm travados, a sensação só aplica o que o modo tem e a mensagem de chave desligada não sai', async () => {
    const t = montar();
    await t.enviar([P.preset('realista')]);
    const dano = CONTROLES.find((c) => c.id === 'dano')!;
    expect(t.janela.preset).toBe('realista');
    expect(t.janela.travadoDe(dano)).toBe('total');
    expect(t.janela.travadoDe(CONTROLES.find((c) => c.id === 'forca')!)).toBeNull();
    expect(t.janela.travadoDe(CONTROLES.find((c) => c.id === 'duracao')!)).toBe('parcial');
    expect(porChave(t.janela.aplicarControle(dano, 3))).toEqual({});
    const msgs = porChave(t.janela.aplicarSensacao(SENSACOES.find((s) => s.id === 'porrada')!));
    expect(Object.keys(msgs)).not.toContain('arcade.dano.escalaDano');
    expect(msgs['arcade.choque.forca']).toBe(110);
  });
});

describe('Avançado', () => { // claude---(painel-j-limpeza) a lista é curada (categorias.ts): o resto do catálogo fica só no F1
  it('agrupa só as chaves da lista, em grupos com nome em português, e cada slider mostrado tem nome próprio e a linha curta', () => {
    const grupos = agruparPorCategoria(botoes);
    expect(grupos.map((g) => g.categoria)).toEqual(GRUPOS_AVANCADO.map((g) => g.titulo));
    for (const s of grupos.flatMap((g) => g.sliders)) {
      expect(s.nome, s.chave).not.toBe(s.chave);
      expect(s.curta.length, s.chave).toBeGreaterThan(20);
    }
  });
});
