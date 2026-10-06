// claude---(perda-de-giro)
// Observador (só lê) da perda de giro por canal numa batalha de 2 beys: ponta, parede/talude, piso (roda no piso) e batida bey × bey.
// "Batida de parede" = episódio de contato roda × tigela com normal.y < NORMAL_PAREDE (a grade do BB-10 não tem parede analítica);
// um episódio acaba quando passam FOLGA_PAREDE (ou FOLGA_BATIDA, no bey × bey) ticks sem contato. Perda = −sinal·(bruto + devolução), em rad/s, como
// giro-canais.
import type { ContatoGiro, ObservadorGiro } from '../../../sim/observador-giro.ts';
import type { Mundo } from '../../../sim/mundo.ts';
import { giro } from '../../../sim/corpo.ts';

export const NORMAL_PAREDE = 0.7;
export const FOLGA_PAREDE = 200; // 0,1 s a 2000 passos/s: dentro disso a mesma raspada é um episódio só
export const FOLGA_BATIDA = 20; // 10 ms: uma batida bey × bey é a sequência de contato contínuo (o resto da cadeia é outra batida)

export interface Episodio { perda: number; antes: number }
interface Aberto extends Episodio { ultimo: number }

export class ColetorParede implements ObservadorGiro {
  readonly ponta = [0, 0]; readonly piso = [0, 0]; readonly parede = [0, 0]; readonly batida = [0, 0];
  readonly inicial = [0, 0];
  /** parede: o que o solver tirou (bruto) e o que a regra devolveu, rad/s somados (perda positiva) */
  readonly paredeBruto = [0, 0]; readonly paredeDev = [0, 0];
  readonly paredes: Episodio[][] = [[], []]; readonly batidas: Episodio[][] = [[], []];
  private readonly s = [0, 0];
  private readonly abertoP: (Aberto | null)[] = [null, null];
  private readonly abertoB: (Aberto | null)[] = [null, null];
  private tick = 0; private g = [0, 0];

  pre(m: Mundo): void {
    this.tick = m.tick;
    m.corpos.forEach((c, i) => {
      const g = giro(c);
      this.g[i] = Math.abs(g);
      if (!this.s[i] && g) { this.s[i] = g < 0 ? -1 : 1; this.inicial[i] = Math.abs(g); }
    });
  }

  contato(c: ContatoGiro): void {
    const lados: [number, number, number][] = [[c.a, c.brutoA, c.devA]];
    if (c.b >= 0) lados.push([c.b, c.brutoB, c.devB]);
    for (const [i, bruto, dev] of lados) {
      const perda = -(this.s[i] as number) * (bruto + dev);
      if (c.b >= 0) this.somar(this.batida, this.abertoB, this.batidas, i, perda, FOLGA_BATIDA);
      else if (c.k.contensou) this.ponta[i] = (this.ponta[i] as number) + perda;
      else if (c.k.normal.y < NORMAL_PAREDE) {
        this.paredeBruto[i] = (this.paredeBruto[i] as number) - (this.s[i] as number) * bruto;
        this.paredeDev[i] = (this.paredeDev[i] as number) - (this.s[i] as number) * dev;
        this.somar(this.parede, this.abertoP, this.paredes, i, perda, FOLGA_PAREDE);
      }
      else this.piso[i] = (this.piso[i] as number) + perda;
    }
  }

  etapa(): void { /* só os contatos importam aqui */ }

  private somar(total: number[], abertos: (Aberto | null)[], fechados: Episodio[][], i: number, perda: number, folga: number): void {
    total[i] = (total[i] as number) + perda;
    let a = abertos[i] ?? null;
    if (a && this.tick - a.ultimo > folga) { fechados[i]!.push({ perda: a.perda, antes: a.antes }); a = null; }
    if (!a) a = abertos[i] = { perda: 0, antes: this.g[i] as number, ultimo: this.tick };
    a.perda += perda; a.ultimo = this.tick;
  }

  /** fecha os episódios que ainda estão abertos no fim da batalha */
  encerrar(): void {
    for (const [abertos, fechados] of [[this.abertoP, this.paredes], [this.abertoB, this.batidas]] as const) {
      abertos.forEach((a, i) => { if (a) { fechados[i]!.push({ perda: a.perda, antes: a.antes }); abertos[i] = null; } });
    }
  }
}
