// claude---(manifold) claude---(pilha-assento)
// Com o manifold e o warm start desligados, o duelo de referência reproduz os hashes de sem-manifold/duelo-pegasus-ldrago.json:
// regerado na trilha pilha-assento (pilha das peças por assento, borda da roda no hR), manifold e warm start desligados; protege o
// caminho sem manifold de mudanças futuras do solver. A equivalência com o master 3b33e0d foi provada até a882c7f (a base da pilha
// por assento). Contornos reais, chão em grade e arena.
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
