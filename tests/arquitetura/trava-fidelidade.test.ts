// claude---(trava-fidelidade)
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { hashesFidelidade, DEPENDENCIAS } from '../../src/tools/node/travar-fidelidade.ts';

describe('trava dos limites de fidelidade', () => {
  it('os testes de fidelidade são os mesmos que ele aprovou (mudar = commit próprio + npm run trava:fidelidade)', () => {
    const trava = JSON.parse(readFileSync('tests/fidelidade/trava.json', 'utf8')) as Record<string, string>;
    expect(hashesFidelidade()).toEqual(trava);
  });

  // claude---(fidelidade-honesta) revisão total M5: o que os .fid.ts usam também define o teste (lançamento, teto de 300 s, placar, regras, include)
  it('a trava cobre também os arquivos de que os .fid.ts dependem', () => {
    const exigidos = ['src/tools/bancada/lancamentos.ts', 'src/tools/bancada/duelo.ts', 'src/game/placar.ts', 'data/regras.ts', 'vite.fidelidade.config.ts'];
    expect([...DEPENDENCIAS]).toEqual(expect.arrayContaining(exigidos));
    const trava = JSON.parse(readFileSync('tests/fidelidade/trava.json', 'utf8')) as Record<string, string>;
    for (const caminho of exigidos) expect(Object.keys(trava), caminho).toContain(caminho);
  });
});
