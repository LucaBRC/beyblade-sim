// claude---(testes-camadas) Fixture do contrato PORTAO_EXIGE_ASSETS (não roda sozinha: o nome não casa *.test.ts). Um recurso que existe, um glb que falta
// e um grupo cujo acervo falta. Sem a variável: 1 passa e 2 pulam. Com ela: 1 passa e 2 falham, dizendo o que falta.
import { it, expect } from 'vitest';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ausentes, describeAssets, itAssets } from '../exige-assets.ts';

const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));

itAssets('o recurso existe', ausentes(join(RAIZ, 'package.json')), () => { expect(1).toBe(1); });
itAssets('o glb que falta', ausentes(join(RAIZ, 'public/modelos/glb-que-nao-existe.glb')), () => { expect(1).toBe(1); });
describeAssets('o grupo cujo acervo falta', ausentes(join(RAIZ, 'acervo-que-nao-existe')), () => {
  it('o corpo do grupo', () => { expect(1).toBe(1); });
});
