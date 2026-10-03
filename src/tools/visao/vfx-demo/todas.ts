// claude---(vfx-opus)
// Todas as cenas da demonstração, na ordem das folhas.
import { CENAS } from './cenas.ts';
import type { Cena } from './cenas.ts';
import { CENAS_MOVIMENTO } from './cenas-movimento.ts';

export const TODAS: readonly Cena[] = [...CENAS, ...CENAS_MOVIMENTO];
