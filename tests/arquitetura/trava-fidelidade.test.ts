// claude---(trava-fidelidade)
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { hashesFidelidade } from '../../src/tools/node/travar-fidelidade.ts';

describe('trava dos limites de fidelidade', () => {
  it('os testes de fidelidade são os mesmos que ele aprovou (mudar = commit próprio + npm run trava:fidelidade)', () => {
    const trava = JSON.parse(readFileSync('tests/fidelidade/trava.json', 'utf8')) as Record<string, string>;
    expect(hashesFidelidade()).toEqual(trava);
  });
});
