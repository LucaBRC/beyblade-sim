// claude---(batalha-serie-relogio)
// A série e o relógio na tela: toggles desligados por padrão (nada muda), o relógio na rodada ao vivo, o texto do aviso e o Em teste.
import { describe, expect, it } from 'vitest';
import * as P2 from '../../src/tools/painel-arcade/protocolo.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { relogioDaPartida, serieLigada } from '../../src/content/partida-ligada.ts';
import { desempatePeloRelogio } from '../../src/game/relogio.ts';
import { DT } from '../../src/sim/mundo.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import { textoAviso } from '../../src/tools/visao/aviso-resultado.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import type { Rodada } from '../../src/tools/visao/batalha.ts';
import { SerieNaTela } from '../../src/tools/visao/serie-visao.ts';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const comTuning = (t: Record<string, number>) => ({ ...dados, tuning: { ...dados.tuning, ...t } });
const P = 'storm-pegasus-105rf', L = 'meteo-l-drago-lw105lf';

describe('toggles da série e do relógio', () => {
  it('desligados em data/: sem série, sem relógio; ligados pelo tuning', () => {
    expect(serieLigada(dados)).toBe(false);
    expect(relogioDaPartida(dados)).toBeNull();
    expect(serieLigada(comTuning({ 'arcade.partida.serie': 1 }))).toBe(true);
    expect(relogioDaPartida(comTuning({ 'arcade.partida.relogioS': 25 }))).toEqual({ tempoMaxS: 25, folgaGiro: 0.03 });
    expect(relogioDaPartida({ ...dados, arcade: null })).toBeNull();
  });

  it('no catálogo (bloco arcade, usadas) e no Em teste', () => {
    for (const [chave, valor] of [['arcade.partida.serie', 0], ['arcade.partida.relogioS', 0], ['arcade.partida.folgaGiro', 0.03]] as const) {
      expect(listarParametros(dados).find((p) => p.chave === chave), chave).toMatchObject({ bloco: 'arcade', valor, usada: true });
    }
    expect(EM_TESTE.find((i) => i.chave === 'arcade.partida.serie')?.ligar).toBe(1);
    expect(EM_TESTE.find((i) => i.chave === 'arcade.partida.relogioS')?.ligar).toBe(25);
  });
});

describe('o relógio na rodada ao vivo', () => {
  it('sem o toggle a rodada não tem relógio; com ele, o resultado sai no tick do tempo (se ninguém caiu antes)', () => {
    expect(novaRodada(criarContexto(dados), P, L, 1).relogio).toBeUndefined();
    const ctx = criarContexto(comTuning({ 'arcade.partida.relogioS': 1 }));
    // 1 s é menos que qualquer eliminação natural do par: o relógio decide
    const r = novaRodada(ctx, P, L, 3);
    expect(r.relogio?.tick).toBe(Math.round(1 / DT));
    while (!r.resultado && r.mundo.tick < 5000) avancar(r, ctx);
    expect(r.resultado?.finalizacao).toBe('tempo');
    expect(r.resultado?.tick).toBe(Math.round(1 / DT));
    const [w0, w1] = r.relogio!.omega0;
    expect(w0).toBeGreaterThan(0);
    expect(w1).toBeGreaterThan(0);
  });

  it('o relógio é só leitura: o sim anda igual com e sem ele até o tick do relógio', () => {
    const sem = criarContexto(dados), com = criarContexto(comTuning({ 'arcade.partida.relogioS': 1 }));
    const a = novaRodada(sem, P, L, 4), b = novaRodada(com, P, L, 4);
    for (let i = 0; i < 1500; i++) { avancar(a, sem); avancar(b, com); }
    expect(b.mundo.corpos.map((c) => [c.p, c.v, c.q, c.L])).toEqual(a.mundo.corpos.map((c) => [c.p, c.v, c.q, c.L]));
    expect(a.mundo.corpos[0]!.L).not.toEqual({ x: 0, y: 0, z: 0 }); // o teste compara de verdade
  });
});

describe('série na tela', () => {
  const regras = { pontosRingOut: 1, pontosSleepOut: 1, pontosParaVencer: 2 };
  const rodada = (resultado: Rodada['resultado']): Rodada => ({ resultado, fatos: [], mundo: { posRodada: null } }) as unknown as Rodada;

  it('desligada: nada (null) e o aviso é o de antes', () => {
    const s = new SerieNaTela();
    s.aoLancar(false, 'a|b');
    const r = rodada({ vencedor: 0, finalizacao: 'ring-out', tick: 9, pontos: 1 });
    expect(s.quadro(r, regras, true)).toBeNull();
    expect(textoAviso(r, s.atual)!.detalhe).toMatch(/R recomeça$/);
  });

  it('ligada: o placar só fecha com o vencedor liberado; R = próxima rodada e, no fim, revanche', () => {
    const s = new SerieNaTela();
    s.aoLancar(true, 'a|b');
    const r1 = rodada({ vencedor: 0, finalizacao: 'ring-out', tick: 9, pontos: 1 });
    expect(s.quadro(r1, regras, false)!.placar.pontos).toEqual([0, 0]);
    expect(s.quadro(r1, regras, true)!.placar.pontos).toEqual([1, 0]);
    expect(s.quadro(r1, regras, true)!.placar.pontos).toEqual([1, 0]); // uma vez só
    expect(textoAviso(r1, s.atual)!.detalhe).toMatch(/placar 1 × 0 \(2 vencem\).* · R próxima rodada$/);
    s.aoLancar(true, 'a|b');
    const r2 = rodada({ vencedor: 0, finalizacao: 'sleep-out', tick: 9, pontos: 1 });
    const fim = s.quadro(r2, regras, true)!;
    expect(fim).toMatchObject({ fim: true, vencedor: 0, numero: 2 });
    const t = textoAviso(r2, s.atual)!;
    expect(t.titulo).toBe('VERMELHO VENCE A SÉRIE');
    expect(t.detalhe).toMatch(/R revanche$/);
    s.aoLancar(true, 'a|b');
    expect(s.quadro(rodada(null), regras, true)).toMatchObject({ fim: false, numero: 1, placar: { pontos: [0, 0] } });
  });

  it('aviso do relógio: com vencedor e empate', () => {
    const ganha = textoAviso(rodada(desempatePeloRelogio(5, [0.8, 0.3], { tempoMaxS: 25, folgaGiro: 0.03 })))!;
    expect(ganha.titulo).toBe('VERMELHO VENCE');
    expect(ganha.detalhe).toMatch(/^TEMPO: vermelho guardou mais giro · \+1 ponto/);
    const empate = textoAviso(rodada(desempatePeloRelogio(5, [0.5, 0.5], { tempoMaxS: 25, folgaGiro: 0.03 })))!;
    expect(empate.titulo).toBe('EMPATE');
    expect(empate.detalhe).toMatch(/^TEMPO: giros parecidos, a rodada se repete · \+0 pontos/);
  });
});

describe('a janela J', () => {
  it('liga a série e o relógio pelo F1 na Física pura e no Realista (sem trava)', async () => {
    const noF1 = new Map<string, number>();
    const painel: PainelDoCanal = {
      mudar: (k, v) => { noF1.set(k, v); return true; }, valorDe: (k) => noF1.get(k) ?? 0, alterada: (k) => noF1.has(k), salvar: async () => '',
      digitando: () => false
    };
    const enviadas: unknown[] = [];
    const c = new CanalArcade({ painel, ids: [...dados.beys.keys()].sort(), indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => false },
      dados, { postMessage: (m) => enviadas.push(m), onmessage: null }, null, catalogo);
    for (const preset of ['pura', 'realista'] as const) {
      for (const [chave, valor] of [['arcade.partida.serie', 1], ['arcade.partida.relogioS', 25]] as const) {
        noF1.clear();
        await c.tratar(P2.preset(preset));
        await c.tratar(P2.mudar(chave, valor));
        expect(noF1.get(chave), `${preset} ${chave}`).toBe(valor);
        const e = P2.lerMensagem(enviadas.at(-1));
        if (e?.tipo === 'estado') expect(e.desligados).not.toContain(chave);
      }
    }
  });
});
