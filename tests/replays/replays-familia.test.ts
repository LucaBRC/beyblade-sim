// claude---(replays-familia)
// Os replays novos da revisão total (M5): uma ponta de cada família até o bey parar, a rodada pelo caminho da tela e o dt de 4 kHz.
// Vivem em arquivo à parte do replays.test.ts só para rodar em outro worker. Gerados por src/tools/replays-familia.ts (npm run replays:regerar).
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { carregarDadosNode } from '../../src/tools/node/carregar-dados.ts';
import { rodarReplay, primeiraDivergencia } from '../../src/tools/replay.ts';
import type { Replay } from '../../src/tools/replay.ts';
import { FAMILIAS } from '../../src/tools/replays-familia.ts';

const PASTA = fileURLToPath(new URL('.', import.meta.url));
const arquivos = readdirSync(PASTA).filter((f) => f.startsWith('familia-') && f.endsWith('.json'));

describe('replays novos da família de pontas, da tela e do dt de 4 kHz', () => {
  it('existe um por família, mais a rodada da tela e o dt de 4 kHz', () => {
    for (const f of FAMILIAS) expect(arquivos).toContain(`${f.nome}.json`);
    expect(arquivos).toContain('familia-rodada-arcade-tela.json');
    expect(arquivos).toContain('familia-dt4000-duelo.json');
  });
  for (const f of arquivos) {
    it(`${f} reproduz os mesmos hashes`, async () => {
      const replay = JSON.parse(readFileSync(join(PASTA, f), 'utf8')) as Replay;
      const dados = await carregarDadosNode();
      expect(primeiraDivergencia(replay.hashes, rodarReplay(replay, dados))).toBeNull();
    });
  }
});
