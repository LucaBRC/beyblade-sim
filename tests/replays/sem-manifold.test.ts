// claude---(manifold) claude---(disco-chao) claude---(crista-ressalto)
// Com o manifold e o warm start desligados, o duelo de referência reproduz os hashes de sem-manifold/duelo-pegasus-ldrago.json
// (contornos reais, chão em grade e arena). Âncora regerada a cada mudança de física que não toca o caminho sem manifold:
// 1) disco-chao (ponta plana nova): com o disco antigo trocado em memória o arquivo de 3b33e0d continuava igual bit a bit;
// 2) crista em ressalto (mapa do BB-10 novo) sobre o master com a ponta nova da disco-chao: regerada com manifold e warm start
//    desligados; protege o caminho sem manifold de mudanças futuras do solver. A equivalência com o master 3b33e0d foi
//    provada até 5741b45 (a base da crista em ressalto).
// claude---(f2b-ligar) 3) atrito em bloco (atrito-bloco.ts): regerada no merge; com o grampo radial de volta no lugar do
//    atritoDisco, o merge reproduz o arquivo da crista em ressalto bit a bit (o atrito é a única diferença). Roda sem o
//    contato macio (sem a elasticidade de data/fisica.ts, nenhum par é macio): o macio muda o duelo de propósito.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';

describe('âncora sem manifold (regerada na crista em ressalto)', () => {
  it('manifold e warm start desligados: o duelo Pegasus × L-Drago reproduz a âncora regerada em "Tornado Ridge em ressalto" bit a bit', async () => {
    const replay = JSON.parse(readFileSync(fileURLToPath(new URL('./sem-manifold/duelo-pegasus-ldrago.json', import.meta.url)), 'utf8')) as Replay;
    const dados = await carregarDadosNode();
    const { elasticidade: _, ...rigida } = dados.fisica!; // claude---(f2b-ligar) sem pares macios
    dados.fisica = rigida;
    expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, dados, { manifold: false, warmStart: false }))).toBeNull();
  });
});
