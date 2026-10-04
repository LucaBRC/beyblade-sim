// claude---(firmeza-eixo) a batalha ao vivo usa os atributos ATK/DEF/STA de cada lado (antes rodava com todos em 1)
import { describe, it, expect } from 'vitest';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { compilarArcade, ARCADE_NEUTRO } from '../../src/content/compilar-arcade.ts';
import { atributosEfetivos } from '../../src/content/atributos-rodada.ts';

describe('batalha: atributos do arcade', () => {
  it('modo Arcade: cada corpo leva os atributos efetivos do seu bey', async () => {
    const dados = await carregarDadosNode(), ctx = criarContexto(dados);
    const r = novaRodada(ctx, 'galaxy-pegasus-w105r2f', 'flame-libra-t125es', 1);
    expect(r.mundo.arcade.corpos).toEqual([
      atributosEfetivos(dados, 'galaxy-pegasus-w105r2f'),
      atributosEfetivos(dados, 'flame-libra-t125es'),
    ]);
    expect(r.mundo.arcade.corpos![0]!.atk).toBeGreaterThan(r.mundo.arcade.corpos![1]!.atk);
  });

  it('sem dano (física pura ou Realista): sem atributos', async () => {
    const dados = await carregarDadosNode(), ctx = criarContexto(dados), base = compilarArcade(dados);
    expect(novaRodada(ctx, 'galaxy-pegasus-w105r2f', 'flame-libra-t125es', 1, ARCADE_NEUTRO).mundo.arcade.corpos).toBeNull();
    const semDano = { ...base, regras: { ...base.regras, danoEscala: null } };
    expect(novaRodada(ctx, 'galaxy-pegasus-w105r2f', 'flame-libra-t125es', 1, semDano).mundo.arcade.corpos).toBeNull();
  });
});
