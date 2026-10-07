// claude---(vfx-opus)
// O contrato de uma direção de arte do VFX. O motor (motor.ts) lê os fatos e as poses, decide QUANDO (nível, rajada,
// taxa, janela do lançamento) e chama a direção, que decide COMO (com o pincel). Puro: sem three.

import type { Bloom } from '../looks.ts';
import type { Nivel } from '../niveis.ts';
import type { Cor3 } from '../receitas.ts';
import type { EstiloFita } from './fita.ts';
import type { Normal, Pincel, Ponto } from './pincel.ts';

/** Um acontecimento já resolvido pelo motor: onde, para onde aponta, quem e o par de materiais. */
export interface Lance extends Ponto, Normal {
  /** bey principal (o que saiu, o que parou, o que bateu na parede; no choque, o lado a) */
  readonly lado: number;
  /** cor do bey `lado` e a do outro */
  readonly cor: Cor3; readonly outra: Cor3;
  /** classe do par: metal × metal, com borracha, misto (metal × plástico), plástico */
  readonly classe: 'metal' | 'borracha' | 'misto' | 'plastico';
  /** velocidade do bey (m/s, horizontal) e direção dela; no deslize, o deslizamento da ponta */
  readonly vel: number; readonly vx: number; readonly vz: number;
  /** altura do piso sob o ponto, m */
  readonly piso: number;
}

export interface PalcoDirecao {
  readonly fundo: number; readonly hemi: number; readonly sol: number;
  /** null = sem bloom (render direto, sem custo de composer) */
  readonly bloom: Bloom | null;
}

/** Cada método devolve o tremor de câmera que pede, m (0 = nenhum). */
export interface Direcao {
  // claude---(vfx-quarks) Q = Partículas (quarks); claude---(vfx-astra) M = Metal sob pressão; claude---(vfx-gemini-a) CMF = Corte Metal Fight;
  // claude---(vfx-gemini-b) FP = Faísca e Poeira; claude---(impacto-arena) D = impacto (arena)
  // claude---(vfx-bonitos) GM = Golpe Mangá; EN = Choque de Energia
  readonly sigla: 'A' | 'B' | 'C' | 'D' | 'M' | 'CMF' | 'FP' | 'Q' | 'GM' | 'EN';
  readonly nome: string;
  // claude---(ux-efeitos) como o dono vê o efeito (J e aviso do V): o título e uma linha do que se vê
  readonly titulo: string;
  readonly descricao: string;
  readonly palco: PalcoDirecao;
  readonly fita: EstiloFita | null;
  /** de onde sai a fita: centro do bey ou ponto da ponta no piso */
  readonly fitaNoPiso: boolean;
  /** choque bey × bey (já com a rajada fundida: um por batida) */
  choque(p: Pincel, l: Lance, nivel: Nivel): number;
  /** contato contínuo metal × metal deslizando (moedor), chamado a 200 Hz */
  atrito(p: Pincel, l: Lance, dt: number): void;
  /** roda na parede: batida (nivel >= 2) ou raspão contínuo (nivel < 2, chamado a 200 Hz com dt) */
  parede(p: Pincel, l: Lance, nivel: Nivel, dt: number): number;
  /** ponta deslizando no piso, a 200 Hz */
  poeira(p: Pincel, l: Lance, dt: number): void;
  /** no ar, saindo do lançador (a cada quadro, `forca` 1 → 0 ao longo da janela) */
  voo(p: Pincel, l: Lance, forca: number, dt: number): void;
  /** a ponta tocou o piso pela 1ª vez */
  pouso(p: Pincel, l: Lance): number;
  ringOut(p: Pincel, l: Lance): number;
  /** parou de girar (sleep-out) */
  parou(p: Pincel, l: Lance): number;
}
