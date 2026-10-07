// claude---(a1-colunas)
// As opções do Impacto (câmera e luz do impacto) (saiu de impacto.ts pelo limite de 200 linhas).
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { LimiaresVfx } from '../vfx/niveis.ts';
import type { Vfx } from '../vfx/vfx.ts';
import type * as THREE from 'three';

export interface OpcoesImpacto {
  readonly vfx: Vfx; readonly camera: THREE.PerspectiveCamera; readonly controles: OrbitControls; readonly cena: THREE.Scene;
  readonly limiares: LimiaresVfx;
  /** raio de saída do estádio atual, m */
  readonly raio: () => number;
  /** a câmera fixa de antes (main.ts) */
  readonly enquadrar: () => void;
  /** true = tecla não é para cá (painel digitando, seleção aberta) */
  readonly ocupado: (e: KeyboardEvent) => boolean;
  /** claude---(ux-efeitos) a câmera orbital (a viva) no painel: `ligada` lê o valor de agora; `gravar` guarda o que a tecla O escolheu e devolve o que ficou */
  readonly cameraOrbital: { readonly ligada: () => boolean; readonly gravar: (ligada: boolean) => boolean };
}
