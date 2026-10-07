// claude---(testes-determinismo)
// Os replays de referência precisam dar os mesmos hashes. Se a física mudou de propósito,
// `npm run replays:regerar` e conferir a diferença antes do commit.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';

const PASTA = fileURLToPath(new URL('.', import.meta.url));
// claude---(replays-familia) os familia-*.json rodam em replays-familia.test.ts (outro arquivo = outro worker do vitest: o tempo total cai)
// claude---(testes-camadas) REPLAYS_SO=a.json,b.json: só estes (a fumaça do portao --rapido, camadas.ts); sem a variável rodam todos, como sempre
const so = process.env.REPLAYS_SO?.split(',');
const arquivos = readdirSync(PASTA).filter((f) => f.endsWith('.json') && !f.startsWith('familia-') && (!so || so.includes(f)));

describe('replays de referência', () => {
  it('existe pelo menos um', () => {
    expect(arquivos.length).toBeGreaterThan(0);
  });
  for (const f of arquivos) {
    it(`${f} reproduz os mesmos hashes`, async () => {
      const replay = JSON.parse(readFileSync(join(PASTA, f), 'utf8')) as Replay;
      const dados = await carregarDadosNode();
      expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, dados))).toBeNull();
    });
  }
});
