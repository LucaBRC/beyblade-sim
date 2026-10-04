// claude---(vfx-astra)
// Guarda só transições dos controles, copiadas por tick. A preparação nunca aparece adiantada ao render.
import type { EstadoControles } from '../../../../game/controles-tipos.ts';
import type { Lance } from './direcao.ts';
import type { Pincel } from './pincel.ts';
import { crescente } from './metal.ts';
import { CURVA, FORMA } from './particulas.ts';

type Estado = EstadoControles;
export class MetalGolpes {
  private fila: { tick: number; e: Estado }[] = [];
  private chave = '';
  private atual: Estado | null = null;
  get estado(): Estado | null { return this.atual; }
  private vistas = ['', ''];
  readonly rastroAte = [-1, -1];
  limpar(): void { this.fila = []; this.chave = ''; this.atual = null; this.vistas = ['', '']; this.rastroAte.fill(-1); }
  registrar(tick: number, e: EstadoControles | undefined): void {
    if (!e) return;
    const chave = JSON.stringify([e.fase, e.mira, e.golpe, e.investidaFim]);
    if (chave === this.chave) return;
    this.chave = chave;
    const copiar = (m: readonly [number, number] | null): readonly [number, number] | null => m ? [m[0], m[1]] : null;
    this.fila.push({ tick, e: { ...e, fase: [...e.fase], mira: [copiar(e.mira[0]), copiar(e.mira[1])] } });
  }
  avancar(tick: number): void { while (this.fila[0] && this.fila[0].tick <= tick) this.atual = this.fila.shift()!.e; }
  investindo(a: number, b: number, tick?: number): boolean {
    const fim = this.atual?.investidaFim;
    return [a, b].some((lado) => this.atual?.fase[lado] === 'investindo'
      || (fim?.acertou && fim.lado === lado && fim.tick === tick));
  }
  quadro(p: Pincel, l: Lance, t: number): void {
    const lado = l.lado, fase = this.atual?.fase[lado] ?? '', mira = this.atual?.mira[lado];
    if (fase === this.vistas[lado]) return;
    this.vistas[lado] = fase;
    if (fase === 'preparando' && mira) {
      const alvo = { ...l, nx: mira[0], ny: 0, nz: mira[1] };
      crescente(p, alvo, 1, 0.037, 0.25, true); crescente(p, alvo, -1, 0.037, 0.25, true);
      const m = p.base({ x: l.x + mira[0] * 0.038, y: l.piso + 0.002, z: l.z + mira[1] * 0.038 });
      m.forma = FORMA.lasca; m.ex = mira[0]; m.ey = 0; m.ez = mira[1];
      m.tam0 = 0.018; m.tam1 = 0.008; m.larg = 0.003; m.vida = 0.25;
      m.curva = CURVA.linear; m.a = 0.55; [m.r, m.g, m.b] = l.cor; p.materia.emitir(m);
    } else if (fase === 'investindo') this.rastroAte[lado] = t + 0.18;
    else if (fase === 'recuperando') crescente(p, { ...l, nx: 1, nz: 0, cor: [0.4, 0.42, 0.45] }, 1, 0.024, 0.18, true);
  }
}
