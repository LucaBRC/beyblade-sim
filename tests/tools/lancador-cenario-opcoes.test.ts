// claude---(leva-lancador-cenario)
// As duas opções de tela (lançador 3D e cenário do 3DS): desligadas por padrão (data/ e catálogo), no Em teste da janela J, valendo em todo preset
// do canal, e SEM efeito no hash (a rodada e o replay dão os mesmos hashes com as duas ligadas). Só desenho: o sim nunca as lê.
import { describe, expect, it } from 'vitest';
import { cenarioEscolhido, CHAVE_CENARIO, CHAVE_LANCADOR_3D, lancador3dLigado } from '../../src/content/visual-ligado.ts';
import { listarParametros } from '../../src/content/parametros.ts';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { EM_TESTE } from '../../src/tools/painel-arcade/em-teste.ts';
import * as P from '../../src/tools/painel-arcade/protocolo.ts';
import { CanalArcade } from '../../src/tools/visao/canal-arcade.ts';
import type { PainelDoCanal } from '../../src/tools/visao/canal-arcade.ts';
import { CENARIOS_3DS, cenarioDoValor } from '../../src/tools/visao/cenario/lista.ts';
import { avancar, criarContexto, novaRodada } from '../../src/tools/visao/batalha.ts';
import { rodarReplay, primeiraDivergencia } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dados = await carregarDadosNode();
const catalogo = listarParametros(dados); // claude---(testes-camadas) o catálogo uma vez por arquivo (compilar os beys custa ~3 s)
const ligadas = { ...dados, tuning: { ...dados.tuning, [CHAVE_LANCADOR_3D]: 1, [CHAVE_CENARIO]: 4 } };

describe('opções de tela: lançador 3D e cenário', () => {
  it('desligadas no tuning de data/; ligam com 1 (lançador) e 1 a 7 (cenário); sem o grupo em data/, desligadas', () => {
    expect(lancador3dLigado(dados)).toBe(false);
    expect(cenarioEscolhido(dados)).toBe(0);
    expect(lancador3dLigado(ligadas)).toBe(true);
    expect(cenarioEscolhido(ligadas)).toBe(4);
    expect(lancador3dLigado({ ...dados, arcade: null })).toBe(false);
    expect(cenarioEscolhido({ ...dados, arcade: null })).toBe(0);
  });

  it('estão no catálogo (bloco arcade, valor 0, usadas) e no Em teste, com o cenário em 0 a 7 igual à lista', () => {
    const lista = listarParametros(dados);
    for (
      const chave of [CHAVE_LANCADOR_3D, CHAVE_CENARIO]
    ) expect(lista.find((p) => p.chave === chave), chave).toMatchObject({ bloco: 'arcade', valor: 0, usada: true });
    expect(EM_TESTE.find((i) => i.chave === CHAVE_LANCADOR_3D)).toMatchObject({ grupo: 'visual', ligar: 1 });
    const cen = EM_TESTE.find((i) => i.chave === CHAVE_CENARIO)!;
    expect(cen.opcoes!.map((o) => o.valor)).toEqual([0, ...CENARIOS_3DS.map((c) => c.valor)]);
    expect(CENARIOS_3DS.map((c) => c.valor)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(cenarioDoValor(7)?.id).toBe('cenario-demo1208');
    expect(cenarioDoValor(0)).toBeUndefined();
  });

  it('a janela J liga as duas pelo F1 na Física pura e no Realista (sem trava)', async () => {
    const noF1 = new Map<string, number>();
    const painel: PainelDoCanal = {
      mudar: (k, v) => { noF1.set(k, v); return true; }, valorDe: (k) => noF1.get(k) ?? 0, alterada: (k) => noF1.has(k), salvar: async () => '',
      digitando: () => false
    };
    const enviadas: unknown[] = [];
    const c = new CanalArcade({ painel, ids: [...dados.beys.keys()].sort(), indices: [0, 1], lancar: () => {}, semente: () => 1, replay: () => false },
      dados, { postMessage: (m) => enviadas.push(m), onmessage: null }, null, catalogo);
    for (const preset of ['pura', 'realista'] as const) {
      for (const [chave, valor] of [[CHAVE_LANCADOR_3D, 1], [CHAVE_CENARIO, 3]] as const) {
        noF1.clear();
        await c.tratar(P.preset(preset));
        await c.tratar(P.mudar(chave, valor));
        expect(noF1.get(chave), `${preset} ${chave}`).toBe(valor);
        const e = P.lerMensagem(enviadas.at(-1));
        if (e?.tipo === 'estado') expect(e.desligados).not.toContain(chave);
      }
    }
  });
});

describe('opções de tela: o hash não muda', () => {
  it('a rodada da batalha com as duas ligadas dá os mesmos hashes (3000 ticks, 2 sementes) e os mesmos comandos de lançamento', () => {
    for (const semente of [11, 12]) {
      const a = novaRodada(criarContexto(dados), 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', semente);
      const b = novaRodada(criarContexto(ligadas), 'storm-pegasus-105rf', 'meteo-l-drago-lw105lf', semente);
      expect(b.mundo.fila).toEqual(a.mundo.fila);
      const ca = criarContexto(dados), cb = criarContexto(ligadas);
      for (let i = 0; i < 3000; i++) { avancar(a, ca); avancar(b, cb); }
      expect(a.gravacao!.hashes.length).toBe(3);
      expect(b.gravacao!.hashes).toEqual(a.gravacao!.hashes);
    }
  });

  it('os replays de referência rodam com as duas ligadas e batem os hashes gravados', () => {
    for (const nome of ['solo-pegasus.json', 'duelo-pegasus-ldrago.json', 'arcade-pegasus-libra.json']) {
      const replay = JSON.parse(readFileSync(fileURLToPath(new URL(`../replays/${nome}`, import.meta.url)), 'utf8')) as Replay;
      expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, ligadas)), nome).toBeNull();
    }
  });
});
