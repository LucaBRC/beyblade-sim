// claude---(ux-efeitos)
// A lista dos efeitos da tecla V como o dono os vê: o título e uma linha do que se vê, na ordem em que o V os alcança (os 3 looks antigos e, depois,
// as direções). A seção "Efeitos visuais" da J e o aviso do V leem daqui; look ou direção nova entra sozinha, pois a lista nasce dos dois registros
// (cada um é obrigado a ter `titulo` e `descricao`). O padrão se acha pela SIGLA, nunca por número. Puro.

import { DIRECOES } from './direcoes/index.ts';
import { LOOKS } from './looks.ts';

export interface Efeito {
  /** a posição no V (a mesma de `Vfx.look`) */
  readonly indice: number;
  /** a sigla da direção ('D', 'A', 'CMF'...); null nos 3 looks antigos */
  readonly sigla: string | null;
  readonly titulo: string;
  readonly descricao: string;
}

export const EFEITOS: readonly Efeito[] = [
  ...LOOKS.map((l, i): Efeito => ({ indice: i, sigla: null, titulo: l.titulo, descricao: l.descricao })),
  ...DIRECOES.map((d, i): Efeito => ({ indice: LOOKS.length + i, sigla: d.sigla, titulo: d.titulo, descricao: d.descricao })),
];

/** o look de hoje: o impacto (arena), a primeira direção D */
export const SIGLA_PADRAO = 'D';
export const INDICE_PADRAO: number = EFEITOS.findIndex((e) => e.sigla === SIGLA_PADRAO);
