// claude---(manifold)
// Com o manifold e o warm start desligados, o duelo de referência dá os hashes de antes do manifold
// (sem-manifold/duelo-pegasus-ldrago.json é o replay do master 3b33e0d, regerado lá, sem o manifold): contornos reais, chão em grade e arena.
// claude---(disco-chao) regerado na trilha disco-chao (ponta plana nova); com o disco antigo trocado em memória, o
// arquivo de 3b33e0d continuava igual bit a bit, então o caminho sem manifold não mudou.
// claude---(f2b-ligar) reancorado com o atrito em bloco (atrito-bloco.ts), com manifold e warm start desligados: com o grampo
// radial de volta no lugar do atritoDisco, o JSON antigo passava bit a bit (o atrito é a única diferença).
// claude---(f2b-ligar) e sem o contato macio (sem a elasticidade em data/fisica.ts, nenhum par é macio): o caminho
// rígido segue bit a bit; o macio muda o duelo de propósito (replays regerados).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';

describe('replay de antes do manifold', () => {
  it('desligado, o duelo Pegasus × L-Drago reproduz os hashes de antes bit a bit', async () => {
    const replay = JSON.parse(readFileSync(fileURLToPath(new URL('./sem-manifold/duelo-pegasus-ldrago.json', import.meta.url)), 'utf8')) as Replay;
    const dados = await carregarDadosNode();
    const { elasticidade: _, ...rigida } = dados.fisica!; // claude---(f2b-ligar) sem pares macios
    dados.fisica = rigida;
    expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, dados, { manifold: false, warmStart: false }))).toBeNull();
  });
});
