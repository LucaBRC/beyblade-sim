// claude---(painel-j-limpeza)
// A limpeza da janela J: todo item visível tem nome próprio e descrição escrita para o dono (nunca a chave nem a fonte do catálogo),
// o Avançado só traz o que não está em outro lugar da janela, e as novidades das levas recentes estão todas na seção Em teste.
import { describe, it, expect } from 'vitest';
import { CONTROLES } from '../../src/tools/painel-arcade/controles-nomeados.ts';
import { GRUPOS_AVANCADO, agruparPorCategoria } from '../../src/tools/painel-arcade/categorias.ts';
import { CHAVES_DE_CONTROLES_EM_TESTE, EM_TESTE, GRUPOS_TESTE, anuladaPeloV3, ligadoEm } from '../../src/tools/painel-arcade/em-teste.ts';
import { ehInterruptorDeGolpe } from '../../src/tools/painel-arcade/modelo.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { SEM_DESCRICAO, TEXTOS, curtaDe, textoDe } from '../../src/tools/painel-arcade/textos.ts';
import { botoes, montar } from './painel-b-base.ts';

const chavesAvancado = GRUPOS_AVANCADO.flatMap((g) => g.chaves);
const chavesEmTeste = new Set(EM_TESTE.flatMap((i) => [i.chave, ...(i.numeros ?? [])]));
/** o jargão que o dono não lê: chave crua, "toggle", "protótipo", "tanh", fonte do catálogo */
const JARGAO = /arcade\.[a-z]|controles\.[a-z]|toggle|protótipo|tanh|formulaTipo|status\.modelo|design:|\.md\b/i;

describe('texto de todo item visível', () => {
  it('Avançado: nome próprio, descrição escrita e linha curta, sem chave nem jargão', () => {
    for (const k of chavesAvancado) {
      const t = textoDe(k);
      expect(TEXTOS[k], k).toBeDefined();
      expect(t.nome.includes('.') || t.nome.includes('EM TESTE'), `${k}: ${t.nome}`).toBe(false);
      expect(t.descricao, k).not.toBe(SEM_DESCRICAO);
      expect(curtaDe(k).length, k).toBeGreaterThan(20);
      expect(curtaDe(k).length, k).toBeLessThanOrEqual(240);
      expect(JARGAO.test(t.nome + curtaDe(k)), `${k}: ${curtaDe(k)}`).toBe(false);
    }
  });

  it('Em teste: cada linha tem nome e frase sem jargão; os números ao lado têm texto próprio', () => {
    for (const i of EM_TESTE) {
      expect(i.nome.includes('.'), i.id).toBe(false);
      expect(i.frase.length, i.id).toBeGreaterThan(20);
      expect(JARGAO.test(i.nome + i.frase), `${i.id}: ${i.frase}`).toBe(false);
      expect(GRUPOS_TESTE.some((g) => g.id === i.grupo), i.id).toBe(true);
      for (const k of i.numeros ?? []) {
        expect(TEXTOS[k], k).toBeDefined();
        expect(JARGAO.test(textoDe(k).nome + curtaDe(k)), k).toBe(false);
      }
    }
  });

  it('o modelo dos status diz o que é cada número (só 0 e 2 na janela)', () => {
    const m = EM_TESTE.find((i) => i.id === 'status-modelo')!;
    // claude---(j-ajustes) sem o 1 (o dono não o entende e o v3 não o usa); o catálogo e a faixa seguem 0 a 2
    expect(m.opcoes!.map((o) => o.valor)).toEqual([0, 2]);
    for (const o of m.opcoes!) expect(o.nome.length + (o.frase?.length ?? 0), String(o.valor)).toBeGreaterThan(10);
  });
});

describe('o que cada lugar da janela mostra', () => {
  it('toda chave do Avançado existe no catálogo e nenhuma aparece também no Em teste ou como controle do Ajuste fino de uma chave só', () => {
    const catalogo = new Set(botoes.map((b) => b.chave));
    const soUma = new Set(CONTROLES.filter((c) => c.chaves.length === 1).map((c) => c.chaves[0]));
    expect(new Set(chavesAvancado).size).toBe(chavesAvancado.length);
    for (const k of chavesAvancado) {
      expect(catalogo.has(k), k).toBe(true);
      expect(chavesEmTeste.has(k), `${k} já está no Em teste`).toBe(false);
      expect(soUma.has(k), `${k} já é um controle do Ajuste fino`).toBe(false);
    }
  });

  it('o Avançado agrupa só as chaves da lista, na ordem dela, e as fórmulas cruas dos atributos ficam só no F1', () => {
    const g = agruparPorCategoria(botoes);
    expect(g.flatMap((x) => x.sliders.map((s) => s.chave))).toEqual(chavesAvancado);
    for (
      const k of ['arcade.atributos.atkBase', 'arcade.atributos.pesoSmash', 'arcade.atributos.limiteMax', 'arcade.lancador.forcaMin']
    ) expect(chavesAvancado).not.toContain(k);
  });

  it('as levas recentes estão todas no Em teste, com a chave certa (desligadas como antes)', () => {
    const por = (id: string) => EM_TESTE.find((i) => i.id === id);
    const esperado: Record<string, string> = {
      'lancador-forca': 'arcade.lancador.ligado', serie: 'arcade.partida.serie', relogio: 'arcade.partida.relogioS', 'giro-parede': 'arcade.giro.parede',
      'status-modelo': 'arcade.status.modelo', 'handicap-massa': 'arcade.status.handicapMassa', 'atributos-v3': 'arcade.atributos.modelo',
      conservar: 'arcade.giro.conservar',
      'duas-fases': 'controles.investida.duasFases', 'barra-vazia': 'controles.barra.vazia', 'status-golpe': 'controles.investida.statusGolpe',
      inclinar: 'controles.orbita.ligado',
      especial: 'controles.especial.ligado', cpu: 'controles.cpu.ligado', 'ima-centro': 'arcade.imaCentro.ligado',
    };
    for (const [id, chave] of Object.entries(esperado)) expect(por(id)?.chave, id).toBe(chave);
    expect(por('atributos-v3')!.numeros).toContain('arcade.atributos.notaK');
    expect(por('cpu')!.numeros).toContain('controles.cpu.nivel');
    expect(por('lancador-forca')!.numeros).toContain('arcade.lancador.forcaJogador');
    expect(por('relogio')!.numeros).toContain('arcade.partida.folgaGiro');
    expect(por('ima-centro')!.numeros).toHaveLength(3); // o ímã: ligado + 3 números = 4 itens
    for (const i of EM_TESTE) expect(botoes.some((b) => b.chave === i.chave), i.chave).toBe(true);
    for (const k of chavesEmTeste) expect(botoes.some((b) => b.chave === k), k).toBe(true);
  });

  it('cada grupo do Em teste tem itens, e os ids continuam únicos', () => {
    for (const g of GRUPOS_TESTE) expect(EM_TESTE.some((i) => i.grupo === g.id), g.id).toBe(true);
    expect(new Set(EM_TESTE.map((i) => i.id)).size).toBe(EM_TESTE.length);
  });

  it('o nível da CPU é número, não interruptor: não entra nas chaves de golpe (o canal não liga a CPU com nível 2)', () => {
    expect(ehInterruptorDeGolpe('controles.cpu.nivel')).toBe(false);
    expect(CHAVES_DE_CONTROLES_EM_TESTE.has('controles.cpu.nivel')).toBe(false);
  });
});

describe('o que o Atributos v3 anula', () => {
  it('formulaTipo, o modelo dos status e o piso e o teto não valem com o v3 ligado; o handicap vale', () => {
    const ligado = { 'arcade.atributos.modelo': 1 }, desligado = { 'arcade.atributos.modelo': 0 };
    for (const k of ['arcade.atributos.formulaTipo', 'arcade.status.modelo', 'arcade.atributos.tetoAtributo', 'arcade.atributos.pisoAtributo']) {
      expect(anuladaPeloV3(k, ligado), k).toBe(true);
      expect(anuladaPeloV3(k, desligado), k).toBe(false);
    }
    expect(anuladaPeloV3('arcade.status.handicapMassa', ligado)).toBe(false);
  });
});

describe('o canal com os números novos', () => {
  it('o nível da CPU vai ao valor do painel (tuning da próxima rodada) e não liga a CPU; o modelo dos status também', async () => {
    const t = montar();
    await t.enviar([P.mudar('controles.cpu.nivel', 2), P.mudar('arcade.status.modelo', 2), P.mudar('arcade.status.handicapMassa', 2)]);
    expect(t.f1.valorDe('controles.cpu.nivel')).toBe(2);
    expect(t.f1.valorDe('arcade.status.modelo')).toBe(2);
    // nada virou interruptor de golpe: a CPU segue como o painel F a deixou
    expect(t.c.golpes()).toEqual({ investida: false, bloqueio: false, desvio: false, cpu: false });
    expect(t.janela.valores['controles.cpu.nivel']).toBe(2);
    const cpu = EM_TESTE.find((i) => i.id === 'cpu')!;
    expect(ligadoEm(cpu, t.janela.valores[cpu.chave])).toBe(false);
  });
});
