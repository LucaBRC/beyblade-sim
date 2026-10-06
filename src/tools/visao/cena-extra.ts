// claude---(leva-lancador-cenario)
// Os dois extras de cena da batalha, cada um atrás da sua opção do "Em teste" da janela J (desligadas por padrão): o lançador 3D
// (`arcade.lancador3d.ligado`) e o cenário do 3DS (`arcade.cenario.escolha`). O main.ts só chama `aoLancar` e `quadro`. SÓ DESENHO: nada de
// física e nada no hash do replay. Lê o valor das opções no F1 (o mesmo estado que a janela J muda), então ligar na janela vale na hora.
import type * as THREE from 'three';
import type { Contexto, Rodada } from './batalha.ts';
import { CenarioVisual } from './cenario/cenario-visual.ts';
import { LancadorVisual } from './lancador-3d/lancador-visual.ts';
import type { Modelos } from './modelos-batalha.ts';
import { CHAVE_CENARIO, CHAVE_LANCADOR_3D } from '../../content/visual-ligado.ts';

export interface LigacaoCenaExtra {
  readonly cena: THREE.Scene;
  readonly modelos: Modelos;
  /** o valor atual de uma chave do painel F1 (undefined = sem valor) */
  valor(chave: string): number | undefined;
  /** raio de saída do estádio da batalha, m */
  raio(): number;
}

export class CenaExtra {
  private readonly lancador: LancadorVisual;
  private readonly cenario: CenarioVisual;
  private readonly l: LigacaoCenaExtra;

  constructor(l: LigacaoCenaExtra) {
    this.l = l;
    this.lancador = new LancadorVisual(l.cena, l.modelos);
    this.cenario = new CenarioVisual(l.cena, l.modelos);
  }

  /** A rodada nasceu (tick 0). `beys`: os grupos da tela, na ordem dos lados. */
  aoLancar(r: Rodada, ctx: Contexto, beys: readonly THREE.Object3D[]): void { this.lancador.aoLancar(r, ctx, beys, this.lancadorLigado()); }

  private lancadorLigado(): boolean { return (this.l.valor(CHAVE_LANCADOR_3D) ?? 0) >= 0.5; }

  /** A cada quadro de tela, depois de posar os beys (`dt` em s reais). */
  quadro(dt: number, r: Rodada, ctx: Contexto, beys: readonly THREE.Object3D[], tickRender: number): void {
    this.lancador.quadro(dt, r, ctx, beys, tickRender, this.lancadorLigado());
    this.cenario.quadro(this.l.valor(CHAVE_CENARIO) ?? 0, this.l.raio(), ctx.mesa?.altura);
  }
}
