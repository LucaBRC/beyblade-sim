// claude---(leva-thingiverse)
// As 16 peças do Thingiverse sem equivalente no jogo: o STL de física que `orientar-thingiverse.ts` grava (mm, Y para cima, fundo em
// y = 0, eixo em x = z = 0), lido cru. A tabela está em pecas-thingiverse.ts.
import type { Fonte } from './fontes.ts';
import { PECAS_THINGIVERSE, arquivoFisica } from './pecas-thingiverse.ts';

export const FONTES_THINGIVERSE: readonly Fonte[] = PECAS_THINGIVERSE.map((p) => ({ id: p.id, origem: arquivoFisica(p) }));
