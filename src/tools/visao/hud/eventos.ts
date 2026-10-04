// claude---(selecao-hud)
// O feed de eventos do HUD: lê os fatos que a visão já recebe (rodada.fatos: choque, saiu, parou; o `contato` não
// entra ali) e devolve só os novos, em palavras. O nível do choque é o mesmo do VFX (impulso livre, limiares de data/).
import type { Fato } from '../../../sim/comandos.ts';
import { DT } from '../../../sim/mundo.ts';
import { NIVEIS, classificar } from '../vfx/niveis.ts';
import type { LimiaresVfx, Nivel } from '../vfx/niveis.ts';

export interface EventoHud {
  /** s do sim */
  readonly t: number;
  readonly texto: string;
  /** choque: os materiais; fim: vazio */
  readonly detalhe: string;
  /** choque: o nível; saída e parada: null */
  readonly nivel: Nivel | null;
  /** bey principal do evento (0 = vermelho, 1 = azul) */
  readonly lado?: number; // claude---(vfx-gemini-a)
}

const LADO = ['Vermelho', 'Azul'] as const;
const MOTIVO: Readonly<Record<string, string>> = { 'sem-giro': 'sem giro', tombou: 'tombou' };

export class LeitorDeFatos {
  private lidos = 0;
  private readonly limiares: LimiaresVfx;
  constructor(limiares: LimiaresVfx) { this.limiares = limiares; }

  /** Os eventos dos fatos que chegaram desde a última chamada (choque abaixo de `leve` fica de fora). */
  novos(fatos: readonly Fato[], tickAte = Infinity): EventoHud[] /* claude---(vfx-astra) */ {
    const saida: EventoHud[] = [];
    for (; this.lidos < fatos.length; this.lidos++) {
      if (fatos[this.lidos]!.tick > tickAte) break; // claude---(vfx-astra)
      const e = this.evento(fatos[this.lidos]!);
      if (e) saida.push(e);
    }
    return saida;
  }

  /** Rodada nova: os fatos recomeçam do zero. */
  reiniciar(): void { this.lidos = 0; }

  private evento(f: Fato): EventoHud | null {
    const t = f.tick * DT;
    if (f.tipo === 'choque') {
      const nivel = classificar(f.impulsoLivre ?? f.impulso, this.limiares.impulsoBeyBey);
      if (nivel === 0) return null;
      return { t, texto: `Choque ${NIVEIS[nivel]}`, detalhe: `${f.materiais[0]} × ${f.materiais[1]}`, nivel, lado: f.a }; // claude---(vfx-gemini-a)
    }
    if (f.tipo === 'saiu') return { t, texto: `${LADO[f.corpo] ?? f.corpo} saiu do estádio`, detalhe: '', nivel: null };
    if (f.tipo === 'parou') return { t, texto: `${LADO[f.corpo] ?? f.corpo} parou (${MOTIVO[f.motivo] ?? f.motivo})`, detalhe: '', nivel: null };
    return null;
  }
}
