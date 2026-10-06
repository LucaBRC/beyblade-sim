// claude---(manifold) claude---(disco-chao) claude---(crista-ressalto)
// Com o manifold e o warm start desligados, o duelo de referência reproduz os hashes de sem-manifold/duelo-pegasus-ldrago.json
// (contornos reais, chão em grade e arena). Âncora regerada a cada mudança de física que não toca o caminho sem manifold:
// 1) disco-chao (ponta plana nova): com o disco antigo trocado em memória o arquivo de 3b33e0d continuava igual bit a bit;
// 2) crista em ressalto (mapa do BB-10 novo) sobre o master com a ponta nova da disco-chao: regerada com manifold e warm start
//    desligados; protege o caminho sem manifold de mudanças futuras do solver. A equivalência com o master 3b33e0d foi
//    provada até 5741b45 (a base da crista em ressalto).
// 3) claude---(coice-falso) normal bey × bey vértice × face, sobre o master 7c95b0f: regerada com manifold e warm start
//    desligados e saiu igual bit a bit; o replay com manifold também ficou igual ao do master.
// claude---(f2b-ligar) 4) atrito em bloco (atrito-bloco.ts), integrado com a coice-falso em trilha/integra2: regerada; com o grampo radial de volta no lugar do
//    atritoDisco, o merge reproduz o arquivo da crista em ressalto bit a bit (o atrito é a única diferença). O contato
//    macio vem desligado nos dados (contatoMacio.ligado = false).
// claude---(pilha-assento) 5) pilha das peças por assento (borda da roda no hR, track até o cubo, clear wheel e face encostadas),
//    sobre trilha/integra2 9411664: muda CoM, I1 e o contorno dos beys; regerada com manifold e warm start desligados.
// claude---(ponta-johnson) 6) ponta plana com o centro de pressão da punção inclinada (Johnson; k = (4/3)·E*·a³ no lugar do
//    anguloTransicao), sobre o master cc9217a: regerada com manifold e warm start desligados (muda a partir do tick 2000).
// claude---(bacia-bb10) 7) rebaixo central no BB-10 (o estádio mudou, não o solver), sobre o master c3396b1: regerada com
//    manifold e warm start desligados (muda a partir do tick 1000).
// claude---(calibrar-pontas) 8) calibração por ponta, opção B (fisica.arFormato 4,5 → 1 e raioGiro das pontas; o solver não mudou):
//    regerada com manifold e warm start desligados (muda a partir do tick 1000).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';

describe('âncora sem manifold (regerada na pilha por assento)', () => {
  it('manifold e warm start desligados: o duelo Pegasus × L-Drago reproduz a âncora regerada na pilha por assento bit a bit', async () => {
    const replay = JSON.parse(readFileSync(fileURLToPath(new URL('./sem-manifold/duelo-pegasus-ldrago.json', import.meta.url)), 'utf8')) as Replay;
    const dados = await carregarDadosNode();
    expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, dados, { manifold: false, warmStart: false }))).toBeNull();
  });
});
