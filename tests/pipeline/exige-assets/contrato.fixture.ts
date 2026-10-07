// claude---(testes-camadas) Fixture do contrato PORTAO_EXIGE_ASSETS (não roda sozinha: não casa *.test.ts). Cinco casos: um recurso que existe, o glb de um
// bey que falta (exigido pelo pacote, na lista falsa abaixo), o glb de uma peça que falta (fora do pacote), um grupo cujo acervo falta e um grupo sem falta.
// Sem a variável: 2 passam e 3 pulam. Com ela: 2 passam, 2 falham (o glb do bey e o acervo), dizendo o que falta, e o glb da peça pula, com o motivo impresso.
import { it, expect } from 'vitest';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ausentesEm, describeAssets, itAssets } from '../exige-assets.ts';

const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
const PACOTE = new Set(['modelos/bey-falso.glb']); // o que o pacote exigiria nesta fixture (a lista real está em electron/politica.cjs)
const falta = (...c: string[]) => ausentesEm(RAIZ, PACOTE, ...c);

itAssets('o recurso existe', falta(join(RAIZ, 'package.json')), () => { expect(1).toBe(1); });
itAssets('o glb do bey que falta', falta(join(RAIZ, 'public/modelos/bey-falso.glb')), () => { expect(1).toBe(1); });
itAssets('o glb da peça que falta', falta(join(RAIZ, 'public/modelos/pecas/peca-falsa.glb')), () => { expect(1).toBe(1); });
describeAssets('o grupo cujo acervo falta', falta(join(RAIZ, 'acervo-que-nao-existe')), () => {
  it('o corpo do grupo', () => { expect(1).toBe(1); });
});
describeAssets('o grupo sem falta', falta(join(RAIZ, 'package.json')), () => {
  it('o corpo do outro grupo', () => { expect(1).toBe(1); });
});
